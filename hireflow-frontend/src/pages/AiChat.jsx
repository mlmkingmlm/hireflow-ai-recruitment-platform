
import { useState } from "react";
import {
  sendAIMessage,
  updateCandidateStage,
} from "../services/aiService";

const AIChat = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");

  // ======================================
  // SEND MESSAGE TO AI
  // ======================================

  const handleSendMessage = async (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await sendAIMessage(trimmedMessage);

      const aiMessage = {
        id: Date.now() + 1,
        role: "ai",
        content: response.answer,
        sources: response.sources || [],
        actions: (response.actions || []).map((action) => ({
          ...action,
          status: "pending_confirmation",
        })),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error("AI Chat Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to generate AI response. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================
  // CONFIRM CANDIDATE STAGE UPDATE
  // ======================================

  const handleConfirmAction = async (messageId, actionIndex, action) => {
    const actionKey = `${messageId}-${actionIndex}`;

    if (actionLoading) return;

    setActionLoading(actionKey);
    setError("");

    try {
      const response = await updateCandidateStage(
        action.candidateId,
        action.proposedStage
      );

      if (!response.success) {
        throw new Error(
          response.message || "Unable to update candidate stage."
        );
      }

      // Update proposal status after successful API response.
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id !== messageId) return msg;

          return {
            ...msg,
            actions: msg.actions.map((item, index) =>
              index === actionIndex
                ? { ...item, status: "confirmed" }
                : item
            ),
          };
        })
      );
    } catch (err) {
      console.error("Stage Update Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update candidate stage."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ======================================
  // CANCEL PROPOSAL
  // ======================================

  const handleCancelAction = (messageId, actionIndex) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId) return msg;

        return {
          ...msg,
          actions: msg.actions.map((action, index) =>
            index === actionIndex
              ? { ...action, status: "cancelled" }
              : action
          ),
        };
      })
    );
  };

  // ======================================
  // UI
  // ======================================

  return (
    <div className="container-fluid py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-xl-10">

          {/* HEADER */}
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h3 className="fw-bold mb-1">HireFlow AI</h3>
              <p className="text-muted mb-0">
                Your intelligent recruitment assistant
              </p>
            </div>

            <span className="badge bg-success-subtle text-success px-3 py-2">
              AI Assistant
            </span>
          </div>

          {/* CHAT CONTAINER */}
          <div
            className="card border-0 shadow-sm"
            style={{ height: "70vh" }}
          >
            {/* MESSAGES */}
            <div
              className="card-body overflow-auto p-4"
              style={{ flex: 1 }}
            >
              {messages.length === 0 && (
                <div className="text-center mt-5">
                  <h4 className="fw-semibold">
                    Welcome to HireFlow AI
                  </h4>

                  <p className="text-muted">
                    Ask questions about your jobs, candidates,
                    or recruitment pipeline.
                  </p>

                  <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() =>
                        setMessage("Show me all open jobs")
                      }
                    >
                      Show open jobs
                    </button>

                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() =>
                        setMessage("Find candidates with React skills")
                      }
                    >
                      Find React candidates
                    </button>

                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() =>
                        setMessage("Show candidates in interview stage")
                      }
                    >
                      Interview candidates
                    </button>
                  </div>
                </div>
              )}

              {/* MESSAGE LIST */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`d-flex mb-4 ${
                    msg.role === "user"
                      ? "justify-content-end"
                      : "justify-content-start"
                  }`}
                >
                  <div
                    className={`rounded-3 p-3 ${
                      msg.role === "user"
                        ? "bg-primary text-white"
                        : "bg-light border"
                    }`}
                    style={{
                      maxWidth: "85%",
                      minWidth: "180px",
                    }}
                  >
                    <div className="small fw-semibold mb-2">
                      {msg.role === "user" ? "You" : "HireFlow AI"}
                    </div>

                    <div
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {msg.content}
                    </div>

                    {/* SOURCE REFERENCES */}
                    {msg.sources?.length > 0 && (
                      <div className="mt-3 pt-2 border-top">
                        <div className="small fw-semibold mb-2">
                          Sources
                        </div>

                        {msg.sources.map((source) => (
                          <div
                            key={`${source.type}-${source.id}`}
                            className="small mb-1"
                          >
                            <span className="badge bg-secondary me-2">
                              {source.type}
                            </span>

                            {source.title}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ACTION PROPOSALS */}
                    {msg.actions?.map((action, index) => (
                      <div
                        key={`${action.candidateId}-${index}`}
                        className="card mt-3 border shadow-sm"
                      >
                        <div className="card-body text-dark">

                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bold mb-0">
                              Candidate Stage Update
                            </h6>

                            <span
                              className={`badge ${
                                action.status === "confirmed"
                                  ? "bg-success"
                                  : action.status === "cancelled"
                                  ? "bg-secondary"
                                  : "bg-warning text-dark"
                              }`}
                            >
                              {action.status === "confirmed"
                                ? "Confirmed"
                                : action.status === "cancelled"
                                ? "Cancelled"
                                : "Pending Confirmation"}
                            </span>
                          </div>

                          <h6 className="fw-semibold">
                            {action.candidateName}
                          </h6>

                          <div className="row align-items-center my-3">
                            <div className="col-5">
                              <small className="text-muted">
                                Current Stage
                              </small>

                              <div className="fw-semibold text-capitalize">
                                {action.currentStage}
                              </div>
                            </div>

                            <div className="col-2 text-center">
                              <span className="fs-4">→</span>
                            </div>

                            <div className="col-5">
                              <small className="text-muted">
                                Proposed Stage
                              </small>

                              <div className="fw-semibold text-primary text-capitalize">
                                {action.proposedStage}
                              </div>
                            </div>
                          </div>

                          {action.status === "pending_confirmation" && (
                            <div className="d-flex gap-2 mt-3">
                              <button
                                className="btn btn-success btn-sm"
                                disabled={actionLoading !== null}
                                onClick={() =>
                                  handleConfirmAction(
                                    msg.id,
                                    index,
                                    action
                                  )
                                }
                              >
                                {actionLoading === `${msg.id}-${index}`
                                  ? "Updating..."
                                  : "Confirm"}
                              </button>

                              <button
                                className="btn btn-outline-secondary btn-sm"
                                disabled={actionLoading !== null}
                                onClick={() =>
                                  handleCancelAction(msg.id, index)
                                }
                              >
                                Cancel
                              </button>
                            </div>
                          )}

                          {action.status === "confirmed" && (
                            <div className="small text-success mt-2">
                              Candidate stage updated successfully.
                            </div>
                          )}

                          {action.status === "cancelled" && (
                            <div className="small text-muted mt-2">
                              Proposal cancelled. No change was made.
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* LOADING */}
              {loading && (
                <div className="text-muted small">
                  <span className="spinner-border spinner-border-sm me-2" />
                  HireFlow AI is thinking...
                </div>
              )}

              <div />
            </div>

            {/* ERROR */}
            {error && (
              <div className="alert alert-danger mx-3 mb-2 py-2">
                {error}
              </div>
            )}

            {/* MESSAGE INPUT */}
            <div className="card-footer bg-white border-0 p-3">
              <form onSubmit={handleSendMessage}>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ask HireFlow AI anything..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={loading}
                  />

                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={loading || !message.trim()}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm" />
                    ) : (
                      "Send"
                    )}
                  </button>
                </div>
              </form>

              <small className="text-muted d-block mt-2">
                AI responses should be verified before taking action.
              </small>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AIChat;
