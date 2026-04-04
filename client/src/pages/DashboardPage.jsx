import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, CheckCircle2, Trophy, Clock, Plus, ArrowRight,
  FileText, TrendingUp, Search
} from 'lucide-react';
import api from '../services/api';
import './DashboardPage.css';

const STATUS_COLORS = {
  Eligible: 'eligible',
  'Not Eligible': 'ineligible',
  'Needs Review': 'review',
  'Insufficient Data': 'pending',
};

/* ── Animated Counter ── */
function AnimCounter({ target }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const num = parseInt(target, 10) || 0;
          if (num === 0) { setCount(0); return; }
          const duration = 1200;
          const steps = 30;
          const inc = num / steps;
          let cur = 0;
          const timer = setInterval(() => {
            cur += inc;
            if (cur >= num) { setCount(num); clearInterval(timer); }
            else setCount(Math.floor(cur));
          }, duration / steps);
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count}</span>;
}

/* ── SVG Donut Chart ── */
function DonutChart({ data, total, label }) {
  const size = 160;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const segments = data
    .filter((d) => d.value > 0)
    .map((d) => {
      const ratio = d.value / (total || 1);
      const dashLength = circumference * ratio;
      const segment = {
        ...d,
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset: -offset,
      };
      offset += dashLength;
      return segment;
    });

  return (
    <div className="donut-chart-container">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut-svg">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth={strokeWidth}
        />
        {segments.map((seg, i) => (
          <circle
            key={i} cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={seg.color} strokeWidth={strokeWidth}
            strokeDasharray={seg.dashArray} strokeDashoffset={seg.dashOffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.8s ease, stroke-dashoffset 0.8s ease' }}
          />
        ))}
        <text x={size / 2} y={size / 2 - 6} textAnchor="middle" dominantBaseline="central"
          className="donut-center-label" style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}>
          {total}
        </text>
        <text x={size / 2} y={size / 2 + 14} textAnchor="middle" dominantBaseline="central"
          className="donut-center-sub" style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}>
          {label || 'Total'}
        </text>
      </svg>
      <div className="chart-legend">
        {data.map((d, i) => (
          <div className="legend-item" key={i}>
            <span className="legend-dot" style={{ background: d.color }} />
            {d.label}: <span className="legend-count">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Horizontal Bar Chart ── */
function BarChart({ data, total, format }) {
  return (
    <div className="bar-chart-container">
      {data.map((d, i) => {
        const pct = total > 0 ? (d.value / total) * 100 : 0;
        return (
          <div className="bar-row" key={i}>
            <div className="bar-label-row">
              <span className="bar-label">{d.label}</span>
              <span className="bar-count">{format === 'pct' ? `${d.value.toFixed(0)}%` : d.value}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${format === 'pct' ? d.value : pct}%`, background: d.color }} />
            </div>
          </div>
        );
      })}
      {data.length === 0 && (
        <p className="chart-empty-text">No data available yet.</p>
      )}
    </div>
  );
}

/* ── Dashboard Page ── */
function DashboardPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const getUserInfo = () => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch { return {}; }
  };

  const getUserId = () => getUserInfo()._id || '000000000000000000000000';

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get(`/session/user/${getUserId()}`);
        setSessions(res.data.data || []);
      } catch {
        setSessions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  // ── Derive stats ──
  const totalSessions = sessions.length;
  const eligible = sessions.filter((s) => s.ruleEvaluation?.status === 'Eligible').length;
  const notEligible = sessions.filter((s) => s.ruleEvaluation?.status === 'Not Eligible').length;
  const needsReview = sessions.filter((s) => s.ruleEvaluation?.status === 'Needs Review').length;
  const pending = sessions.filter(
    (s) => !s.ruleEvaluation?.status || s.ruleEvaluation?.status === 'Insufficient Data'
  ).length;
  const evaluated = eligible + notEligible + needsReview;

  const stats = [
    { label: 'Total Sessions', value: String(totalSessions), icon: <MessageSquare size={22} />, color: '#4f46e5', bg: '#eef2ff' },
    { label: 'Claims Evaluated', value: String(evaluated), icon: <CheckCircle2 size={22} />, color: '#059669', bg: '#d1fae5' },
    { label: 'Eligible Claims', value: String(eligible), icon: <Trophy size={22} />, color: '#0d9488', bg: '#ccfbf1' },
    { label: 'Pending Review', value: String(pending), icon: <Clock size={22} />, color: '#d97706', bg: '#fef3c7' },
  ];

  // Charts data
  const eligibilityData = [
    { label: 'Eligible', value: eligible, color: '#059669' },
    { label: 'Not Eligible', value: notEligible, color: '#dc2626' },
    { label: 'Needs Review', value: needsReview, color: '#d97706' },
    { label: 'Pending', value: pending, color: '#94a3b8' },
  ];

  const typeColors = { health: '#059669', mobile: '#0891b2', life: '#6366f1', vehicle: '#f59e0b' };
  const typeCounts = {};
  sessions.forEach((s) => {
    const t = s.policy?.structuredMetadata?.insuranceType || 'unknown';
    typeCounts[t] = (typeCounts[t] || 0) + 1;
  });
  const typeData = Object.entries(typeCounts).map(([label, value]) => ({
    label: label.charAt(0).toUpperCase() + label.slice(1),
    value,
    color: typeColors[label] || '#94a3b8',
  }));

  const reasonCounts = {};
  sessions.forEach((s) => {
    if (s.ruleEvaluation?.status === 'Not Eligible' && s.ruleEvaluation?.reasons) {
      s.ruleEvaluation.reasons.forEach((r) => {
        const short = r.length > 60 ? r.substring(0, 57) + '...' : r;
        reasonCounts[short] = (reasonCounts[short] || 0) + 1;
      });
    }
  });
  const rejectionData = Object.entries(reasonCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, value], i) => ({
      label,
      value,
      color: ['#dc2626', '#ef4444', '#f87171', '#fca5a5', '#fecaca'][i] || '#fca5a5',
    }));
  const maxRejection = rejectionData[0]?.value || 1;

  const typeConfidence = {};
  const typeConfCount = {};
  sessions.forEach((s) => {
    const t = s.policy?.structuredMetadata?.insuranceType;
    const conf = s.ruleEvaluation?.confidenceScore;
    if (t && conf != null) {
      typeConfidence[t] = (typeConfidence[t] || 0) + conf;
      typeConfCount[t] = (typeConfCount[t] || 0) + 1;
    }
  });
  const confidenceData = Object.entries(typeConfidence).map(([label, total]) => ({
    label: label.charAt(0).toUpperCase() + label.slice(1),
    value: (total / typeConfCount[label]) * 100,
    color: typeColors[label] || '#94a3b8',
  }));

  const userName = getUserInfo().name || 'User';

  return (
    <div className="page dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header animate-in">
          <div className="dashboard-header-content">
            <div>
              <h1 className="dashboard-greeting">{getGreeting()}, <span className="gradient-text">{userName}</span></h1>
              <p className="section-subtitle">Here's an overview of your insurance claim activity.</p>
            </div>
            <div className="dashboard-actions">
              <button className="btn btn-primary" onClick={() => navigate('/session')}>
                <Plus size={18} /> New Claim
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div
              className="stat-card glass-card"
              key={index}
              style={{ animationDelay: `${0.1 * (index + 1)}s` }}
            >
              <div className="stat-icon" style={{ background: stat.bg, color: stat.color }}>
                {stat.icon}
              </div>
              <div className="stat-info">
                <p className="stat-value"><AnimCounter target={stat.value} /></p>
                <p className="stat-label">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions animate-in" style={{ animationDelay: '0.5s' }}>
          <div className="quick-action-card glass-card" onClick={() => navigate('/session')}>
            <div className="quick-action-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
              <Plus size={20} />
            </div>
            <div>
              <h4>Start New Claim</h4>
              <p>Upload a policy and begin evaluation</p>
            </div>
            <ArrowRight size={16} className="quick-action-arrow" />
          </div>
          <div className="quick-action-card glass-card" onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}>
            <div className="quick-action-icon" style={{ background: '#d1fae5', color: '#059669' }}>
              <TrendingUp size={20} />
            </div>
            <div>
              <h4>View Analytics</h4>
              <p>Check eligibility trends and insights</p>
            </div>
            <ArrowRight size={16} className="quick-action-arrow" />
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="charts-section animate-in" style={{ animationDelay: '0.5s' }}>
          <div className="chart-card glass-card static">
            <h3>Eligibility Breakdown</h3>
            {totalSessions === 0 ? (
              <div className="chart-empty">
                <div className="chart-empty-icon"><TrendingUp size={28} /></div>
                <p>No session data yet.</p>
              </div>
            ) : (
              <DonutChart data={eligibilityData} total={totalSessions} label="Claims" />
            )}
          </div>
          <div className="chart-card glass-card static">
            <h3>Insurance Type Distribution</h3>
            {totalSessions === 0 ? (
              <div className="chart-empty">
                <div className="chart-empty-icon"><FileText size={28} /></div>
                <p>No data available.</p>
              </div>
            ) : (
              <DonutChart data={typeData} total={totalSessions} label="Policies" />
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="charts-section animate-in" style={{ animationDelay: '0.6s' }}>
          <div className="chart-card glass-card static">
            <h3>Top Rejection Reasons</h3>
            {rejectionData.length === 0 ? (
              <div className="chart-empty">
                <div className="chart-empty-icon"><Search size={28} /></div>
                <p>No rejections recorded yet.</p>
              </div>
            ) : (
              <BarChart data={rejectionData} total={maxRejection} />
            )}
          </div>
          <div className="chart-card glass-card static">
            <h3>Avg Confidence by Type</h3>
            {confidenceData.length === 0 ? (
              <div className="chart-empty">
                <div className="chart-empty-icon"><TrendingUp size={28} /></div>
                <p>No evaluated claims yet.</p>
              </div>
            ) : (
              <BarChart data={confidenceData} total={100} format="pct" />
            )}
          </div>
        </div>

        {/* Sessions Table */}
        <div className="sessions-section animate-in" style={{ animationDelay: '0.7s' }}>
          <div className="sessions-title-row">
            <h2 className="sessions-title">Recent Sessions</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/session')}>
              <Plus size={14} /> New Claim
            </button>
          </div>

          <div className="sessions-table glass-card static">
            {loading ? (
              <div className="table-loading"><span className="spinner" /> Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="table-empty">
                <div className="table-empty-icon"><MessageSquare size={28} /></div>
                <p>No sessions yet. <button className="link-btn" onClick={() => navigate('/session')}>Start a session</button> to get started.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Session ID</th>
                    <th>Insurance Type</th>
                    <th>Eligibility</th>
                    <th>Reasons / Criteria</th>
                    <th>Confidence</th>
                    <th>Started</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => {
                    const evalStatus = session.ruleEvaluation?.status;
                    const confidence = session.ruleEvaluation?.confidenceScore;
                    const reasons = session.ruleEvaluation?.reasons || [];
                    const satisfied = session.ruleEvaluation?.satisfiedCriteria || [];

                    let reasonSummary = '—';
                    if (reasons.length > 0) {
                      reasonSummary = reasons[0].length > 50 ? reasons[0].substring(0, 47) + '...' : reasons[0];
                      if (reasons.length > 1) reasonSummary += ` (+${reasons.length - 1} more)`;
                    } else if (satisfied.length > 0) {
                      reasonSummary = `✅ ${satisfied.length} criteria met`;
                    }

                    return (
                      <tr key={session._id} onClick={() => navigate(`/session/${session._id}`)} style={{ cursor: 'pointer' }}>
                        <td className="session-id-cell">
                          {String(session._id).slice(-8)}
                        </td>
                        <td className="session-type-cell">
                          {session.policy?.structuredMetadata?.insuranceType || '—'}
                        </td>
                        <td>
                          {evalStatus ? (
                            <span className={`eligibility-badge ${STATUS_COLORS[evalStatus] || 'pending'}`}>
                              {evalStatus}
                            </span>
                          ) : (
                            <span className="eligibility-badge pending">Pending</span>
                          )}
                        </td>
                        <td className="reasons-cell">
                          {reasonSummary}
                        </td>
                        <td>
                          {confidence != null ? (
                            <div className="mini-bar-wrap">
                              <div className="mini-bar">
                                <div className="mini-bar-fill" style={{ width: `${confidence * 100}%` }} />
                              </div>
                              <span>{(confidence * 100).toFixed(0)}%</span>
                            </div>
                          ) : '—'}
                        </td>
                        <td className="session-date-cell">
                          {new Date(session.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
