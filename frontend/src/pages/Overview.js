import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FlaskConical } from 'lucide-react';
import LandingPage from '../components/LandingPage';
import { Badge } from '../components/ui';

export default function Overview() {
  const navigate = useNavigate();
  const goAssess = () => navigate('/assess');

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/">
            <span className="brand-mark">IDBI</span>
            <span className="brand-divider" />
            <span className="brand-name">MSME Health Card</span>
          </Link>
          <nav className="topnav">
            <Link className="nav-link nav-active" to="/">Overview</Link>
            <Link className="nav-link" to="/assess">Assess</Link>
          </nav>
          <div className="topbar-actions">
            <Badge tone="neutral" icon={FlaskConical}>Prototype</Badge>
            <button className="btn btn-primary btn-sm" onClick={goAssess}>
              Start assessment <ArrowRight size={14} strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <LandingPage onGetStarted={goAssess} />
      </main>

      <footer className="footer">
        <p>Monotonic LightGBM · TreeSHAP · MAPIE Conformal Prediction · RBI Digital Lending Guidelines</p>
      </footer>
    </div>
  );
}
