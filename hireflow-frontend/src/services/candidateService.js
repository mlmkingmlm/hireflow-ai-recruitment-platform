
import api from "./api";

const getAllCandidates = async (params = {}) => {
  const response = await api.get("/candidates", { params });
  return response.data;
};

const getCandidateById = async (id) => {
  const response = await api.get(`/candidates/${id}`);
  return response.data;
};

const createCandidate = async (candidateData) => {
  const response = await api.post("/candidates", candidateData);
  return response.data;
};

const updateCandidate = async (id, candidateData) => {
  const response = await api.put(`/candidates/${id}`, candidateData);
  return response.data;
};

const updateCandidateStage = async (id, stage) => {
  const response = await api.patch(`/candidates/${id}/stage`, { stage });
  return response.data;
};

const deleteCandidate = async (id) => {
  const response = await api.delete(`/candidates/${id}`);
  return response.data;
};

const candidateService = {
  getAllCandidates,
  getCandidateById,
  createCandidate,
  updateCandidate,
  updateCandidateStage,
  deleteCandidate,
};

export default candidateService;
