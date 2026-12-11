
import {
  getJobs,
  getCandidates,
  proposeCandidateStageUpdate,
} from "./recruitmentTools.js";

const toolRegistry = {
  getJobs,
  getCandidates,
  proposeCandidateStageUpdate,
};

export const executeRecruitmentTool = async (
  functionName,
  args,
  user
) => {
  const selectedTool = toolRegistry[functionName];

  if (!selectedTool) {
    throw new Error("Unauthorized or unknown AI tool.");
  }

  return selectedTool(args || {}, user);
};
