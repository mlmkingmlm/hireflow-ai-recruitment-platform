
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  BriefcaseBusiness,
  UserCheck,
  UserX,
  RefreshCw,
  TrendingUp,
  Clock3,
  CalendarDays,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import api from "../services/api";

const initialOverview = {
  totalJobs: 0,
  openJobs: 0,
  closedJobs: 0,
  onHoldJobs: 0,
  totalCandidates: 0,
  selectedCandidates: 0,
  rejectedCandidates: 0,
  activeCandidates: 0,
};

const Dashboard = () => {
  const [overview, setOverview] = useState(initialOverview);
  const [pipeline, setPipeline] = useState([]);
  const [recentCandidates, setRecentCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [overviewRes, pipelineRes, recentRes] = await Promise.all([
        api.get("/dashboard/overview"),
        api.get("/dashboard/pipeline"),
        api.get("/dashboard/recent-candidates"),
      ]);

      // Supports both { data: {...} } and direct response objects.
      const overviewData =
        overviewRes.data?.data ?? overviewRes.data ?? {};

      const pipelineData =
        pipelineRes.data?.data ?? pipelineRes.data ?? [];

      const recentData =
        recentRes.data?.data ?? recentRes.data ?? [];

      const setOverviewData = overviewData || {};

      setOverview({
        totalJobs: setOverviewData.jobs?.total ?? 0,
        openJobs: setOverviewData.jobs?.open ?? 0,
        closedJobs: setOverviewData.jobs?.closed ?? 0,
        onHoldJobs: setOverviewData.jobs?.onHold ?? 0,

        totalCandidates: setOverviewData.candidates?.total ?? 0,
        selectedCandidates: setOverviewData.candidates?.selected ?? 0,
        rejectedCandidates: setOverviewData.candidates?.rejected ?? 0,
        activeCandidates: setOverviewData.candidates?.active ?? 0,
      });

      setPipeline(
        Array.isArray(pipelineData)
          ? pipelineData
          : pipelineData.pipeline ?? []
      );

      setRecentCandidates(
        Array.isArray(recentData)
          ? recentData
          : recentData.candidates ?? []
      );
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const stats = [
    {
      title: "Total Jobs",
      value: overview.totalJobs,
      description: `${overview.openJobs} currently open`,
      icon: BriefcaseBusiness,
      color: "primary",
    },
    {
      title: "Total Candidates",
      value: overview.totalCandidates,
      description: `${overview.activeCandidates} active candidates`,
      icon: Users,
      color: "info",
    },
    {
      title: "Selected",
      value: overview.selectedCandidates,
      description: "Successfully selected",
      icon: UserCheck,
      color: "success",
    },
    {
      title: "Rejected",
      value: overview.rejectedCandidates,
      description: "Rejected candidates",
      icon: UserX,
      color: "danger",
    },
  ];

  const formatStage = (stage = "") =>
    stage.charAt(0).toUpperCase() + stage.slice(1);

  const getInitials = (name = "Candidate") =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");

  const getStageBadge = (stage) => {
    const badgeClasses = {
      applied: "text-bg-secondary",
      screening: "text-bg-warning",
      interview: "text-bg-info",
      technical: "text-bg-primary",
      selected: "text-bg-success",
      rejected: "text-bg-danger",
    };

    return badgeClasses[stage] || "text-bg-secondary";
  };

  const getCandidateJob = (candidate) => {
    if (candidate.appliedJob && typeof candidate.appliedJob === "object") {
      return candidate.appliedJob.title || "—";
    }

    return "—";
  };

  const getCandidateDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <div className="placeholder-glow mb-4">
          <span className="placeholder col-3 rounded"></span>
          <span className="placeholder col-5 rounded mt-2 d-block"></span>
        </div>

        <div className="row g-3">
          {[1, 2, 3, 4].map((item) => (
            <div className="col-12 col-sm-6 col-xl-3" key={item}>
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <span className="placeholder col-6"></span>
                  <span className="placeholder col-4 d-block mt-3"></span>
                  <span className="placeholder col-8 d-block mt-2"></span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-4 text-secondary small">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      {/* Page Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div className="text-primary small fw-semibold mb-1">
            WORKSPACE OVERVIEW
          </div>

          <h3 className="fw-bold mb-1">Dashboard</h3>

          <p className="text-secondary small mb-0">
            Monitor your recruitment performance and hiring activity.
          </p>
        </div>

        <button
          className="btn btn-outline-primary d-flex align-items-center gap-2"
          onClick={() => fetchDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "spinner-border-sm" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2"
          role="alert"
        >
          <span>{error}</span>

          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => fetchDashboardData()}
          >
            Try Again
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="col-12 col-sm-6 col-xl-3" key={stat.title}>
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-secondary small fw-medium">
                      {stat.title}
                    </span>

                    <div
                      className={`bg-${stat.color}-subtle text-${stat.color} rounded-3 p-2`}
                    >
                      <Icon size={21} />
                    </div>
                  </div>

                  <h2 className="fw-bold mt-3 mb-1">
                    {stat.value ?? 0}
                  </h2>

                  <p className="text-secondary small mb-0">
                    {stat.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pipeline and Job Summary */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold mb-1">Candidate Pipeline</h5>
                  <p className="text-secondary small mb-0">
                    Candidates grouped by hiring stage
                  </p>
                </div>

                <TrendingUp className="text-primary" size={21} />
              </div>

              {pipeline.length > 0 ? (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart
                      data={pipeline}
                      margin={{
                        top: 10,
                        right: 10,
                        left: -20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="stage"
                        tickFormatter={formatStage}
                        axisLine={false}
                        tickLine={false}
                        fontSize={11}
                      />

                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        fontSize={11}
                      />

                      <Tooltip
                        formatter={(value) => [value, "Candidates"]}
                        labelFormatter={formatStage}
                      />

                      <Bar
                        dataKey="count"
                        fill="#7165e8"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center text-secondary py-5">
                  <Users size={35} className="mb-2" />
                  <p className="small mb-0">
                    No candidate pipeline data available.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="fw-bold mb-1">Job Summary</h5>
              <p className="text-secondary small mb-4">
                Current job status
              </p>

              <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                <span className="small text-secondary">
                  <span className="badge rounded-pill text-bg-success me-2">
                    &nbsp;
                  </span>
                  Open Jobs
                </span>
                <strong>{overview.openJobs}</strong>
              </div>

              <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                <span className="small text-secondary">
                  <span className="badge rounded-pill text-bg-secondary me-2">
                    &nbsp;
                  </span>
                  Closed Jobs
                </span>
                <strong>{overview.closedJobs}</strong>
              </div>

              <div className="d-flex justify-content-between align-items-center border-bottom py-3">
                <span className="small text-secondary">
                  <span className="badge rounded-pill text-bg-warning me-2">
                    &nbsp;
                  </span>
                  On Hold
                </span>
                <strong>{overview.onHoldJobs}</strong>
              </div>

              <div className="d-flex justify-content-between align-items-center pt-4">
                <span className="fw-semibold">Total Jobs</span>
                <h4 className="fw-bold mb-0 text-primary">
                  {overview.totalJobs}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Candidates */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-1">Recent Candidates</h5>
              <p className="text-secondary small mb-0">
                Latest candidates added to your workspace
              </p>
            </div>

            <span className="badge text-bg-light border text-secondary">
              Latest {recentCandidates.length}
            </span>
          </div>

          {recentCandidates.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Candidate</th>
                    <th>Email</th>
                    <th>Applied Job</th>
                    <th>Stage</th>
                    <th>Added On</th>
                  </tr>
                </thead>

                <tbody>
                  {recentCandidates.map((candidate) => (
                    <tr key={candidate._id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                            style={{ width: 36, height: 36, fontSize: 12 }}
                          >
                            {getInitials(candidate.name)}
                          </div>

                          <span className="fw-semibold small">
                            {candidate.name}
                          </span>
                        </div>
                      </td>

                      <td className="small text-secondary">
                        {candidate.email}
                      </td>

                      <td className="small">
                        {getCandidateJob(candidate)}
                      </td>

                      <td>
                        <span
                          className={`badge ${getStageBadge(candidate.stage)}`}
                        >
                          {formatStage(candidate.stage)}
                        </span>
                      </td>

                      <td className="small text-secondary">
                        {getCandidateDate(candidate.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-secondary py-5">
              <Users size={35} className="mb-2" />
              <p className="mb-0 small">No candidates found yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Overview */}
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="bg-primary-subtle text-primary rounded-3 p-3">
                <CalendarDays size={23} />
              </div>
              <div>
                <p className="text-secondary small mb-1">
                  Active Recruitment
                </p>
                <h5 className="fw-bold mb-0">
                  {overview.openJobs} Open Positions
                </h5>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="bg-success-subtle text-success rounded-3 p-3">
                <Clock3 size={23} />
              </div>
              <div>
                <p className="text-secondary small mb-1">
                  Hiring Progress
                </p>
                <h5 className="fw-bold mb-0">
                  {overview.activeCandidates} Active Candidates
                </h5>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
