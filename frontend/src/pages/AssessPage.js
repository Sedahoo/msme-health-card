import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FlaskConical, AlertTriangle, RotateCcw, PencilLine, FileText } from 'lucide-react';
import MSMEForm, { DEMO_PROFILES, getFormSections } from '../components/MSMEForm';
import HealthCard, { getReportSections } from '../components/HealthCard';
import { Badge, Callout } from '../components/ui';

const FORM_ID = 'assess-form';

export default function AssessPage() {
  const [formData, setFormData] = useState({ gstin: '', industry_type: 'manufacturing' });
  const [activeDemo, setActiveDemo] = useState(null);
  const [cardData, setCardData] = useState(null);
  const [view, setView] = useState('form'); // 'form' | 'report'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const pendingScroll = useRef(null);

  const handleDemo = (key) => {
    setFormData(DEMO_PROFILES[key].data);
    setActiveDemo(key);
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? undefined : parseFloat(value)) : value
    }));
    setActiveDemo(null);
  };

  const handleAssess = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API}/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Assessment failed');
      }
      setCardData(await res.json());
      setView('report');
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // preventDefault matters here: React flushes trusted clicks synchronously,
  // so by the time the browser runs the click's default action the clicked
  // header button can already have been reconciled into the form's submit
  // button — and would phantom-submit the form.
  const showForm = (e) => { e.preventDefault(); setView('form'); window.scrollTo(0, 0); };
  const showReport = (e) => { e.preventDefault(); setView('report'); window.scrollTo(0, 0); };

  const handleReset = (e) => {
    e.preventDefault();
    setFormData({ gstin: '', industry_type: 'manufacturing' });
    setActiveDemo(null);
    setCardData(null);
    setError(null);
    setView('form');
    window.scrollTo(0, 0);
  };

  const inReport = view === 'report' && cardData;
  const formSections = getFormSections(formData);
  const reportSections = cardData ? getReportSections(cardData) : [];
  const visibleSections = inReport ? reportSections : formSections;
  const sectionKeys = visibleSections.map(s => s.key).join('|');

  // Scroll-spy over whichever document is on screen
  useEffect(() => {
    const ids = sectionKeys.split('|').filter(Boolean);
    const els = ids.map(id => document.getElementById(id)).filter(Boolean);
    if (els.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0 }
    );
    els.forEach(el => observer.observe(el));
    setActiveSection(ids[0]);
    return () => observer.disconnect();
  }, [sectionKeys]);

  // Complete a cross-view jump after the target document has rendered
  useEffect(() => {
    if (pendingScroll.current) {
      const key = pendingScroll.current;
      pendingScroll.current = null;
      requestAnimationFrame(() => {
        document.getElementById(key)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [view]);

  const jumpTo = useCallback((key, targetView) => {
    if (targetView && targetView !== view) {
      pendingScroll.current = key;
      setView(targetView);
      return;
    }
    document.getElementById(key)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [view]);

  const renderNavGroup = (label, sections, targetView) => (
    <nav className="ws-nav" aria-label={`${label} sections`}>
      <div className="ws-nav-label">{label}</div>
      {sections.map(s => {
        const isActive = view === targetView && activeSection === s.key;
        return (
          <button
            key={s.key}
            type="button"
            className={`ws-nav-item ${isActive ? 'ws-nav-item-active' : ''}`}
            onClick={() => jumpTo(s.key, targetView)}
          >
            <span>{s.label}</span>
            {s.badge !== undefined && <span className="ws-nav-badge ws-nav-badge-count">{s.badge}</span>}
            {s.total !== undefined && (
              <span className={`ws-nav-badge ${s.filled === s.total ? 'ws-nav-badge-done' : ''}`}>{s.filled}/{s.total}</span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="workspace">
      <a className="skip-link" href="#ws-content">Skip to content</a>

      <aside className="ws-sidebar">
        <div className="ws-sidebar-inner">
          <Link to="/" className="ws-back"><ArrowLeft size={14} strokeWidth={2.25} /> Overview</Link>
          <div className="ws-brand-row">
            <span className="brand-mark">IDBI</span>
            <span className="ws-brand-name">MSME Health Card</span>
          </div>
          {renderNavGroup('Assessment', formSections, 'form')}
          {cardData && renderNavGroup('Report', reportSections, 'report')}
        </div>
        <div className="ws-sidebar-footer">
          <Badge tone="neutral" icon={FlaskConical}>Prototype</Badge>
        </div>
      </aside>

      <div className="ws-main">
        <header className="ws-header">
          <div>
            <div className="ws-breadcrumb">Assess</div>
            <h1 className="ws-title">{inReport ? cardData.gstin : 'New assessment'}</h1>
          </div>
          <div className="ws-header-actions">
            {inReport ? (
              <>
                <button key="reset" type="button" className="btn btn-ghost btn-md" onClick={handleReset}>
                  <RotateCcw size={14} strokeWidth={2.25} /> New assessment
                </button>
                <button key="edit" type="button" className="btn btn-secondary btn-md" onClick={showForm}>
                  <PencilLine size={14} strokeWidth={2.25} /> Edit inputs
                </button>
              </>
            ) : (
              <>
                {cardData && (
                  <button key="view" type="button" className="btn btn-secondary btn-md" onClick={showReport}>
                    <FileText size={14} strokeWidth={2.25} /> View report
                  </button>
                )}
                <button key="generate" type="submit" form={FORM_ID} className="btn btn-primary btn-md" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                      Assessing…
                    </>
                  ) : 'Generate health card'}
                </button>
              </>
            )}
          </div>
        </header>

        <div className="ws-content" id="ws-content">
          {!inReport && (
            <Callout tone="accent" icon={AlertTriangle} title="About this prototype's training data">
              Scores, weights, and probabilities are currently based on the <strong>Home Credit Default Risk dataset</strong> (307,511
              personal loan records from Kaggle), used as a proxy because real MSME loan outcome data is not yet connected. Every value
              below is a derived metric computed from bank statements (Setu AA), GST returns (GSTN API), and EPFO records. Hover the
              info icon next to any field to see exactly how it is calculated.
            </Callout>
          )}

          {inReport ? (
            <HealthCard data={cardData} />
          ) : (
            <MSMEForm
              formId={FORM_ID}
              formData={formData}
              onChange={handleChange}
              activeDemo={activeDemo}
              onDemo={handleDemo}
              onSubmit={handleAssess}
            />
          )}

          {error && (
            <Callout tone="danger" icon={AlertTriangle} title="Assessment failed">
              {error}
            </Callout>
          )}

          {loading && (
            <div className="ui-card loading-card">
              <span className="spinner" />
              <div>
                <div className="loading-title">Scoring your submission</div>
                <div className="loading-sub">Running 30 features through the monotonic model and computing SHAP attributions…</div>
              </div>
            </div>
          )}
        </div>

        <footer className="ws-footer">
          <p>Monotonic LightGBM · TreeSHAP · MAPIE Conformal Prediction · RBI Digital Lending Guidelines</p>
        </footer>
      </div>
    </div>
  );
}
