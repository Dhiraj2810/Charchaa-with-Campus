"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import curatedOpportunities from "@/data/curated-opportunities.json";
import { scoreOpportunity } from "@/lib/matching";

export async function toggleSavedOpportunityAction(
  opportunityId: string,
  status: "saved" | "applied"
) {
  const { profile } = await requireRole(["student"]);
  const parsed = z
    .object({
      opportunityId: z.string().uuid(),
      status: z.enum(["saved", "applied"]),
    })
    .safeParse({ opportunityId, status });

  if (!parsed.success) return { error: "Invalid opportunity action" };

  const supabase = await createClient();
  const { error } = await supabase.from("saved_opportunities").upsert(
    {
      student_id: profile.id,
      opportunity_id: parsed.data.opportunityId,
      status: parsed.data.status,
    },
    { onConflict: "student_id,opportunity_id" }
  );

  if (error) return { error: error.message };

  revalidatePath("/opportunities");
  return {
    success:
      parsed.data.status === "applied"
        ? "Marked as Applied."
        : "Saved to your list.",
  };
}

/**
 * Ingests curated JSON opportunities (and optionally public Remotive API with graceful fallback).
 * In production, this would run via scheduled background agents.
 */
export async function refreshOpportunitiesAction() {
  const { profile } = await requireRole(["student", "hod"]);
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const client =
    supabaseUrl &&
    serviceKey &&
    !serviceKey.includes("your-supabase-service-role-key")
      ? createAdminClient(supabaseUrl, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : await createClient();

  const candidates: Array<{
    title: string;
    company: string;
    type: "internship" | "job" | "startup";
    skills: string[];
    branches: string[];
    min_year: number;
    link: string;
  }> = curatedOpportunities.map((item) => ({
    title: item.title,
    company: item.company,
    type: item.type as "internship" | "job" | "startup",
    skills: item.skills,
    branches: item.branches,
    min_year: item.min_year,
    link: item.link,
  }));

  // Optional public API fetch with graceful failure
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      "https://remotive.com/api/remote-jobs?category=software-dev&limit=2",
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        jobs?: Array<{
          title?: string;
          company_name?: string;
          url?: string;
          tags?: string[];
        }>;
      };
      for (const job of json.jobs ?? []) {
        if (job.title && job.company_name && job.url) {
          candidates.push({
            title: job.title.slice(0, 100),
            company: job.company_name.slice(0, 80),
            type: "job",
            skills: (job.tags ?? ["TypeScript", "React"]).slice(0, 5),
            branches: ["CSE", "IT", "AI&DS"],
            min_year: 3,
            link: job.url,
          });
        }
      }
    }
  } catch {
    // Graceful fallback to curated JSON only
  }

  const { data: existing } = await client
    .from("opportunities")
    .select("title, company");
  const existingKeys = new Set(
    (existing ?? []).map((e) => `${e.title}::${e.company}`.toLowerCase())
  );

  const toInsert = candidates.filter(
    (c) => !existingKeys.has(`${c.title}::${c.company}`.toLowerCase())
  );

  if (toInsert.length > 0) {
    const { data: inserted, error } = await client
      .from("opportunities")
      .insert(toInsert)
      .select();

    if (error) {
      return {
        error:
          "Unable to refresh opportunities (ensure SUPABASE_SERVICE_ROLE_KEY is configured for ingestion).",
      };
    }

    // Notify matched student(s) if newly added items match well
    if (inserted && inserted.length > 0 && profile.role === "student") {
      const strongMatches = inserted.filter(
        (opp) =>
          scoreOpportunity(
            {
              branch: profile.branch,
              year: profile.year,
              goals: profile.goals,
              skills: profile.skills,
            },
            opp
          ).score >= 50
      );
      if (strongMatches.length > 0) {
        await client.from("notifications").insert({
          user_id: profile.id,
          message: `Charchaa with Campus: ${strongMatches.length} new matched opportunity/opportunities added for your profile.`,
        });
      }
    }
  }

  revalidatePath("/opportunities");
  return {
    success:
      toInsert.length > 0
        ? `Ingested ${toInsert.length} new opportunities from curated feed.`
        : "Opportunities feed is already up to date.",
  };
}
