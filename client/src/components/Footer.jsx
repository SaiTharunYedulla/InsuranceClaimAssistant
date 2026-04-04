import { Shield, Mail, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-brand-col">
            <div className="footer-brand">
              <div className="footer-brand-icon">
                <Shield size={18} strokeWidth={2.5} />
              </div>
              <span>InsuranceClaim<span className="brand-accent">Pro</span></span>
            </div>
            <p className="footer-desc">
              AI-powered claim evaluation platform. Making insurance claims simpler, faster, and smarter.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Quick Links</h4>
            <nav className="footer-links">
              <Link to="/" className="footer-link"><ArrowRight size={13} /> Home</Link>
              <Link to="/session" className="footer-link"><ArrowRight size={13} /> New Session</Link>
              <Link to="/dashboard" className="footer-link"><ArrowRight size={13} /> Dashboard</Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="footer-col">
            <h4 className="footer-col-title">Contact</h4>
            <div className="footer-contact">
              <div className="footer-contact-item">
                <Mail size={14} />
                <span>support@insuranceclaimpro.com</span>
              </div>
              <div className="footer-contact-item">
                <MapPin size={14} />
                <span>Hyderabad, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <span className="footer-copy">
            &copy; {new Date().getFullYear()} InsuranceClaimPro. All rights reserved.
          </span>
          <div className="footer-legal">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
