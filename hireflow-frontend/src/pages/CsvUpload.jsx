
import { useEffect, useRef, useState } from "react";
import { Upload, FileSpreadsheet, Download, X, CheckCircle, AlertCircle } from "lucide-react";
import csvService from "../services/csvService";
import jobService from "../services/jobService";

const CSVUpload = () => {
    const fileRef = useRef(null);

    const [file, setFile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [jobId, setJobId] = useState("");
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await jobService.getAllJobs();
                const data = response.data ?? response.jobs ?? response;
                const jobList = Array.isArray(data) ? data : data.jobs ?? [];

                console.log(jobList)

                setJobs(jobList.filter((job) => job.status === "open"));
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load jobs.");
            } finally {
                setLoadingJobs(false);
            }
        };

        fetchJobs();
    }, []);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files?.[0];

        setError("");
        setResult(null);

        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
            setError("Please select a CSV file.");
            e.target.value = "";
            setFile(null);
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("File size must be less than 5 MB.");
            e.target.value = "";
            setFile(null);
            return;
        }

        setFile(selectedFile);
    };


    const handleUpload = async () => {
        if (!file) {
            setError("Please select a CSV file.");
            return;
        }

        if (!jobId) {
            setError("Please select a job.");
            return;
        }

        try {
            setUploading(true);
            setError("");
            setResult(null);

            const response = await csvService.importCandidates(file, jobId);

            setResult({
                totalRecords: response.summary?.totalRecords ?? 0,
                imported: response.summary?.imported ?? 0,
                failed: response.summary?.failed ?? 0,
                failedRecords: response.failedRecords ?? [],
            });

            setFile(null);

            if (fileRef.current) {
                fileRef.current.value = "";
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "CSV import failed. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };


    const handleRemoveFile = () => {
        setFile(null);
        if (fileRef.current) fileRef.current.value = "";
    };

    return (
        <div className="container-fluid py-3">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Import Candidates</h3>
                <p className="text-secondary small mb-0">
                    Upload a CSV file to import multiple candidates at once.
                </p>
            </div>

            {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button
                        className="btn-close ms-auto"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            <div className="row g-4">
                <div className="col-12 col-lg-8">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-1">Upload CSV File</h5>
                            <p className="text-secondary small mb-4">
                                Select an open job and upload your candidate data.
                            </p>

                            <div className="mb-4">
                                <label className="form-label fw-semibold small">
                                    Select Job *
                                </label>

                                <select
                                    className="form-select"
                                    value={jobId}
                                    onChange={(e) => {
                                        setJobId(e.target.value);
                                        setResult(null);
                                    }}
                                    disabled={loadingJobs || uploading}
                                >
                                    <option value="">
                                        {loadingJobs ? "Loading jobs..." : "Choose an open job"}
                                    </option>

                                    {jobs.map((job) => (
                                        <option key={job._id} value={job._id}>
                                            {job.title} - {job.department}
                                        </option>
                                    ))}
                                </select>

                                {!loadingJobs && jobs.length === 0 && (
                                    <div className="form-text text-danger">
                                        No open jobs available. Create an open job first.
                                    </div>
                                )}
                            </div>

                            <div
                                className="border border-2 border-dashed rounded-3 p-5 text-center"
                                role="button"
                                tabIndex={0}
                                onClick={() => fileRef.current?.click()}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        fileRef.current?.click();
                                    }
                                }}
                            >
                                <Upload size={38} className="text-primary mb-3" />

                                <h6 className="fw-semibold">Choose your CSV file</h6>

                                <p className="text-secondary small mb-2">
                                    Click to browse files from your computer
                                </p>

                                <span className="badge text-bg-light border">
                                    CSV only · Maximum 5 MB
                                </span>

                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept=".csv,text/csv"
                                    className="d-none"
                                    onChange={handleFileChange}
                                    disabled={uploading}
                                />
                            </div>

                            {file && (
                                <div className="border rounded-3 p-3 mt-3 d-flex align-items-center gap-3">
                                    <FileSpreadsheet size={28} className="text-success" />

                                    <div className="flex-grow-1 overflow-hidden">
                                        <div className="fw-semibold small text-truncate">
                                            {file.name}
                                        </div>
                                        <div className="text-secondary small">
                                            {(file.size / 1024).toFixed(1)} KB
                                        </div>
                                    </div>

                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={handleRemoveFile}
                                        disabled={uploading}
                                        aria-label="Remove file"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}

                            <div className="d-flex justify-content-end mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleUpload}
                                    disabled={uploading || !file || !jobId}
                                >
                                    {uploading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" />
                                            Importing...
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={16} className="me-2" />
                                            Import Candidates
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>


                    {result && (
                        <div className="card border-0 shadow-sm mt-4">
                            <div className="card-body p-4">

                                <h4 className="fw-bold mb-4">
                                    <i className="bi bi-check-circle text-success me-2"></i>
                                    Import Report
                                </h4>

                                <div className="row g-3 mb-4">

                                    <div className="col-md-3 col-6">
                                        <div className="p-3 rounded bg-light">
                                            <small className="text-muted">Total Records</small>
                                            <h3 className="fw-bold mb-0">
                                                {result.totalRecords}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="col-md-3 col-6">
                                        <div className="p-3 rounded bg-success-subtle">
                                            <small className="text-success">Imported</small>
                                            <h3 className="fw-bold text-success mb-0">
                                                {result.imported}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="col-md-3 col-6">
                                        <div className="p-3 rounded bg-danger-subtle">
                                            <small className="text-danger">Failed</small>
                                            <h3 className="fw-bold text-danger mb-0">
                                                {result.failed}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="col-md-3 col-6">
                                        <div className="p-3 rounded bg-primary-subtle">
                                            <small className="text-primary">Success Rate</small>
                                            <h3 className="fw-bold text-primary mb-0">
                                                {result.totalRecords
                                                    ? Math.round(
                                                        (result.imported / result.totalRecords) * 100
                                                    )
                                                    : 0}%
                                            </h3>
                                        </div>
                                    </div>

                                </div>

                                {result.failedRecords.length > 0 && (
                                    <>
                                        <h6 className="fw-bold mb-3">Failed Records</h6>

                                        <div className="table-responsive">
                                            <table className="table table-bordered table-hover align-middle">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>Row</th>
                                                        <th>Email</th>
                                                        <th>Reason</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {result.failedRecords.map((item, index) => (
                                                        <tr key={index}>
                                                            <td>{item.row}</td>
                                                            <td>{item.email || "N/A"}</td>
                                                            <td>
                                                                <span className="text-danger">
                                                                    {item.reason}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                )}

                            </div>
                        </div>
                    )}

                </div>

                <div className="col-12 col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-4">
                            <h6 className="fw-bold mb-3">CSV Format Guide</h6>

                            <p className="text-secondary small">
                                Your CSV should contain these columns:
                            </p>

                            <div className="d-flex flex-wrap gap-2 mb-3">
                                {[
                                    "name",
                                    "email",
                                    "phone",
                                    "skills",
                                    "experience",
                                    "location",
                                ].map((field) => (
                                    <span className="badge text-bg-light border text-dark" key={field}>
                                        {field}
                                    </span>
                                ))}
                            </div>

                            <hr />

                            <h6 className="fw-semibold small">Data cleaning</h6>

                            <ul className="text-secondary small ps-3 mb-0">
                                <li>Names and emails are trimmed.</li>
                                <li>Emails are converted to lowercase.</li>
                                <li>Skills are split into individual values.</li>
                                <li>Invalid records are reported.</li>
                                <li>Duplicate candidates are rejected.</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CSVUpload;
