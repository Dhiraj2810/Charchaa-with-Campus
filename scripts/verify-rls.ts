import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const password = process.env.SEED_DEMO_PASSWORD || "Charchaa@2026";

if (!url || !anonKey || url.includes("your-project-ref")) {
  console.error("Set real Supabase credentials in .env.local to run live RLS verification.");
  process.exit(1);
}

async function main() {
  // 1. Sign in as 5th-semester student (Aarav Mehta)
  const studentClient = createClient(url!, anonKey!);
  const { error: stuErr } = await studentClient.auth.signInWithPassword({
    email: "aarav.cse5@nmiet.edu.in",
    password,
  });
  if (stuErr) throw stuErr;

  const { data: sem3Timetables, error: ttErr } = await studentClient
    .from("timetables")
    .select("id, branch, year, semester, division, status")
    .eq("semester", 3);

  if (ttErr) throw ttErr;
  if ((sem3Timetables ?? []).length > 0) {
    throw new Error(
      `RLS FAILURE: 5th-semester student read ${sem3Timetables?.length} 3rd-semester timetable(s)!`
    );
  }
  console.log("PASS: 5th-semester student received 0 rows when querying 3rd-semester timetables.");

  // 2. Sign in as Faculty (Prof. Amit Patil) and verify off_campus events are blocked
  const facultyClient = createClient(url!, anonKey!);
  const { error: facErr } = await facultyClient.auth.signInWithPassword({
    email: "faculty.patil@nmiet.edu.in",
    password,
  });
  if (facErr) throw facErr;

  const { data: offCampusEvents, error: evErr } = await facultyClient
    .from("events")
    .select("id, title, type")
    .eq("type", "off_campus");

  if (evErr) throw evErr;
  if ((offCampusEvents ?? []).length > 0) {
    throw new Error(
      `RLS FAILURE: Faculty read ${offCampusEvents?.length} off_campus event(s)!`
    );
  }
  console.log("PASS: Faculty received 0 rows when querying off_campus events.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
