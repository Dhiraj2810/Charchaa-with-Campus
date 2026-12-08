import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (
  !SUPABASE_URL ||
  !SERVICE_ROLE_KEY ||
  SUPABASE_URL.includes("your-project-ref") ||
  SERVICE_ROLE_KEY.includes("your-supabase-service-role-key")
) {
  console.error(
    "Missing or placeholder NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "Charchaa@2026";

interface SeedUser {
  email: string;
  name: string;
  role: "hod" | "faculty" | "student";
  branch: string;
  degree?: string | null;
  year: number | null;
  semester: number | null;
  division: string | null;
  roll_no?: string | null;
  prn?: string | null;
  faculty_id?: string | null;
  designation?: string | null;
  is_verified: boolean;
  goals?: string[];
  skills?: string[];
  profile_complete: boolean;
}

const SEED_USERS: SeedUser[] = [
  // 3 HODs (different departments)
  {
    email: "hod.cse@nmiet.edu.in",
    name: "Dr. Rajesh Kulkarni",
    role: "hod",
    branch: "CSE",
    year: null,
    semester: null,
    division: null,
    faculty_id: "HOD-CSE-01",
    designation: "Head of Department (CSE)",
    is_verified: true,
    profile_complete: true,
  },
  {
    email: "hod.it@nmiet.edu.in",
    name: "Dr. Sneha Deshmukh",
    role: "hod",
    branch: "IT",
    year: null,
    semester: null,
    division: null,
    faculty_id: "HOD-IT-01",
    designation: "Head of Department (IT)",
    is_verified: true,
    profile_complete: true,
  },
  {
    email: "hod.aids@nmiet.edu.in",
    name: "Dr. Vikram Joshi",
    role: "hod",
    branch: "AI&DS",
    year: null,
    semester: null,
    division: null,
    faculty_id: "HOD-AIDS-01",
    designation: "Head of Department (AI&DS)",
    is_verified: true,
    profile_complete: true,
  },
  // 4 Faculty
  {
    email: "faculty.patil@nmiet.edu.in",
    name: "Prof. Amit Patil",
    role: "faculty",
    branch: "CSE",
    year: null,
    semester: null,
    division: null,
    faculty_id: "FAC-CSE-101",
    designation: "Class Teacher",
    is_verified: true,
    profile_complete: true,
  },
  {
    email: "faculty.sharma@nmiet.edu.in",
    name: "Prof. Neha Sharma",
    role: "faculty",
    branch: "CSE",
    year: null,
    semester: null,
    division: null,
    faculty_id: "FAC-CSE-102",
    designation: "Subject Faculty",
    is_verified: true,
    profile_complete: true,
  },
  {
    email: "faculty.nair@nmiet.edu.in",
    name: "Prof. Arjun Nair",
    role: "faculty",
    branch: "IT",
    year: null,
    semester: null,
    division: null,
    faculty_id: "FAC-IT-201",
    designation: "Class Teacher",
    is_verified: true,
    profile_complete: true,
  },
  {
    email: "faculty.kadam@nmiet.edu.in",
    name: "Prof. Priya Kadam",
    role: "faculty",
    branch: "AI&DS",
    year: null,
    semester: null,
    division: null,
    faculty_id: "FAC-AIDS-301",
    designation: "Subject Faculty",
    is_verified: true,
    profile_complete: true,
  },
  // 6 Students (including two 5th-semester and one 3rd-semester)
  {
    email: "aarav.cse5@nmiet.edu.in",
    name: "Aarav Mehta",
    role: "student",
    branch: "CSE",
    year: 3,
    semester: 5,
    division: "A",
    roll_no: "CSE3A01",
    prn: "PRN2024CSE001",
    is_verified: true,
    goals: ["Internship", "Startup"],
    skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Python"],
    profile_complete: true,
  },
  {
    email: "diya.cse5@nmiet.edu.in",
    name: "Diya Sawant",
    role: "student",
    branch: "CSE",
    year: 3,
    semester: 5,
    division: "A",
    roll_no: "CSE3A02",
    prn: "PRN2024CSE002",
    is_verified: true,
    goals: ["Internship", "Job"],
    skills: ["Java", "Spring Boot", "SQL", "Docker", "DSA"],
    profile_complete: true,
  },
  {
    email: "rohan.cse3@nmiet.edu.in",
    name: "Rohan Jadhav",
    role: "student",
    branch: "CSE",
    year: 2,
    semester: 3,
    division: "A",
    roll_no: "CSE2A05",
    prn: "PRN2025CSE005",
    is_verified: true,
    goals: ["Internship"],
    skills: ["C++", "DSA", "HTML", "CSS", "Git"],
    profile_complete: true,
  },
  {
    email: "isha.it5@nmiet.edu.in",
    name: "Isha Gokhale",
    role: "student",
    branch: "IT",
    year: 3,
    semester: 5,
    division: "A",
    roll_no: "IT3A04",
    prn: "PRN2024IT004",
    is_verified: true,
    goals: ["Job", "Startup"],
    skills: ["Python", "FastAPI", "React", "AWS", "PostgreSQL"],
    profile_complete: true,
  },
  {
    email: "kabir.aids7@nmiet.edu.in",
    name: "Kabir Bhosale",
    role: "student",
    branch: "AI&DS",
    year: 4,
    semester: 7,
    division: "A",
    roll_no: "AIDS4A11",
    prn: "PRN2023AIDS011",
    is_verified: true,
    goals: ["Job"],
    skills: ["Python", "PyTorch", "Machine Learning", "SQL", "Docker"],
    profile_complete: true,
  },
  {
    email: "meera.etc3@nmiet.edu.in",
    name: "Meera Chavan",
    role: "student",
    branch: "E&TC",
    year: 2,
    semester: 3,
    division: "A",
    roll_no: "ETC2A08",
    prn: "PRN2025ETC008",
    is_verified: true,
    goals: ["Internship"],
    skills: ["C", "Embedded Systems", "IoT", "MATLAB"],
    profile_complete: true,
  },
];

async function upsertAuthUser(user: SeedUser): Promise<string> {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listErr) throw listErr;

  const existing = listData.users.find(
    (u) => u.email?.toLowerCase() === user.email.toLowerCase()
  );

  let userId: string;
  if (existing) {
    userId = existing.id;
    await supabase.auth.admin.updateUserById(userId, {
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: { name: user.name, role: user.role },
    });
  } else {
    const { data: created, error: createErr } =
      await supabase.auth.admin.createUser({
        email: user.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { name: user.name, role: user.role },
      });
    if (createErr || !created.user) throw createErr;
    userId = created.user.id;
  }

  const { error: profileErr } = await supabase.from("profiles").upsert({
    id: userId,
    role: user.role,
    name: user.name,
    email: user.email,
    branch: user.branch,
    degree: user.degree ?? (user.role === "student" ? "B.E." : null),
    year: user.year,
    semester: user.semester,
    division: user.division,
    roll_no: user.roll_no ?? null,
    prn: user.prn ?? null,
    faculty_id: user.faculty_id ?? null,
    designation: user.designation ?? null,
    is_verified: user.is_verified,
    is_event_lead: false,
    goals: user.goals ?? [],
    skills: user.skills ?? [],
    profile_complete: user.profile_complete,
  });
  if (profileErr) throw profileErr;

  return userId;
}

async function main() {
  console.log("Seeding Charchaa with Campus (NMIET Pune)...");

  const userIdsByEmail = new Map<string, string>();
  for (const u of SEED_USERS) {
    const id = await upsertAuthUser(u);
    userIdsByEmail.set(u.email, id);
  }
  console.log(`Seeded ${SEED_USERS.length} auth users & profiles.`);

  // Rooms: 6 rooms (4 class, 2 lab)
  const roomsData = [
    { name: "CR-101", type: "class", capacity: 70 },
    { name: "CR-102", type: "class", capacity: 70 },
    { name: "CR-201", type: "class", capacity: 65 },
    { name: "CR-202", type: "class", capacity: 65 },
    { name: "LAB-CS1", type: "lab", capacity: 35 },
    { name: "LAB-AI1", type: "lab", capacity: 35 },
  ];
  const { data: rooms, error: roomsErr } = await supabase
    .from("rooms")
    .upsert(roomsData, { onConflict: "name" })
    .select();
  if (roomsErr) throw roomsErr;
  console.log(`Seeded ${rooms?.length ?? 0} rooms.`);

  // Subjects
  const subjectsData = [
    // CSE Sem 5
    { name: "Database Management Systems", code: "CS501", branch: "CSE", year: 3, semester: 5, is_lab: false, hours_per_week: 4 },
    { name: "Computer Networks", code: "CS502", branch: "CSE", year: 3, semester: 5, is_lab: false, hours_per_week: 4 },
    { name: "Theory of Computation", code: "CS503", branch: "CSE", year: 3, semester: 5, is_lab: false, hours_per_week: 3 },
    { name: "Software Engineering", code: "CS504", branch: "CSE", year: 3, semester: 5, is_lab: false, hours_per_week: 3 },
    { name: "DBMS Lab", code: "CS505L", branch: "CSE", year: 3, semester: 5, is_lab: true, hours_per_week: 2 },
    { name: "Networks Lab", code: "CS506L", branch: "CSE", year: 3, semester: 5, is_lab: true, hours_per_week: 2 },
    // CSE Sem 3
    { name: "Data Structures & Algorithms", code: "CS301", branch: "CSE", year: 2, semester: 3, is_lab: false, hours_per_week: 4 },
    { name: "Discrete Mathematics", code: "CS302", branch: "CSE", year: 2, semester: 3, is_lab: false, hours_per_week: 3 },
    { name: "DSA Lab", code: "CS303L", branch: "CSE", year: 2, semester: 3, is_lab: true, hours_per_week: 2 },
    // IT Sem 5
    { name: "Web Technologies", code: "IT501", branch: "IT", year: 3, semester: 5, is_lab: false, hours_per_week: 4 },
    { name: "Cloud Computing", code: "IT502", branch: "IT", year: 3, semester: 5, is_lab: false, hours_per_week: 3 },
    { name: "Web Tech Lab", code: "IT503L", branch: "IT", year: 3, semester: 5, is_lab: true, hours_per_week: 2 },
    // AI&DS Sem 7
    { name: "Deep Learning", code: "AD701", branch: "AI&DS", year: 4, semester: 7, is_lab: false, hours_per_week: 4 },
    { name: "Deep Learning Lab", code: "AD702L", branch: "AI&DS", year: 4, semester: 7, is_lab: true, hours_per_week: 2 },
  ];

  // Clear and re-insert subjects cleanly if empty, or match by code
  const { data: existingSubjects } = await supabase.from("subjects").select("id, code");
  const existingCodes = new Set((existingSubjects ?? []).map((s) => s.code));
  const missingSubjects = subjectsData.filter((s) => !existingCodes.has(s.code));
  if (missingSubjects.length > 0) {
    const { error: subErr } = await supabase.from("subjects").insert(missingSubjects);
    if (subErr) throw subErr;
  }
  const { data: allSubjects, error: fetchSubErr } = await supabase.from("subjects").select("*");
  if (fetchSubErr) throw fetchSubErr;
  const subjectByCode = new Map((allSubjects ?? []).map((s) => [s.code, s]));
  console.log(`Seeded ${allSubjects?.length ?? 0} subjects.`);

  // Faculty workloads
  const patilId = userIdsByEmail.get("faculty.patil@nmiet.edu.in")!;
  const sharmaId = userIdsByEmail.get("faculty.sharma@nmiet.edu.in")!;
  const nairId = userIdsByEmail.get("faculty.nair@nmiet.edu.in")!;
  const kadamId = userIdsByEmail.get("faculty.kadam@nmiet.edu.in")!;

  const workloadRows = [
    { faculty_id: patilId, subject_id: subjectByCode.get("CS501")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: patilId, subject_id: subjectByCode.get("CS505L")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: sharmaId, subject_id: subjectByCode.get("CS502")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: sharmaId, subject_id: subjectByCode.get("CS506L")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: nairId, subject_id: subjectByCode.get("CS503")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: kadamId, subject_id: subjectByCode.get("CS504")?.id, branch: "CSE", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: patilId, subject_id: subjectByCode.get("CS301")?.id, branch: "CSE", year: 2, semester: 3, division: "A", term: "Odd 2026-27" },
    { faculty_id: sharmaId, subject_id: subjectByCode.get("CS302")?.id, branch: "CSE", year: 2, semester: 3, division: "A", term: "Odd 2026-27" },
    { faculty_id: patilId, subject_id: subjectByCode.get("CS303L")?.id, branch: "CSE", year: 2, semester: 3, division: "A", term: "Odd 2026-27" },
    { faculty_id: nairId, subject_id: subjectByCode.get("IT501")?.id, branch: "IT", year: 3, semester: 5, division: "A", term: "Odd 2026-27" },
    { faculty_id: kadamId, subject_id: subjectByCode.get("AD701")?.id, branch: "AI&DS", year: 4, semester: 7, division: "A", term: "Odd 2026-27" },
  ].filter((w) => w.subject_id);

  const { error: wlErr } = await supabase
    .from("faculty_workload")
    .upsert(workloadRows, {
      onConflict: "faculty_id,subject_id,branch,year,semester,division,term",
    });
  if (wlErr) throw wlErr;
  console.log(`Seeded ${workloadRows.length} faculty workload assignments.`);

  // Class teachers
  await supabase.from("class_teachers").upsert(
    [
      { faculty_id: patilId, branch: "CSE", year: 3, division: "A" },
      { faculty_id: nairId, branch: "IT", year: 3, division: "A" },
    ],
    { onConflict: "branch,year,division" }
  );

  // 8 Events (mix on_campus / off_campus)
  const hodCseId = userIdsByEmail.get("hod.cse@nmiet.edu.in")!;
  const { count: existingEventsCount } = await supabase
    .from("events")
    .select("*", { count: "exact", head: true });

  if ((existingEventsCount ?? 0) === 0) {
    const eventsData = [
      {
        title: "NMIET TechFest: Charchaa Hackathon 2026",
        description: "24-hour inter-department campus hackathon at NMIET Pune.",
        type: "on_campus",
        date: "2026-12-18T09:00:00+05:30",
        venue: "NMIET Main Auditorium",
        link: "https://nmiet.edu.in/events/hackathon-2026",
        posted_by: hodCseId,
      },
      {
        title: "AI & Systems Research Colloquium",
        description: "Guest lecture on LLM inference and campus research projects.",
        type: "on_campus",
        date: "2026-12-20T14:00:00+05:30",
        venue: "Seminar Hall B",
        link: "https://nmiet.edu.in/events/ai-colloquium",
        posted_by: hodCseId,
      },
      {
        title: "NMIET Placement Readiness Bootcamp",
        description: "Mock interviews and DSA clinic for 3rd and 4th year students.",
        type: "on_campus",
        date: "2026-12-22T10:30:00+05:30",
        venue: "T&P Cell, Block A",
        link: null,
        posted_by: hodCseId,
      },
      {
        title: "CSI Student Chapter CodeSprint",
        description: "Competitive programming contest for CSE & IT divisions.",
        type: "on_campus",
        date: "2026-12-26T11:00:00+05:30",
        venue: "LAB-CS1 & LAB-CS2",
        link: null,
        posted_by: hodCseId,
      },
      {
        title: "Pune Startup Weekend — Pitch & Demo Day",
        description: "Off-campus founder meetup and student startup pitch night in Baner.",
        type: "off_campus",
        date: "2026-12-28T17:00:00+05:30",
        venue: "Baner Innovation Hub, Pune",
        link: "https://punestartups.example.com/demo-day",
        posted_by: hodCseId,
      },
      {
        title: "FOSS Pune Winter Meetup",
        description: "Open-source contributors meetup covering Rust, Next.js, and Postgres.",
        type: "off_campus",
        date: "2027-01-05T10:00:00+05:30",
        venue: "MCCIA Trade Tower, Pune",
        link: "https://fosspune.example.org/winter",
        posted_by: hodCseId,
      },
      {
        title: "Smart India Hackathon Regional Qualifier",
        description: "External regional round for shortlisted student teams.",
        type: "off_campus",
        date: "2027-01-12T08:30:00+05:30",
        venue: "COEP Tech Campus, Pune",
        link: "https://sih.example.gov.in",
        posted_by: hodCseId,
      },
      {
        title: "DevFest Pune Student Track",
        description: "Community conference on Web, Cloud, and Gemini APIs.",
        type: "off_campus",
        date: "2027-01-18T09:30:00+05:30",
        venue: "Hinjewadi Phase 2, Pune",
        link: "https://devfestpune.example.com",
        posted_by: hodCseId,
      },
    ];
    const { error: evErr } = await supabase.from("events").insert(eventsData);
    if (evErr) throw evErr;
    console.log(`Seeded ${eventsData.length} events.`);
  }

  // 20 Realistic Opportunities
  const { count: existingOppCount } = await supabase
    .from("opportunities")
    .select("*", { count: "exact", head: true });

  if ((existingOppCount ?? 0) === 0) {
    const opportunitiesData = [
      { title: "Full-Stack Next.js Intern", company: "ZestPay Pune", type: "internship", skills: ["TypeScript", "React", "Next.js", "PostgreSQL"], branches: ["CSE", "IT"], min_year: 2, link: "https://careers.example.com/zestpay-fs" },
      { title: "Backend Engineering Intern", company: "FinStack Labs", type: "internship", skills: ["Java", "Spring Boot", "SQL", "Docker"], branches: ["CSE", "IT"], min_year: 3, link: "https://careers.example.com/finstack-be" },
      { title: "AI/ML Research Intern", company: "Sahyadri AI", type: "internship", skills: ["Python", "PyTorch", "Machine Learning", "SQL"], branches: ["CSE", "AI&DS", "IT"], min_year: 3, link: "https://careers.example.com/sahyadri-ai" },
      { title: "Cloud & DevOps Intern", company: "KiteCloud Systems", type: "internship", skills: ["Docker", "AWS", "Linux", "Python"], branches: ["CSE", "IT", "AI&DS"], min_year: 3, link: "https://careers.example.com/kitecloud" },
      { title: "Embedded Firmware Intern", company: "VoltEdge Robotics", type: "internship", skills: ["C", "Embedded Systems", "IoT", "MATLAB"], branches: ["E&TC"], min_year: 2, link: "https://careers.example.com/voltedge" },
      { title: "Frontend React Intern", company: "PixelCraft Studio", type: "internship", skills: ["React", "TypeScript", "HTML", "CSS"], branches: ["CSE", "IT", "AI&DS"], min_year: 2, link: "https://careers.example.com/pixelcraft" },
      { title: "Data Engineering Intern", company: "MetricFlow", type: "internship", skills: ["Python", "SQL", "PostgreSQL", "Docker"], branches: ["CSE", "IT", "AI&DS"], min_year: 3, link: "https://careers.example.com/metricflow" },
      { title: "Software Development Engineer (SDE-1)", company: "Deccan Commerce", type: "job", skills: ["Java", "DSA", "Spring Boot", "SQL"], branches: ["CSE", "IT"], min_year: 4, link: "https://careers.example.com/deccan-sde1" },
      { title: "Associate ML Engineer", company: "NeuralBridge", type: "job", skills: ["Python", "PyTorch", "Machine Learning", "Docker"], branches: ["AI&DS", "CSE"], min_year: 4, link: "https://careers.example.com/neuralbridge" },
      { title: "Graduate Cloud Engineer", company: "CloudScale India", type: "job", skills: ["AWS", "Docker", "Python", "PostgreSQL"], branches: ["CSE", "IT", "AI&DS"], min_year: 4, link: "https://careers.example.com/cloudscale" },
      { title: "Junior Full-Stack Developer", company: "Navigo Tech", type: "job", skills: ["TypeScript", "React", "Next.js", "PostgreSQL"], branches: ["CSE", "IT"], min_year: 3, link: "https://careers.example.com/navigo" },
      { title: "IoT Systems Engineer", company: "AgroSense Pune", type: "job", skills: ["C", "Embedded Systems", "IoT", "Python"], branches: ["E&TC", "CSE"], min_year: 3, link: "https://careers.example.com/agrosense" },
      { title: "Platform Backend Engineer", company: "PayPulse", type: "job", skills: ["FastAPI", "Python", "PostgreSQL", "AWS"], branches: ["CSE", "IT"], min_year: 3, link: "https://careers.example.com/paypulse" },
      { title: "QA Automation Engineer", company: "VeriSoft", type: "job", skills: ["Java", "Python", "SQL", "Git"], branches: ["CSE", "IT", "E&TC"], min_year: 3, link: "https://careers.example.com/verisoft" },
      { title: "Campus Founder Fellowship (₹2L Grant)", company: "Pune Seed Collective", type: "startup", skills: ["Next.js", "TypeScript", "PostgreSQL", "Python"], branches: ["CSE", "IT", "AI&DS", "E&TC"], min_year: 2, link: "https://startups.example.com/pune-fellowship" },
      { title: "Founding Engineer — EdTech SaaS", company: "ChalkBoard AI", type: "startup", skills: ["React", "Next.js", "TypeScript", "PostgreSQL"], branches: ["CSE", "IT"], min_year: 2, link: "https://startups.example.com/chalkboard" },
      { title: "AI Startup Co-Builder Program", company: "VentureForge Pune", type: "startup", skills: ["Python", "PyTorch", "FastAPI", "React"], branches: ["CSE", "AI&DS", "IT"], min_year: 3, link: "https://startups.example.com/ventureforge" },
      { title: "Hardware Prototype Micro-Grant", company: "MakerSpace India", type: "startup", skills: ["IoT", "Embedded Systems", "C", "Python"], branches: ["E&TC", "CSE"], min_year: 2, link: "https://startups.example.com/makerspace" },
      { title: "SaaS Zero-to-One Cohort", company: "SaaSBoomi Student Track", type: "startup", skills: ["React", "AWS", "PostgreSQL", "TypeScript"], branches: ["CSE", "IT", "AI&DS"], min_year: 2, link: "https://startups.example.com/saasboomi" },
      { title: "Student Angel Pitch Day", company: "Western Ghats Angels", type: "startup", skills: ["Python", "Next.js", "Machine Learning", "React"], branches: ["CSE", "IT", "AI&DS", "E&TC"], min_year: 3, link: "https://startups.example.com/wga-pitch" },
    ];
    const { error: oppErr } = await supabase.from("opportunities").insert(opportunitiesData);
    if (oppErr) throw oppErr;
    console.log(`Seeded ${opportunitiesData.length} opportunities.`);
  }

  // Roadmaps for CSE, IT, AI&DS, E&TC
  const { count: existingRoadmapCount } = await supabase
    .from("roadmaps")
    .select("*", { count: "exact", head: true });

  if ((existingRoadmapCount ?? 0) === 0) {
    const roadmapsData = [
      // CSE
      { branch: "CSE", semester: 3, milestone: "Core Programming & Data Structures", skills: ["C++", "DSA", "Git", "SQL"] },
      { branch: "CSE", semester: 4, milestone: "Object-Oriented Design & Web Foundations", skills: ["Java", "HTML", "CSS", "TypeScript"] },
      { branch: "CSE", semester: 5, milestone: "Full-Stack Systems & Databases", skills: ["React", "Next.js", "PostgreSQL", "Docker"] },
      { branch: "CSE", semester: 6, milestone: "Cloud Deployment & System Design", skills: ["AWS", "Spring Boot", "Docker", "DSA"] },
      { branch: "CSE", semester: 7, milestone: "Production Capstone & Interview Readiness", skills: ["Next.js", "PostgreSQL", "AWS", "Python"] },
      // IT
      { branch: "IT", semester: 3, milestone: "Programming Fundamentals & Version Control", skills: ["Python", "C++", "Git", "SQL"] },
      { branch: "IT", semester: 5, milestone: "Modern Web & Cloud APIs", skills: ["React", "FastAPI", "PostgreSQL", "AWS"] },
      { branch: "IT", semester: 7, milestone: "DevOps & Scalable Web Architecture", skills: ["Docker", "AWS", "TypeScript", "Next.js"] },
      // AI&DS
      { branch: "AI&DS", semester: 3, milestone: "Python, Linear Algebra & Data Wrangling", skills: ["Python", "SQL", "Git"] },
      { branch: "AI&DS", semester: 5, milestone: "Machine Learning & Model Evaluation", skills: ["Python", "Machine Learning", "SQL", "Docker"] },
      { branch: "AI&DS", semester: 7, milestone: "Deep Learning & MLOps Deployment", skills: ["PyTorch", "Machine Learning", "Docker", "AWS"] },
      // E&TC
      { branch: "E&TC", semester: 3, milestone: "Embedded C & Digital Electronics", skills: ["C", "Embedded Systems", "MATLAB"] },
      { branch: "E&TC", semester: 5, milestone: "IoT Protocols & Edge Computing", skills: ["IoT", "Embedded Systems", "Python", "Git"] },
      { branch: "E&TC", semester: 7, milestone: "VLSI / Robotics Capstone", skills: ["C", "IoT", "MATLAB", "Python"] },
    ];
    const { error: rmErr } = await supabase.from("roadmaps").insert(roadmapsData);
    if (rmErr) throw rmErr;
    console.log(`Seeded ${roadmapsData.length} roadmap milestones.`);
  }

  console.log("\n=== Charchaa with Campus — Demo Credentials ===");
  console.log(`Shared Demo Password: ${DEMO_PASSWORD}`);
  console.table(
    SEED_USERS.map((u) => ({
      role: u.role.toUpperCase(),
      email: u.email,
      branch: u.branch,
      sem: u.semester ?? "-",
      div: u.division ?? "-",
    }))
  );
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
