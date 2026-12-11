
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from "lucide-react";

import jobService from "../services/jobService";

const initialForm = {
  title: "",
  department: "",
  description: "",
  location: "",
  employmentType: "full-time",
  salaryRange: {
    min: "",
    max: "",
  },
  requirements: "",
  status: "open",
};

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingJobId, setEditingJobId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await jobService.getAllJobs();

      const jobData = response.data ?? response.jobs ?? response;

      setJobs(Array.isArray(jobData) ? jobData : []);
    } catch (err) {
      console.error("Jobs fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load jobs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    setTimeout(() => {
      setSuccess("");
    }, 2000);
  }, [success])

  useEffect(() => {
    if (showModal) {
      const previousOverflow = document.body.style.overflow;

      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [showModal]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        job.title?.toLowerCase().includes(searchText) ||
        job.department?.toLowerCase().includes(searchText) ||
        job.location?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setFormData(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);

    console.log(job)

    setFormData({
      title: job.title || "",
      department: job.department || "",
      description: job.description || "",
      location: job.location || "",
      employmentType: job.employmentType || "full-time",
      salaryRange: {
        min: job.salaryRange?.min ?? "",
        max: job.salaryRange?.max ?? "",
      }, requirements: Array.isArray(job.requirements)
        ? job.requirements.join(", ")
        : job.requirements || "",
      status: job.status || "open",
    });

    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingJobId(null);
    setFormData(initialForm);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "salaryMin" || name === "salaryMax") {
      const field = name === "salaryMin" ? "min" : "max";

      setFormData((prev) => ({
        ...prev,
        salaryRange: {
          ...prev.salaryRange,
          [field]: value,
        },
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.title.trim() || !formData.department.trim()) {
      setError("Job title and department are required.");
      return;
    }

    const payload = {
      ...formData,
      title: formData.title.trim(),
      department: formData.department.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),

      salaryRange: {
        min: Number(formData.salaryRange.min) || 0,
        max: Number(formData.salaryRange.max) || 0,
      },

      requirements: formData.requirements
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    const minSalary = Number(formData.salaryRange.min);
    const maxSalary = Number(formData.salaryRange.max);

    if (
      formData.salaryRange.min === "" ||
      formData.salaryRange.max === "" ||
      !Number.isFinite(minSalary) ||
      !Number.isFinite(maxSalary) ||
      minSalary < 0 ||
      maxSalary < minSalary
    ) {
      setError("Please enter a valid salary range.");
      return;
    }

    try {
      setSaving(true);

      if (editingJobId) {
        await jobService.updateJob(editingJobId, payload);
        setSuccess("Job updated successfully.");
      } else {
        await jobService.createJob(payload);
        setSuccess("Job created successfully.");
      }

      setShowModal(false);
      setEditingJobId(null);
      setFormData(initialForm);

      await fetchJobs();
    } catch (err) {
      console.error("Job save error:", err);

      setError(
        err.response?.data?.message || "Unable to save job."
      );
    } finally {
      setSaving(false);
    }
  };

  const openDeleteModal = (job) => {
    setSelectedJob(job);
    setShowDeleteModal(true);
    setError("");
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setShowDeleteModal(false);
    setSelectedJob(null);
  };

  const handleDelete = async () => {
    if (!selectedJob) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await jobService.deleteJob(selectedJob._id);

      setShowDeleteModal(false);
      setSelectedJob(null);

      setSuccess("Job deleted successfully.");

      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this job. Candidates may already be linked to it."
      );
    } finally {
      setDeleting(false);
    }
  };

  const getStatusClass = (status) => {
    const classes = {
      open: "text-bg-success",
      closed: "text-bg-secondary",
      "on-hold": "text-bg-warning",
    };

    return classes[status] || "text-bg-secondary";
  };

  const formatEmploymentType = (type = "") =>
    type
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const counts = {
    total: jobs.length,
    open: jobs.filter((job) => job.status === "open").length,
    closed: jobs.filter((job) => job.status === "closed").length,
    onHold: jobs.filter((job) => job.status === "on-hold").length,
  };

  return (
    <div className="container-fluid py-3">
      {/* Page Heading */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Jobs Management</h3>
          <p className="text-secondary small mb-0">
            Create and manage your recruitment opportunities.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={fetchJobs}
            disabled={loading}
          >
            <RefreshCw size={16} className="me-2" />
            Refresh
          </button>

          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} className="me-2" />
            Create Job
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && !showModal && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          />
        </div>
      )}

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Jobs", value: counts.total },
          { label: "Open Jobs", value: counts.open },
          { label: "Closed Jobs", value: counts.closed },
          { label: "On Hold", value: counts.onHold },
        ].map((item) => (
          <div className="col-6 col-xl-3" key={item.label}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <p className="text-secondary small mb-2">{item.label}</p>
                <h3 className="fw-bold mb-0">{item.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Search size={17} />
                </span>

                <input
                  type="search"
                  className="form-control"
                  placeholder="Search by job title, department or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="on-hold">On Hold</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">All Jobs</h5>
            <span className="badge text-bg-light border text-secondary">
              {filteredJobs.length} Jobs
            </span>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
              <p className="text-secondary small mt-3 mb-0">
                Loading jobs...
              </p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-5">
              <BriefcaseBusiness size={40} className="text-secondary mb-3" />
              <h6 className="fw-semibold">No jobs found</h6>
              <p className="text-secondary small">
                Create a job or change your search filters.
              </p>

              <button className="btn btn-primary btn-sm" onClick={openCreateModal}>
                <Plus size={15} className="me-1" />
                Create First Job
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Job Details</th>
                    <th>Location</th>
                    <th>Employment</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredJobs.map((job) => (
                    <tr key={job._id}>
                      <td>
                        <div className="fw-semibold">{job.title}</div>
                        <div className="text-secondary small">
                          {job.department}
                        </div>
                      </td>

                      <td className="small text-secondary">
                        <MapPin size={14} className="me-1" />
                        {job.location || "Not specified"}
                      </td>

                      <td className="small">
                        {formatEmploymentType(job.employmentType)}
                      </td>

                      <td>
                        <span className={`badge ${getStatusClass(job.status)}`}>
                          {formatEmploymentType(job.status)}
                        </span>
                      </td>

                      <td className="small text-secondary">
                        {job.createdAt
                          ? new Date(job.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="Edit Job"
                            onClick={() => openEditModal(job)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Delete Job"
                            onClick={() => openDeleteModal(job)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}

      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jobModalTitle"
          style={{
            backgroundColor: "rgba(0,0,0,0.5)",
            overflowY: "hidden",
          }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div
              className="modal-content border-0 shadow"
              style={{ maxHeight: "calc(100vh - 2rem)" }}
            >
              {/* Header */}
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold" id="jobModalTitle">
                    {editingJobId ? "Edit Job" : "Create New Job"}
                  </h5>

                  <p className="text-secondary small mb-0">
                    Enter the job information below.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Close"
                />
              </div>

              {/* Body */}
              <form onSubmit={handleSubmit} className="d-flex flex-column overflow-hidden">
                <div
                  className="modal-body"
                  style={{
                    overflowY: "auto",
                    minHeight: 0,
                  }}
                >
                  {error && (
                    <div className="alert alert-danger py-2 small">
                      {error}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Job Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        placeholder="Frontend Developer"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Department *
                      </label>
                      <input
                        type="text"
                        name="department"
                        className="form-control"
                        placeholder="Engineering"
                        value={formData.department}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        className="form-control"
                        placeholder="Delhi / Remote"
                        value={formData.location}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Employment Type
                      </label>
                      <select
                        name="employmentType"
                        className="form-select"
                        value={formData.employmentType}
                        onChange={handleChange}
                      >
                        <option value="full-time">Full Time</option>
                        <option value="part-time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Minimum Salary (LPA)
                      </label>

                      <input
                        type="number"
                        name="salaryMin"
                        className="form-control"
                        placeholder="4"
                        min="0"
                        step="0.1"
                        value={formData.salaryRange.min}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Maximum Salary (LPA)
                      </label>

                      <input
                        type="number"
                        name="salaryMax"
                        className="form-control"
                        placeholder="6"
                        min="0"
                        step="0.1"
                        value={formData.salaryRange.max}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">
                        Job Status
                      </label>
                      <select
                        name="status"
                        className="form-select"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                        <option value="on-hold">On Hold</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Job Description
                      </label>
                      <textarea
                        name="description"
                        className="form-control"
                        rows="4"
                        placeholder="Describe the role and responsibilities..."
                        value={formData.description}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Requirements
                      </label>
                      <textarea
                        name="requirements"
                        className="form-control"
                        rows="3"
                        placeholder="React, JavaScript, Node.js"
                        value={formData.requirements}
                        onChange={handleChange}
                      />
                      <div className="form-text">
                        Enter requirements separated by commas.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="modal-footer bg-white">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingJobId
                        ? "Update Job"
                        : "Create Job"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}


      {showDeleteModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deleteModalTitle"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-body text-center p-4">
                <div className="bg-danger-subtle text-danger rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: 60, height: 60 }}
                >
                  <Trash2 size={26} />
                </div>

                <h5 className="fw-bold mb-2" id="deleteModalTitle">
                  Delete Job?
                </h5>

                <p className="text-secondary mb-2">
                  Are you sure you want to delete this job?
                </p>

                <div className="bg-light rounded p-3 mb-3">
                  <strong>{selectedJob?.title}</strong>
                  <div className="small text-secondary">
                    {selectedJob?.department}
                  </div>
                </div>

                <p className="text-danger small mb-4">
                  This action cannot be undone.
                </p>

                <div className="d-flex justify-content-center gap-2">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={closeDeleteModal}
                    disabled={deleting}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger px-4"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 size={15} className="me-2" />
                        Delete Job
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default Jobs;
