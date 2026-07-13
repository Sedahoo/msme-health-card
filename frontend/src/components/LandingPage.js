import React from 'react';
import {
  ArrowRight, Target, Eye, ShieldCheck, Route,
  GitBranch, ScanSearch, Users, Repeat2,
} from 'lucide-react';
import { Card, Eyebrow, Badge, ProgressBar, Callout } from './ui';

const PILLARS = [
  { id: 'P1', name: 'Cash Flow Resilience', desc: 'Volatility, balance floors, and drawdown recovery — derived from 12 months of bank statements via Setu Account Aggregator.' },
  { id: 'P2', name: 'Revenue Quality', desc: 'GST return accuracy, ITC reversals, buyer concentration, and three-bureau credit scores from GSTN + CIBIL / Experian / Equifax.' },
  { id: 'P3', name: 'Obligation Discipline', desc: 'PF regularity, utility delinquency, EMI bounce rate, and days past due — from EPFO, state DISCOM, and bank statement.' },
  { id: 'P4', name: 'Operational Vitality', desc: 'Workforce growth trends, electricity consumption slope, and supplier diversity — from EPFO ECR filings and DISCOM bills.' },
  { id: 'P5', name: 'Leverage & Liquidity', desc: 'Debt-to-income ratio, EMI burden, and working capital cycle — computed from bank statement and credit bureau data.' },
  { id: 'P6', name: 'Stability & Vintage', desc: 'Business age, address and promoter churn, directorship NPA cross-references — from GSTN public registry and MCA via Karza API.' },
];

const TECH = [
  { icon: GitBranch, name: 'Monotonic LightGBM', desc: 'Gradient-boosted trees with monotone constraints — rising repayment stress always raises predicted default probability, enforcing lender logic without post-hoc rules.' },
  { icon: ScanSearch, name: 'TreeSHAP (Exact)', desc: 'Exact Shapley values for every prediction. Not an approximation. Required for RBI adverse-action disclosures under Digital Lending Guidelines 2022.' },
  { icon: Target, name: 'MAPIE Conformal', desc: 'Split conformal classifier with guaranteed 90% coverage — the true default probability falls inside the stated interval for 9 of 10 applicants with similar profiles.' },
  { icon: Route, name: 'DiCE Counterfactuals', desc: 'Finds the minimum realistic change to input features that moves the firm into a better eligibility tier — respects monotone constraints and real data ranges.' },
  { icon: Users, name: 'Peer Cohort Scoring', desc: 'Score = 300 + (peer_percentile / 100) × 600. Ranked within industry × turnover band — not an absolute PD threshold. Mirrors the CIBIL scale familiar to Indian bankers.' },
  { icon: Repeat2, name: 'Bootstrap CI on Weights', desc: 'SHAP matrix computed once on 1,000 rows. 1,000 row-resamples produce 95% CIs on pillar weights — shows model uncertainty honestly on every card.' },
];

const SOURCES = [
  { abbr: 'Setu AA', full: 'Account Aggregator', desc: 'Bank statement: monthly inflows, outflows, balance history, and EMI debits. 12 months of transaction data with RBI-mandated consent.' },
  { abbr: 'GSTN', full: 'GST Network Sandbox', desc: 'GSTR-1 outward sales, GSTR-3B net payable, ITC claims, e-way bills, and annual turnover. Cross-government, publicly verifiable.' },
  { abbr: 'EPFO', full: 'Employee Provident Fund Org.', desc: 'Monthly ECR filings: registered headcount and PF deposit regularity. Publicly downloadable — no MSME cooperation required.' },
  { abbr: 'DISCOM', full: 'State Electricity Board', desc: 'Monthly kWh consumption and billing records. Triangulates declared turnover against actual energy usage to catch inflated GST figures.' },
  { abbr: 'Karza', full: 'Bureau + MCA Aggregator', desc: 'Director history, address changes, NPA cross-references, and normalized CIBIL / Experian / Equifax scores via a single API call.' },
];

const STEPS = [
  { n: '01', title: 'Data pull', body: 'With GSTIN and one-time consent, the system pulls 12 months of bank transactions (Setu AA), GST returns (GSTN), EPFO filings, electricity bills (DISCOM), and bureau scores — all API-first, zero document upload.' },
  { n: '02', title: 'Feature computation', body: 'Raw records are transformed into 30 derived metrics across 6 pillars. Every calculation is shown in the info tooltip on the assessment form — nothing is pre-filled or manually set.' },
  { n: '03', title: 'Consistency audit', body: 'Four cross-source fraud checks: GST turnover vs electricity consumption, EPFO headcount vs salary outflow, GSTR-1 sales vs bank inflows, e-way bill value vs turnover. Failures widen the confidence interval.' },
  { n: '04', title: 'ML scoring', body: 'Monotonic LightGBM outputs a calibrated 12-month default probability wrapped in a MAPIE conformal interval. PD is ranked within the peer cohort to produce the 300–900 score and Eligible / Review / Declined decision.' },
  { n: '05', title: 'Health card', body: 'TreeSHAP attributes the score to each feature. Pillar weights with 95% bootstrap CIs are visualised. DiCE counterfactuals suggest minimum actions to improve eligibility. The full card can be printed or shared.' },
];

const ABOUT_CARDS = [
  { icon: Target, title: 'Peer-relative score', body: 'Score (300–900) reflects your rank within your industry × turnover band cohort — not an arbitrary absolute threshold.' },
  { icon: Eye, title: 'Explainable by design', body: 'Every approval and decline comes with exact SHAP attributions — compliant with RBI Digital Lending Guidelines 2022.' },
  { icon: ShieldCheck, title: 'Uncertainty-aware', body: 'MAPIE conformal intervals guarantee 90% coverage. The model tells you what it doesn’t know, not just what it thinks.' },
  { icon: Route, title: 'Actionable guidance', body: 'DiCE counterfactuals show the minimum change a business must make to move into a better eligibility tier.' },
];

const PREVIEW_PILLARS = [
  { name: 'Cash Flow', score: 81 },
  { name: 'Revenue', score: 74 },
  { name: 'Obligations', score: 88 },
];

export default function LandingPage({ onGetStarted }) {
  return (
    <div className="landing">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <Eyebrow>IDBI Innovate 2026 · Prototype</Eyebrow>
            <h1 className="hero-title">
              Credit, made <span className="serif-accent">visible</span>,<br />
              for every MSME
            </h1>
            <p className="hero-lede">
              AI-driven credit assessment for New-to-Credit enterprises. No branch visit, no paperwork —
              a peer-benchmarked decision, with a reason for every score, in under a second.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                Start assessment <ArrowRight size={16} strokeWidth={2.25} />
              </button>
              <button
                className="btn btn-ghost btn-lg"
                onClick={() => document.getElementById('methodology').scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >View methodology</button>
            </div>
            <dl className="hero-stats">
              {[['30', 'Features'], ['6', 'Pillars'], ['5', 'Data sources'], ['<1s', 'Decision']].map(([n, l]) => (
                <div key={l}>
                  <dt>{n}</dt>
                  <dd>{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero-visual">
            <Card className="preview-card">
              <div className="preview-card-head">
                <span className="preview-card-head-label">Financial Health Card</span>
                <span className="preview-card-head-gstin">24AABCU9603R1ZP</span>
              </div>
              <div className="preview-score-row">
                <span className="preview-score">742</span>
                <div className="preview-score-meta">
                  <div className="grade">Grade A</div>
                  <Badge tone="success">Eligible</Badge>
                </div>
              </div>
              <div className="preview-bar-wrap">
                <ProgressBar value={742 - 300} max={600} tone="success" height={6} />
              </div>
              <div className="preview-pillars">
                {PREVIEW_PILLARS.map((p) => (
                  <div className="preview-pillar-row" key={p.name}>
                    <span className="preview-pillar-name">{p.name}</span>
                    <ProgressBar value={p.score} max={100} tone="accent" height={5} />
                    <span className="preview-pillar-score">{p.score}</span>
                  </div>
                ))}
              </div>
            </Card>
            <div className="preview-badge-corner">
              <Badge tone="neutral" size="sm">Illustrative output</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* ── About ────────────────────────────────────────────── */}
      <section className="land-section">
        <div className="land-inner">
          <div className="land-grid">
            <div className="land-label">About</div>
            <div>
              <h2 className="land-h2">
                A credit file for businesses that <span className="serif-accent">don’t have one</span>
              </h2>
              <p className="land-body">
                India has over 63 million MSMEs. Most are "New-to-Credit" — no CIBIL history, no audited
                balance sheets, no collateral records. Traditional scorecards reject them automatically,
                even when the underlying business is healthy.
              </p>
              <p className="land-body">
                The MSME Financial Health Card replaces the balance-sheet question with a multi-source
                signal framework. It pulls data that already exists — GST returns, bank statements,
                provident fund filings, electricity bills — and assembles a peer-relative credit score
                in under a second, with a plain-language reason for every decision.
              </p>
              <div className="about-grid">
                {ABOUT_CARDS.map((c) => (
                  <div key={c.title} className="feature-card">
                    <div className="feature-icon"><c.icon size={18} strokeWidth={1.75} /></div>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="land-section" id="methodology">
        <div className="land-inner">
          <div className="land-grid">
            <div className="land-label">Process</div>
            <div>
              <h2 className="land-h2">
                From GSTIN to decision in <span className="serif-accent">five steps</span>
              </h2>
              <div className="steps-list">
                {STEPS.map((s) => (
                  <div key={s.n} className="step-item">
                    <div className="step-num">{s.n}</div>
                    <h3 className="step-title">{s.title}</h3>
                    <p className="step-desc">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Six pillars ──────────────────────────────────────── */}
      <section className="land-section">
        <div className="land-inner">
          <div className="land-grid">
            <div className="land-label">Framework</div>
            <div>
              <h2 className="land-h2">Six assessment pillars</h2>
              <p className="land-body">
                Pillar weights are not set manually — they are the aggregated absolute SHAP contributions
                from the trained model, recomputed at every retrain, with 95% bootstrap confidence intervals.
              </p>
              <div className="pillars-grid">
                {PILLARS.map((p) => (
                  <div key={p.id} className="pillar-card">
                    <div className="pillar-id-badge">{p.id}</div>
                    <h3 className="pillar-card-name">{p.name}</h3>
                    <p className="pillar-card-desc">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Technology (dark band) ───────────────────────────── */}
      <section className="land-section land-dark">
        <div className="land-inner">
          <div className="land-grid">
            <div className="land-label">Technology</div>
            <div>
              <h2 className="land-h2">Under the hood</h2>
              <div className="tech-grid">
                {TECH.map((t) => (
                  <div key={t.name} className="tech-card">
                    <div className="tech-icon"><t.icon size={18} strokeWidth={1.75} /></div>
                    <h3 className="tech-name">{t.name}</h3>
                    <p className="tech-desc">{t.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Data sources ─────────────────────────────────────── */}
      <section className="land-section">
        <div className="land-inner">
          <div className="land-grid">
            <div className="land-label">Data sources</div>
            <div>
              <h2 className="land-h2">Where the data comes from</h2>
              <div className="sources-list">
                {SOURCES.map((s) => (
                  <div key={s.abbr} className="source-row">
                    <div className="source-abbr">{s.abbr}</div>
                    <div>
                      <div className="source-full">{s.full}</div>
                      <div className="source-desc">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 32 }}>
                <Callout tone="warning" title="Training data">
                  This prototype uses the Home Credit Default Risk dataset (307,511 records) as a proxy. The 30 features
                  map to real APIs; 14 of the 30 feature values in the training set are synthetic. AUC = 0.9999 on this
                  dataset is inflated — real MSME performance will differ once IDBI's historical loan book is connected.
                </Callout>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA (dark band) ──────────────────────────────────── */}
      <section className="land-cta">
        <div className="land-inner">
          <h2 className="cta-headline">
            Ready to <span className="serif-accent">assess</span> your business?
          </h2>
          <p className="cta-sub">Enter your GSTIN and the system derives everything else from public APIs.</p>
          <button className="btn btn-inverse btn-lg" onClick={onGetStarted}>
            Open assessment form <ArrowRight size={16} strokeWidth={2.25} />
          </button>
        </div>
      </section>
    </div>
  );
}
