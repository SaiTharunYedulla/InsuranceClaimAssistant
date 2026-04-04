import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import {
  Upload,
  FileText,
  MessageCircle,
  CheckCircle2,
  Send,
  Paperclip,
  X,
  AlertCircle,
  Search,
  Plus,
  ChevronRight,
  Bot,
  User,
  Menu,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  ClipboardList,
} from "lucide-react";
import api from "../services/api";
import "./SessionPage.css";

/* ── Status Config ── */
const STATUS_CONFIG = {
  Eligible: {
    color: "status-green",
    icon: <CheckCircle2 size={22} />,
    label: "Eligible",
  },
  "Not Eligible": {
    color: "status-red",
    icon: <X size={22} />,
    label: "Not Eligible",
  },
  "Needs Review": {
    color: "status-orange",
    icon: <AlertTriangle size={22} />,
    label: "Needs Review",
  },
  "Insufficient Data": {
    color: "status-gray",
    icon: <HelpCircle size={22} />,
    label: "Insufficient Data",
  },
};

/* ── Step Indicator ── */
function StepIndicator({ currentStep }) {
  const steps = [
    { icon: <Upload size={18} />, label: "Upload" },
    { icon: <MessageCircle size={18} />, label: "Chat" },
    { icon: <CheckCircle2 size={18} />, label: "Result" },
  ];

  return (
    <div className="step-indicator">
      {steps.map((step, i) => (
        <div
          key={i}
          className={`step-item ${i < currentStep ? "completed" : ""} ${i === currentStep ? "active" : ""}`}
        >
          <div className="step-circle">{step.icon}</div>
          <span className="step-label">{step.label}</span>
          {i < steps.length - 1 && <div className="step-line" />}
        </div>
      ))}
    </div>
  );
}

/* ── Rule Evaluation Block ── */
function RuleEvaluationBlock({ evaluation }) {
  if (!evaluation || !evaluation.status) return null;
  const cfg =
    STATUS_CONFIG[evaluation.status] || STATUS_CONFIG["Insufficient Data"];
  const confidence = (evaluation.confidenceScore * 100).toFixed(0);

  return (
    <div className={`rule-block ${cfg.color}`}>
      <div className="rule-header">
        <div className="rule-status-icon">{cfg.icon}</div>
        <div className="rule-status-info">
          <p className="rule-status-text">{evaluation.status}</p>
          <p className="rule-confidence-text">
            Confidence: <strong>{confidence}%</strong>
          </p>
        </div>
      </div>
      <div className="rule-progress-bar">
        <div
          className="rule-progress-fill"
          style={{ width: `${confidence}%` }}
        />
      </div>
      {evaluation.reasons?.length > 0 && (
        <div className="rule-section">
          <p className="rule-label rule-label-error">
            <X size={13} /> Issues
          </p>
          <ul className="rule-list">
            {evaluation.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.satisfiedCriteria?.length > 0 && (
        <div className="rule-section">
          <p className="rule-label rule-label-success">
            <CheckCircle2 size={13} /> Criteria Met
          </p>
          <ul className="rule-list">
            {evaluation.satisfiedCriteria.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.warnings?.length > 0 && (
        <div className="rule-section">
          <p className="rule-label rule-label-warning">
            <AlertTriangle size={13} /> Warnings
          </p>
          <ul className="rule-list">
            {evaluation.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.missingInputs?.length > 0 && (
        <div className="rule-section">
          <p className="rule-label rule-label-info">
            <ClipboardList size={13} /> Missing Info
          </p>
          <ul className="rule-list">
            {evaluation.missingInputs.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── Upload Zone ── */
function UploadZone({ onUploadComplete, sessionId, isInline }) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setError("");
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError("");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    setProgress(0);

    // Simulate progress
    const progressTimer = setInterval(() => {
      setProgress((prev) => Math.min(prev + Math.random() * 15, 90));
    }, 300);

    try {
      const formData = new FormData();
      formData.append("policyDocument", file);
      if (sessionId) formData.append("sessionId", sessionId);

      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        if (u._id) formData.append("userId", u._id);
      } catch {
        /* ignore */
      }

      const res = await api.post("/upload-policy", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      clearInterval(progressTimer);
      setProgress(100);

      setTimeout(() => {
        const data = res.data.data;
        onUploadComplete(data);
        setFile(null);
        setProgress(0);
      }, 400);
    } catch (err) {
      clearInterval(progressTimer);
      setProgress(0);
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const fileTypeIcon = () => {
    if (!file) return null;
    const ext = file.name.split(".").pop().toLowerCase();
    return <FileText size={24} />;
  };

  return (
    <div
      className={`upload-zone ${isInline ? "upload-inline" : "upload-full"}`}
    >
      {!isInline && (
        <div className="upload-header">
          <div className="upload-header-icon">
            <Upload size={28} />
          </div>
          <h2>Upload Policy Document</h2>
          <p>
            Upload your insurance policy to start a new claim evaluation
            session.
          </p>
        </div>
      )}

      <div
        className={`drop-area ${isDragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() =>
          !file &&
          document
            .getElementById(isInline ? "addDocInput" : "fileInput")
            ?.click()
        }
      >
        {file ? (
          <div className="file-preview">
            <div className="file-preview-icon">{fileTypeIcon()}</div>
            <div className="file-info">
              <p className="file-name">{file.name}</p>
              <p className="file-size">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              className="remove-btn"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
              }}
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="drop-content">
            <div className="drop-icon-wrap">
              {isInline ? <Paperclip size={24} /> : <Upload size={28} />}
            </div>
            <p className="drop-text">
              {isInline
                ? "Drop file or click to add"
                : "Drag & drop your policy PDF here"}
            </p>
            <p className="drop-hint">or click to browse • PDF, DOCX, TXT</p>
          </div>
        )}
        <input
          id={isInline ? "addDocInput" : "fileInput"}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
          onChange={handleFileChange}
          hidden
        />
      </div>

      {/* Progress Bar */}
      {uploading && (
        <div className="upload-progress">
          <div className="upload-progress-bar">
            <div
              className="upload-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="upload-progress-text">{Math.round(progress)}%</span>
        </div>
      )}

      {error && (
        <p className="upload-error">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      {file && !uploading && (
        <button className="btn btn-primary upload-btn" onClick={handleUpload}>
          {isInline ? (
            <>
              <Paperclip size={16} /> Add Document
            </>
          ) : (
            <>
              <Upload size={16} /> Upload & Start Session
            </>
          )}
        </button>
      )}
    </div>
  );
}

/* ── Main Session Page ── */
function SessionPage() {
  const { sessionId: urlSessionId } = useParams();
  const navigate = useNavigate();

  const [phase, setPhase] = useState("upload");
  const [showAddDoc, setShowAddDoc] = useState(false);

  const [sessionId, setSessionId] = useState("");
  const [policyId, setPolicyId] = useState("");

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ruleEvaluation, setRuleEvaluation] = useState(null);
  const bottomRef = useRef(null);
  const chatRef = useRef(null);
  const prevMsgCount = useRef(0);
  const isNearBottom = useRef(true);

  const [sessions, setSessions] = useState([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showEvalDetails, setShowEvalDetails] = useState(false);

  const evalStatus = ruleEvaluation?.status || "Pending";
  const evalColor =
    evalStatus === "Eligible"
      ? "status-green"
      : evalStatus === "Not Eligible"
        ? "status-red"
        : evalStatus === "Needs Review"
          ? "status-orange"
          : "status-gray";

  const getUserId = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u._id || "000000000000000000000000";
    } catch {
      return "000000000000000000000000";
    }
  };

  // Track whether user is near the bottom
  const handleChatScroll = () => {
    const el = chatRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    isNearBottom.current = distanceFromBottom < 100;
  };

  // Smart auto-scroll: only scroll if user is already near bottom
  useEffect(() => {
    if (messages.length > prevMsgCount.current && isNearBottom.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevMsgCount.current = messages.length;
  }, [messages]);

  useEffect(() => {
    api
      .get(`/session/user/${getUserId()}`)
      .then((res) => setSessions(res.data.data || []))
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (urlSessionId) {
      loadSession(urlSessionId);
    }
  }, [urlSessionId]);

  const loadSession = async (sid) => {
    try {
      const res = await api.get(`/session/${sid}`);
      const data = res.data.data;
      setSessionId(sid);
      setPolicyId(data.policyId?._id || data.policyId || "");
      setRuleEvaluation(
        data.ruleEvaluation?.status ? data.ruleEvaluation : null,
      );

      const chatRes = await api.get(`/chat/${sid}`);
      const chatMsgs = (chatRes.data.data?.messages || []).map((m, i) => ({
        id: i,
        sender: m.sender,
        content: m.content,
        timestamp: new Date(m.timestamp || m.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));

      if (chatMsgs.length > 0) {
        setMessages(chatMsgs);
      } else {
        setMessages([
          {
            id: 1,
            sender: "agent",
            content:
              "Welcome back! Continue describing your claim — include details like the type, amount, and incident date.",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      }

      setPhase("chat");
    } catch {
      setPhase("upload");
    }
  };

  const handleUploadComplete = (data) => {
    const newSessionId = data.sessionId;
    const newPolicyId = data.policyId;
    const meta = data.structuredMetadata;

    setSessionId(newSessionId);
    setPolicyId(newPolicyId);
    localStorage.setItem("policyId", newPolicyId);
    localStorage.setItem("sessionId", newSessionId);

    const insuranceType = meta?.insuranceType || "your";

    setMessages([
      {
        id: 1,
        sender: "agent",
        content: `✅ Policy uploaded and analyzed successfully!\n\n📋 Detected: **${insuranceType}** insurance\n${meta?.coverageItems?.length ? `📌 Coverage: ${meta.coverageItems.join(", ")}` : ""}\n${meta?.waitingPeriodDays ? `⏳ Waiting period: ${meta.waitingPeriodDays} days` : ""}\n\nDescribe your claim — include the type, amount, and incident date.`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setPhase("chat");
    navigate(`/session/${newSessionId}`, { replace: true });
  };

  const handleAddDocComplete = (data) => {
    setShowAddDoc(false);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "agent",
        content: `📎 Additional document uploaded and indexed. I can now reference this document in our conversation.`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    if (!policyId) {
      setError("No policy uploaded. Please upload a policy document first.");
      return;
    }

    const userMsg = {
      id: Date.now(),
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/chat", {
        message: text,
        policyId,
        sessionId: sessionId || undefined,
        userId: getUserId(),
      });

      const data = res.data.data;

      if (data.sessionId && data.sessionId !== sessionId) {
        setSessionId(data.sessionId);
        localStorage.setItem("sessionId", data.sessionId);
      }

      if (data.ruleEvaluation) setRuleEvaluation(data.ruleEvaluation);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "agent",
          content: data.response,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          sender: "agent",
          content: `⚠️ ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewSession = () => {
    setSessionId("");
    setPolicyId("");
    setMessages([]);
    setRuleEvaluation(null);
    setError("");
    setPhase("upload");
    setMobileSidebarOpen(false);
    navigate("/session", { replace: true });
  };

  const currentStep = phase === "upload" ? 0 : ruleEvaluation ? 2 : 1;

  return (
    <div
      className={`page session-page ${phase === "chat" ? "phase-chat" : "phase-upload"}`}
    >
      <div className="container session-outer">
        {/* Mobile top bar */}
        <div className="session-mobile-bar">
          <button
            className="mobile-session-toggle"
            onClick={() => setMobileSidebarOpen(true)}
          >
            <Menu size={18} />
            Sessions
          </button>
        </div>

        {/* Step Indicator */}
        <StepIndicator currentStep={currentStep} />

        <div
          className={`session-container ${phase === "chat" ? "has-eval" : ""}`}
        >
          {/* ── Session Sidebar ── */}
          <div
            className={`session-sidebar glass-card static ${mobileSidebarOpen ? "mobile-open" : ""}`}
          >
            <div className="sidebar-top">
              <h3 className="sidebar-heading">Sessions</h3>
              <div className="sidebar-actions">
                <button
                  className="btn btn-primary btn-sm new-session-btn"
                  onClick={handleNewSession}
                >
                  <Plus size={14} /> New
                </button>
                <button
                  className="mobile-sidebar-close"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close sessions"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="session-list">
              {sessions.map((s) => {
                const isActive = s._id === sessionId;
                const evalStatus = s.ruleEvaluation?.status;
                const type = s.policy?.structuredMetadata?.insuranceType;
                return (
                  <div
                    key={s._id}
                    className={`session-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      if (!isActive) navigate(`/session/${s._id}`);
                      setMobileSidebarOpen(false);
                    }}
                  >
                    <div className="session-item-icon">
                      <FileText size={14} />
                    </div>
                    <div className="session-item-info">
                      <p className="session-type">{type || "Policy"}</p>
                      <p className="session-meta">
                        {evalStatus ? (
                          <span
                            className={`mini-badge ${evalStatus === "Eligible" ? "badge-success" : evalStatus === "Not Eligible" ? "badge-error" : "badge-neutral"}`}
                          >
                            {evalStatus}
                          </span>
                        ) : (
                          <span className="mini-badge badge-neutral">
                            Pending
                          </span>
                        )}
                        <span className="session-date">
                          {new Date(s.createdAt).toLocaleDateString()}
                        </span>
                      </p>
                    </div>
                    <ChevronRight size={14} className="session-item-arrow" />
                  </div>
                );
              })}
              {sessions.length === 0 && (
                <div className="no-sessions">
                  <Search size={20} />
                  <p>No sessions yet</p>
                </div>
              )}
            </div>
          </div>

          {mobileSidebarOpen && (
            <div
              className="mobile-sidebar-backdrop"
              onClick={() => setMobileSidebarOpen(false)}
            />
          )}

          {/* ── Main Content ── */}
          <div className="session-main glass-card static">
            {/* Upload Phase */}
            {phase === "upload" && (
              <div className="upload-phase">
                <UploadZone onUploadComplete={handleUploadComplete} />
              </div>
            )}

            {/* Chat Phase */}
            {phase === "chat" && (
              <>
                {/* Header */}
                <div className="chat-header">
                  <div className="chat-header-info">
                    <div className="chat-header-avatar">
                      <Bot size={18} />
                    </div>
                    <div>
                      <h2 className="chat-title">AI Claim Assistant</h2>
                      <span className="chat-status">
                        <span
                          className={`status-dot ${loading ? "thinking" : "online"}`}
                        />
                        {loading ? "Analyzing..." : "Online"}
                      </span>
                    </div>
                  </div>
                  <div className="chat-header-actions">
                    <button
                      className={`eval-indicator ${evalColor}`}
                      onClick={() => setShowEvalDetails(true)}
                    >
                      <span className="eval-dot" />
                      <span className="eval-label">{evalStatus}</span>
                    </button>
                    <button
                      className="btn btn-ghost add-doc-btn"
                      onClick={() => setShowAddDoc(!showAddDoc)}
                    >
                      <Paperclip size={16} />
                      {showAddDoc ? "Cancel" : "Add Document"}
                    </button>
                  </div>
                </div>

                {/* Inline Upload Overlay */}
                {showAddDoc && (
                  <div className="add-doc-overlay animate-fade">
                    <UploadZone
                      onUploadComplete={handleAddDocComplete}
                      sessionId={sessionId}
                      isInline
                    />
                  </div>
                )}

                {/* Messages */}
                <div
                  className="chat-messages"
                  ref={chatRef}
                  onScroll={handleChatScroll}
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message ${msg.sender}${msg.isError ? " error-msg" : ""}`}
                    >
                      <div className="message-avatar">
                        {msg.sender === "agent" ? (
                          <Bot size={16} />
                        ) : (
                          <User size={16} />
                        )}
                      </div>
                      <div className="message-body">
                        <div className="message-content">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                        <span className="message-time">{msg.timestamp}</span>
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="message agent">
                      <div className="message-avatar">
                        <Bot size={16} />
                      </div>
                      <div className="message-body">
                        <div className="typing-indicator">
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {error && (
                  <p className="chat-error">
                    <AlertCircle size={14} /> {error}
                  </p>
                )}

                {/* Input */}
                <div className="chat-input-area">
                  <div className="chat-input-wrapper">
                    <input
                      type="text"
                      className="chat-input"
                      placeholder="Describe your claim (type, amount, date, diagnosis…)"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={loading}
                    />
                    <button
                      className="send-btn"
                      onClick={handleSend}
                      disabled={!input.trim() || loading}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  <p className="chat-disclaimer">
                    Responses are AI-generated based on your uploaded policy
                    document.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* ── Right Eval Panel ── */}
          {phase === "chat" && (
            <div className="eval-panel glass-card static">
              <h3 className="eval-panel-title">
                <ShieldCheck size={16} /> Claim Evaluation
              </h3>
              {ruleEvaluation ? (
                <RuleEvaluationBlock evaluation={ruleEvaluation} />
              ) : (
                <div className="eval-placeholder">
                  <div className="eval-placeholder-icon">
                    <Search size={28} />
                  </div>
                  <p>
                    Submit claim details to see eligibility evaluation here.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {showEvalDetails && (
          <div
            className="eval-modal-backdrop"
            onClick={() => setShowEvalDetails(false)}
          >
            <div
              className="eval-modal glass-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="eval-modal-header">
                <h3>
                  <ShieldCheck size={16} /> Claim Evaluation
                </h3>
                <button
                  className="eval-modal-close"
                  onClick={() => setShowEvalDetails(false)}
                  aria-label="Close evaluation"
                >
                  <X size={16} />
                </button>
              </div>
              {ruleEvaluation ? (
                <RuleEvaluationBlock evaluation={ruleEvaluation} />
              ) : (
                <div className="eval-placeholder">
                  <div className="eval-placeholder-icon">
                    <Search size={28} />
                  </div>
                  <p>
                    Submit claim details to see eligibility evaluation here.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SessionPage;
