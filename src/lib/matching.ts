export interface StudentMatchProfile {
  branch: string | null;
  year: number | null;
  goals: string[];
  skills: string[];
}

export interface OpportunityInput {
  id: string;
  title: string;
  company: string;
  type: "internship" | "job" | "startup";
  skills: string[];
  branches: string[];
  min_year: number;
  link: string;
}

export interface MatchedOpportunity<T extends OpportunityInput = OpportunityInput> {
  opportunity: T;
  score: number;
  reasons: string[];
  matchedSkills: string[];
}

const TYPE_TO_GOAL: Record<OpportunityInput["type"], string> = {
  internship: "Internship",
  job: "Job",
  startup: "Startup",
};

/**
 * Scores a single opportunity for a student:
 * - Skill overlap: 60%
 * - Goal match: 25%
 * - Branch/year eligibility: 15%
 */
export function scoreOpportunity(
  student: StudentMatchProfile,
  opportunity: OpportunityInput
): { score: number; reasons: string[]; matchedSkills: string[] } {
  const reasons: string[] = [];

  // 1. Skill overlap (60 points)
  const studentSkillsLower = new Set(
    (student.skills ?? []).map((s) => s.trim().toLowerCase())
  );
  const requiredSkills = opportunity.skills ?? [];
  const matchedSkills = requiredSkills.filter((s) =>
    studentSkillsLower.has(s.trim().toLowerCase())
  );

  let skillScore = 0;
  if (requiredSkills.length > 0) {
    skillScore = Math.round(
      (matchedSkills.length / requiredSkills.length) * 60
    );
    if (matchedSkills.length > 0) {
      reasons.push(
        `Matches ${matchedSkills.length} of ${requiredSkills.length} required skills (${matchedSkills.join(", ")})`
      );
    }
  } else {
    skillScore = 30;
  }

  // 2. Goal match (25 points)
  const studentGoalsLower = new Set(
    (student.goals ?? []).map((g) => g.trim().toLowerCase())
  );
  const expectedGoal = TYPE_TO_GOAL[opportunity.type];
  const goalMatched = studentGoalsLower.has(expectedGoal.toLowerCase());
  const goalScore = goalMatched ? 25 : 0;
  if (goalMatched) {
    reasons.push(`Fits your ${expectedGoal} goal`);
  }

  // 3. Branch & Year eligibility (15 points)
  const branchOk =
    !opportunity.branches.length ||
    (student.branch ? opportunity.branches.includes(student.branch) : false);
  const yearOk =
    student.year !== null && student.year >= opportunity.min_year;

  let eligibilityScore = 0;
  if (branchOk && yearOk) {
    eligibilityScore = 15;
    reasons.push(`Eligible for ${student.branch} Year ${student.year}`);
  } else if (branchOk) {
    eligibilityScore = 7;
    reasons.push(`Open to ${student.branch} (requires Year ${opportunity.min_year}+)`);
  }

  const score = Math.min(100, skillScore + goalScore + eligibilityScore);
  return { score, reasons, matchedSkills };
}

/**
 * Filters, scores, and ranks opportunities for a student.
 * Startup opportunities are only shown to students with the "Startup" goal.
 */
export function rankOpportunities<T extends OpportunityInput>(
  student: StudentMatchProfile,
  opportunities: T[],
  options: { minScore?: number } = {}
): MatchedOpportunity<T>[] {
  const minScore = options.minScore ?? 25;
  const hasStartupGoal = (student.goals ?? []).some(
    (g) => g.trim().toLowerCase() === "startup"
  );

  const results: MatchedOpportunity<T>[] = [];

  for (const opp of opportunities) {
    if (opp.type === "startup" && !hasStartupGoal) {
      continue;
    }
    const { score, reasons, matchedSkills } = scoreOpportunity(student, opp);
    if (score >= minScore) {
      results.push({ opportunity: opp, score, reasons, matchedSkills });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}
