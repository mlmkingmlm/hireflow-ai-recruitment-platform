
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Users,
    RefreshCw,
    Pencil,
    Trash2,
    MapPin,
} from "lucide-react";

import candidateService from "../services/candidateService";
import jobService from "../services/jobService";

const initialForm = {
    name: "",
    email: "",
    phone: "",
    skills: "",
    experience: "",
    currentLocation: "",
    appliedJob: "",
};

const stages = [
    "applied",
    "screening",
    "interview",
    "technical",
    "selected",
    "rejected",
];

const Candidates = () => {
    const [candidates, setCandidates] = useState([]);
    const [jobs, setJobs] = useState([]);

    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [selectedCandidate, setSelectedCandidate] = useState(null);

    const [search, setSearch] = useState("");
    const [stageFilter, setStageFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [candidateResponse, jobResponse] = await Promise.all([
                candidateService.getAllCandidates(),
                jobService.getAllJobs(),
            ]);

            const candidateData =
                candidateResponse.data ?? candidateResponse.candidates ?? candidateResponse;

            const jobData =
                jobResponse.data ?? jobResponse.jobs ?? jobResponse;

            setCandidates(
                Array.isArray(candidateData)
                    ? candidateData
                    : candidateData.candidates ?? []
            );

            setJobs(Array.isArray(jobData) ? jobData : []);
        } catch (err) {
            console.error("Candidates loading error:", err);
            setError(
                err.response?.data?.message || "Unable to load candidates."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (showModal || showDeleteModal) {
            const previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";

            return () => {
                document.body.style.overflow = previousOverflow;
            };
        }
    }, [showModal, showDeleteModal]);

    const filteredCandidates = useMemo(() => {
        return candidates.filter((candidate) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                candidate.name?.toLowerCase().includes(searchValue) ||
                candidate.email?.toLowerCase().includes(searchValue) ||
                candidate.phone?.includes(searchValue);

            const matchesStage =
                stageFilter === "all" || candidate.stage === stageFilter;

            return matchesSearch && matchesStage;
        });
    }, [candidates, search, stageFilter]);

    const counts = {
        total: candidates.length,
        applied: candidates.filter((item) => item.stage === "applied").length,
        interview: candidates.filter((item) => item.stage === "interview").length,
        selected: candidates.filter((item) => item.stage === "selected").length,
    };

    const getInitials = (name = "Candidate") =>
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join("");

    const getStageClass = (stage) => {
        const classes = {
            applied: "text-bg-secondary",
            screening: "text-bg-warning",
            interview: "text-bg-info",
            technical: "text-bg-primary",
            selected: "text-bg-success",
            rejected: "text-bg-danger",
        };

        return classes[stage] || "text-bg-secondary";
    };

    const formatStage = (stage = "") =>
        stage.charAt(0).toUpperCase() + stage.slice(1);

    const getJobTitle = (candidate) => {
        if (candidate.appliedJob && typeof candidate.appliedJob === "object") {
            return candidate.appliedJob.title || "—";
        }

        return jobs.find(
            (job) => job._id === candidate.appliedJob
        )?.title || "—";
    };

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (candidate) => {
        setEditingId(candidate._id);

        setFormData({
            name: candidate.name || "",
            email: candidate.email || "",
            phone: candidate.phone || "",
            skills: Array.isArray(candidate.skills)
                ? candidate.skills.join(", ")
                : candidate.skills || "",
            experience: candidate.experience ?? "",
            currentLocation: candidate.currentLocation || "",
            appliedJob:
                typeof candidate.appliedJob === "object"
                    ? candidate.appliedJob?._id || ""
                    : candidate.appliedJob || "",
        });

        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingId(null);
        setFormData(initialForm);
        setError("");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.appliedJob) {
            setError("Please select a job for this candidate.");
            return;
        }

        if (
            formData.experience === "" ||
            !Number.isFinite(Number(formData.experience)) ||
            Number(formData.experience) < 0
        ) {
            setError("Please enter valid experience in years.");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            skills: formData.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean),
            experience: Number(formData.experience),
            currentLocation: formData.currentLocation.trim(),
            appliedJob: formData.appliedJob,
        };

        try {
            setSaving(true);

            if (editingId) {
                await candidateService.updateCandidate(editingId, payload);
                setSuccess("Candidate updated successfully.");
            } else {
                await candidateService.createCandidate(payload);
                setSuccess("Candidate added successfully.");
            }

            setShowModal(false);
            setEditingId(null);
            setFormData(initialForm);

            await fetchData();
        } catch (err) {
            console.error("Candidate save error:", err);
            setError(
                err.response?.data?.message || "Unable to save candidate."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleStageChange = async (candidate, newStage) => {
        if (candidate.stage === newStage) return;

        try {
            setError("");
            setSuccess("");

            await candidateService.updateCandidateStage(
                candidate._id,
                newStage
            );

            setSuccess(`${candidate.name}'s stage updated.`);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update candidate stage."
            );
        }
    };

    const openDeleteModal = (candidate) => {
        setSelectedCandidate(candidate);
        setShowDeleteModal(true);
        setError("");
    };

    const closeDeleteModal = () => {
        if (deleting) return;

        setShowDeleteModal(false);
        setSelectedCandidate(null);
    };

    const handleDelete = async () => {
        if (!selectedCandidate) return;

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await candidateService.deleteCandidate(selectedCandidate._id);

            setShowDeleteModal(false);
            setSelectedCandidate(null);
            setSuccess("Candidate deleted successfully.");

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete candidate."
            );
        } finally {
            setDeleting(false);
        }
    };

    useEffect(() => {
        setTimeout(() => {
            setSuccess("");
        }, 2000);
    }, [success])

    return (
        <div className="container-fluid py-3">
            {/* Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Candidates</h3>
                    <p className="text-secondary small mb-0">
                        Manage applicants and track their hiring progress.
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={fetchData}
                        disabled={loading}
                    >
                        <RefreshCw size={16} className="me-2" />
                        Refresh
                    </button>

                    <button className="btn btn-primary" onClick={openCreateModal}>
                        <Plus size={17} className="me-2" />
                        Add Candidate
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {error && !showModal && !showDeleteModal && (
                <div className="alert alert-danger alert-dismissible">
                    {error}
                    <button
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {success && (
                <div className="alert alert-success alert-dismissible">
                    {success}
                    <button
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    />
                </div>
            )}

            {/* Summary */}
            <div className="row g-3 mb-4">
                {[
                    { label: "Total Candidates", value: counts.total },
                    { label: "Applied", value: counts.applied },
                    { label: "Interviews", value: counts.interview },
                    { label: "Selected", value: counts.selected },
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

            {/* Filters */}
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
                                    placeholder="Search by name, email or phone..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-12 col-md-4">
                            <select
                                className="form-select"
                                value={stageFilter}
                                onChange={(e) => setStageFilter(e.target.value)}
                            >
                                <option value="all">All Hiring Stages</option>
                                {stages.map((stage) => (
                                    <option key={stage} value={stage}>
                                        {formatStage(stage)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Candidate Table */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="fw-bold mb-0">All Candidates</h5>
                        <span className="badge text-bg-light border text-secondary">
                            {filteredCandidates.length} Candidates
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" />
                            <p className="text-secondary small mt-3">
                                Loading candidates...
                            </p>
                        </div>
                    ) : filteredCandidates.length === 0 ? (
                        <div className="text-center py-5">
                            <Users size={40} className="text-secondary mb-3" />
                            <h6 className="fw-semibold">No candidates found</h6>
                            <p className="text-secondary small">
                                Add a candidate or change your search filters.
                            </p>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={openCreateModal}
                            >
                                <Plus size={15} className="me-1" />
                                Add Candidate
                            </button>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Candidate</th>
                                        <th>Applied Job</th>
                                        <th>Experience</th>
                                        <th>Location</th>
                                        <th>Stage</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCandidates.map((candidate) => (
                                        <tr key={candidate._id}>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    <div
                                                        className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                                        style={{ width: 38, height: 38, fontSize: 12 }}
                                                    >
                                                        {getInitials(candidate.name)}
                                                    </div>

                                                    <div>
                                                        <div className="fw-semibold small">
                                                            {candidate.name}
                                                        </div>
                                                        <div className="text-secondary small">
                                                            {candidate.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="small">{getJobTitle(candidate)}</td>

                                            <td className="small">
                                                {candidate.experience ?? 0} years
                                            </td>

                                            <td className="small text-secondary">
                                                <MapPin size={14} className="me-1" />
                                                {candidate.currentLocation || "—"}
                                            </td>

                                            <td>
                                                <select
                                                    className={`form-select form-select-sm ${getStageClass(candidate.stage)}`}
                                                    style={{ minWidth: 120 }}
                                                    value={candidate.stage}
                                                    onChange={(e) =>
                                                        handleStageChange(candidate, e.target.value)
                                                    }
                                                    aria-label={`Hiring stage for ${candidate.name}`}
                                                >
                                                    {stages.map((stage) => (
                                                        <option key={stage} value={stage}>
                                                            {formatStage(stage)}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                                        title="Edit Candidate"
                                                        onClick={() => openEditModal(candidate)}
                                                    >
                                                        <Pencil size={15} />
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Delete Candidate"
                                                        onClick={() => openDeleteModal(candidate)}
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
                    aria-labelledby="candidateModalTitle"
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
                            <div className="modal-header">
                                <div>
                                    <h5 className="modal-title fw-bold" id="candidateModalTitle">
                                        {editingId ? "Edit Candidate" : "Add New Candidate"}
                                    </h5>
                                    <p className="text-secondary small mb-0">
                                        Enter candidate information.
                                    </p>
                                </div>

                                <button
                                    className="btn-close"
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    aria-label="Close"
                                />
                            </div>

                            <form onSubmit={handleSubmit} className="d-flex flex-column overflow-hidden">
                                <div className="modal-body" style={{ overflowY: "auto", minHeight: 0 }}>
                                    {error && (
                                        <div className="alert alert-danger py-2 small">
                                            {error}
                                        </div>
                                    )}

                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Full Name *
                                            </label>
                                            <input
                                                name="name"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={handleChange}
                                                placeholder="Rahul Sharma"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Email Address *
                                            </label>
                                            <input
                                                type="email"
                                                name="email"
                                                className="form-control"
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="rahul@example.com"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                className="form-control"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="9876543210"
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Experience (Years) *
                                            </label>
                                            <input
                                                type="number"
                                                name="experience"
                                                className="form-control"
                                                value={formData.experience}
                                                onChange={handleChange}
                                                min="0"
                                                step="0.5"
                                                placeholder="1"
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Current Location
                                            </label>
                                            <input
                                                name="currentLocation"
                                                className="form-control"
                                                value={formData.currentLocation}
                                                onChange={handleChange}
                                                placeholder="Delhi"
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">
                                                Applied Job *
                                            </label>
                                            <select
                                                name="appliedJob"
                                                className="form-select"
                                                value={formData.appliedJob}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="">Select a job</option>
                                                {jobs
                                                    .filter((job) => job.status === "open")
                                                    .map((job) => (
                                                        <option key={job._id} value={job._id}>
                                                            {job.title}
                                                        </option>
                                                    ))}
                                            </select>
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label small fw-semibold">
                                                Skills
                                            </label>
                                            <textarea
                                                name="skills"
                                                className="form-control"
                                                rows="3"
                                                value={formData.skills}
                                                onChange={handleChange}
                                                placeholder="React.js, JavaScript, Node.js, MongoDB"
                                            />
                                            <div className="form-text">
                                                Separate skills using commas.
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer">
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
                                            : editingId
                                                ? "Update Candidate"
                                                : "Add Candidate"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="deleteCandidateTitle"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-body text-center p-4">
                                <div
                                    className="bg-danger-subtle text-danger rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                    style={{ width: 60, height: 60 }}
                                >
                                    <Trash2 size={26} />
                                </div>

                                <h5 className="fw-bold" id="deleteCandidateTitle">
                                    Delete Candidate?
                                </h5>

                                <p className="text-secondary small">
                                    Are you sure you want to delete this candidate?
                                </p>

                                <div className="bg-light rounded p-3 mb-3">
                                    <strong>{selectedCandidate?.name}</strong>
                                    <div className="text-secondary small">
                                        {selectedCandidate?.email}
                                    </div>
                                </div>

                                <div className="d-flex justify-content-center gap-2">
                                    <button
                                        className="btn btn-light px-4"
                                        onClick={closeDeleteModal}
                                        disabled={deleting}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        className="btn btn-danger px-4"
                                        onClick={handleDelete}
                                        disabled={deleting}
                                    >
                                        {deleting ? "Deleting..." : "Delete Candidate"}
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

export default Candidates;
