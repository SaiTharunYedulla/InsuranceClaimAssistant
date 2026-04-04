import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  FileText, Bot, ShieldCheck, BarChart3, Upload, MessageCircle,
  CheckCircle2, ArrowRight, Zap, Clock, Target, TrendingUp, Lock, Award
} from 'lucide-react';
import './LandingPage.css';

/* ── Animated Counter ── */
function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1800;
          const steps = 50;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

function LandingPage() {
  const features = [
    {
      icon: <FileText size={24} />,
      title: 'Smart Policy Analysis',
      description: 'Upload insurance policy documents in PDF, DOCX, or TXT and get instant AI-powered extraction of key terms, coverage, and exclusions.',
      color: '#4f46e5',
    },
    {
      icon: <Bot size={24} />,
      title: 'AI Claim Assistant',
      description: 'Converse naturally with our AI agent that deeply understands your policy and guides you through claims with contextual responses.',
      color: '#0d9488',
    },
    {
      icon: <ShieldCheck size={24} />,
      title: 'Instant Eligibility',
      description: 'Get automated rule-based claim evaluation with confidence scores, satisfied criteria, and clear reasons for any decision.',
      color: '#059669',
    },
    {
      icon: <BarChart3 size={24} />,
      title: 'Analytics Dashboard',
      description: 'Track all claim sessions, eligibility trends, confidence scores, and rejection patterns in a comprehensive visual dashboard.',
      color: '#d97706',
    },
  ];

  const steps = [
    {
      icon: <Upload size={28} />,
      title: 'Upload Policy',
      description: 'Drag and drop your insurance policy document. Our AI parses and extracts key information instantly.',
    },
    {
      icon: <MessageCircle size={28} />,
      title: 'Describe Your Claim',
      description: 'Chat with our AI assistant. Provide claim details like type, amount, and incident date naturally.',
    },
    {
      icon: <CheckCircle2 size={28} />,
      title: 'Get Results',
      description: 'Receive instant eligibility assessment with confidence score, criteria analysis, and actionable insights.',
    },
  ];

  const stats = [
    { value: 10000, suffix: '+', label: 'Claims Processed', icon: <TrendingUp size={20} /> },
    { value: 99, suffix: '%', label: 'Accuracy Rate', icon: <Target size={20} /> },
    { value: 2, suffix: 'min', label: 'Avg. Response', icon: <Clock size={20} /> },
    { value: 24, suffix: '/7', label: 'Availability', icon: <Zap size={20} /> },
  ];

  return (
    <div className="page landing-page">
      {/* ── Hero Section ── */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="hero-shape hero-shape-1" />
          <div className="hero-shape hero-shape-2" />
          <div className="hero-shape hero-shape-3" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge animate-in">
            <Zap size={14} />
            AI-Powered Claims Processing
          </div>
          <h1 className="hero-title animate-in" style={{ animationDelay: '0.1s' }}>
            Insurance Claims,<br />
            <span className="gradient-text">Made Intelligent.</span>
          </h1>
          <p className="hero-subtitle animate-in" style={{ animationDelay: '0.2s' }}>
            Upload your policy, chat with our AI assistant, and get instant
            eligibility assessments — all in one seamless, enterprise-grade platform.
          </p>
          <div className="hero-actions animate-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/session" className="btn btn-primary btn-lg">
              Start New Session
              <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn btn-outline btn-lg">
              View Dashboard
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="hero-trust animate-in" style={{ animationDelay: '0.5s' }}>
            <div className="trust-item">
              <Lock size={14} />
              <span>256-bit Encryption</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <ShieldCheck size={14} />
              <span>HIPAA Compliant</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <Award size={14} />
              <span>Enterprise Grade</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Strip ── */}
      <section className="stats-strip">
        <div className="container">
          <div className="stats-strip-grid">
            {stats.map((stat, i) => (
              <div className="stats-strip-item" key={i}>
                <div className="stats-strip-icon">{stat.icon}</div>
                <div className="stats-strip-value">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="stats-strip-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="features-section">
        <div className="container">
          <div className="features-header">
            <div className="section-badge">
              <Zap size={14} />
              Features
            </div>
            <h2 className="section-title">Powerful Features</h2>
            <p className="section-subtitle">
              Everything you need to process and evaluate insurance claims efficiently and accurately.
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div className="feature-card glass-card" key={index}>
                <div className="feature-icon-wrap" style={{ background: `${feature.color}10`, color: feature.color }}>
                  {feature.icon}
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="feature-link">
                  Learn more <ArrowRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="how-it-works">
        <div className="container">
          <div className="features-header">
            <div className="section-badge">
              <Target size={14} />
              How It Works
            </div>
            <h2 className="section-title">Three Simple Steps</h2>
            <p className="section-subtitle">
              From policy upload to eligibility result — streamlined and intelligent.
            </p>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <div className="step-card" key={index}>
                <div className="step-number">{String(index + 1).padStart(2, '0')}</div>
                <div className="step-icon-wrap">
                  {step.icon}
                </div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
                {index < steps.length - 1 && <div className="step-connector" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-bg-shapes">
              <div className="cta-shape cta-shape-1" />
              <div className="cta-shape cta-shape-2" />
            </div>
            <div className="cta-content">
              <h2 className="cta-title">Ready to Get Started?</h2>
              <p className="cta-text">
                Upload your first policy document and let our AI assistant guide you through the claims process in minutes.
              </p>
              <Link to="/session" className="btn btn-primary btn-lg">
                Start Now <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
