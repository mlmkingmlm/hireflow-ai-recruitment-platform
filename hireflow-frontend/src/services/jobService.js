
import api from "./api";

const getAllJobs = async (params = {}) => {
  const response = await api.get("/jobs", { params });
  return response.data;
};

const getJobById = async (id) => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

const createJob = async (jobData) => {
  const response = await api.post("/jobs", jobData);
  return response.data;
};

const updateJob = async (id, jobData) => {
  const response = await api.put(`/jobs/${id}`, jobData);
  return response.data;
};

const deleteJob = async (id) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};

const jobService = {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};

export default jobService;
