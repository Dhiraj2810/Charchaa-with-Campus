import { describe, expect, it } from "vitest";
import {
  rankOpportunities,
  scoreOpportunity,
  type OpportunityInput,
  type StudentMatchProfile,
} from "../matching";

const student: StudentMatchProfile = {
  branch: "CSE",
  year: 3,
  goals: ["Internship"],
  skills: ["TypeScript", "React", "Next.js", "PostgreSQL"],
};

const sampleOpps: OpportunityInput[] = [
  {
    id: "1",
    title: "Full-Stack Intern",
    company: "ZestPay",
    type: "internship",
    skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Docker"],
    branches: ["CSE", "IT"],
    min_year: 2,
    link: "https://example.com/1",
  },
  {
    id: "2",
    title: "Campus Founder Grant",
    company: "Pune Seed",
    type: "startup",
    skills: ["TypeScript", "React", "Next.js", "PostgreSQL"],
    branches: ["CSE"],
    min_year: 2,
    link: "https://example.com/2",
  },
  {
    id: "3",
    title: "Embedded C Intern",
    company: "VoltEdge",
    type: "internship",
    skills: ["C", "Embedded Systems", "MATLAB"],
    branches: ["E&TC"],
    min_year: 2,
    link: "https://example.com/3",
  },
];

describe("opportunity matching engine", () => {
  it("computes weighted score (60% skills, 25% goal, 15% eligibility) with reasons", () => {
    const res = scoreOpportunity(student, sampleOpps[0]);
    // 4/5 skills = 48 + 25 goal + 15 eligibility = 88
    expect(res.score).toBe(88);
    expect(res.reasons.some((r) => r.includes("4 of 5"))).toBe(true);
    expect(res.reasons.some((r) => r.includes("Internship"))).toBe(true);
  });

  it("hides startup opportunities unless student has Startup goal", () => {
    const rankedWithoutStartup = rankOpportunities(student, sampleOpps, {
      minScore: 20,
    });
    expect(
      rankedWithoutStartup.some((r) => r.opportunity.type === "startup")
    ).toBe(false);

    const startupStudent: StudentMatchProfile = {
      ...student,
      goals: ["Internship", "Startup"],
    };
    const rankedWithStartup = rankOpportunities(startupStudent, sampleOpps, {
      minScore: 20,
    });
    expect(
      rankedWithStartup.some((r) => r.opportunity.type === "startup")
    ).toBe(true);
  });

  it("filters out opportunities below threshold and sorts descending", () => {
    const ranked = rankOpportunities(student, sampleOpps, { minScore: 30 });
    expect(ranked).toHaveLength(1);
    expect(ranked[0].opportunity.id).toBe("1");
  });
});
