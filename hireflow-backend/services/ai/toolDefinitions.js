
import { Type } from "@google/genai";

export const recruitmentTools = [
  {
    functionDeclarations: [
      {
        name: "getJobs",
        description:
          "Search recruitment jobs using an optional title and status.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Job title to search for.",
            },
            status: {
              type: Type.STRING,
              enum: ["open", "closed", "on-hold"],
              description: "Job status filter.",
            },
          },
        },
      },

      {
        name: "getCandidates",
        description:
          "Search candidates by skills, hiring stage, or applied job title.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            skill: {
              type: Type.STRING,
              description: "Skill to search, for example React or Node.js.",
            },
            stage: {
              type: Type.STRING,
              enum: [
                "applied",
                "screening",
                "interview",
                "technical",
                "selected",
                "rejected",
              ],
              description: "Candidate hiring stage.",
            },
            jobTitle: {
              type: Type.STRING,
              description: "Title of the job the candidate applied for.",
            },
            name: {
              type: Type.STRING,
              description: "Candidate's name to search for, for example Rahul.",
            },
          },
        },
      },

      {
        name: "proposeCandidateStageUpdate",
        description:
          "Propose moving a candidate to another hiring stage. This tool only creates a proposal and NEVER updates the database. First retrieve the candidate using getCandidates if their ID is not known. The user must explicitly confirm the proposal before the frontend calls the update API.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            candidateId: {
              type: Type.STRING,
              description: "MongoDB ID of the candidate.",
            },
            newStage: {
              type: Type.STRING,
              enum: [
                "applied",
                "screening",
                "interview",
                "technical",
                "selected",
                "rejected",
              ],
              description: "The proposed new hiring stage.",
            },
          },
          required: ["candidateId", "newStage"],
        },
      },
    ],
  },
];
