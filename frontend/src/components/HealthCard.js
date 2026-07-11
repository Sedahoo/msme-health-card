import React from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell, ErrorBar,
} from 'recharts';
import { CheckCircle2, ShieldAlert, Layers } from 'lucide-react';
import InfoTip from './InfoTip';
import { Card, Badge, Callout, ProgressBar, EmptyState, gradeTone, severityTone, eligibilityTone } from './ui';

const PILLAR_SHORT = {
  P1_CashFlowResilience: 'Cash Flow',
  P2_RevenueQuality: 'Revenue',
  P3_ObligationDiscipline: 'Obligations',
  P4_OperationalVitality: 'Operations',
  P5_LeverageAndLiquidity: 'Liquidity',
  P6_StabilityAndVintage: 'Stability',
};

const TONE_HEX = {
  accent: '#2451EB',
  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
};

const ELIGIBILITY_LABEL = { Eligible: 'Eligible', Review: 'Review', Declined: 'Declined' };

/** Section metadata for the workspace sidebar — kept in sync with the ids rendered below. */
export function getReportSections(data) {
  return [
    { key: 'summary', label: 'Summary' },
    { key: 'pillars', label: 'Pillars' },
    { key: 'explain', label: 'Explainability' },
    { key: 'actions', label: 'Recommendations', badge: data.actions_to_improve.length },
    { key: 'dataquality', label: 'Data quality', badge: data.consistency_flags.length + data.missing_pillars.length },
  ];
}

function gradeToneForScore(score) {
  if (score >= 60) return 'success';
  if (score >= 40) return 'warning';
  return 'danger';
}

export default function HealthCard({ data }) {
  const gTone = gradeTone(data.grade);
  const gradeColor = TONE_HEX[gTone];
  const elig = data.eligibility;
  const eTone = elig ? eligibilityTone(elig.decision) : 'neutral';

  const radarData = data.pillar_scores.map(p => ({
    subject: PILLAR_SHORT[p.pillar] || p.pillar,
    score: p.score,
  }));

  const weightChartData = data.pillar_scores.map(p => ({
    name: PILLAR_SHORT[p.pillar] || p.pillar,
    weight: parseFloat((p.weight * 100).toFixed(1)),
    errorY: p.weight_ci
      ? [
          parseFloat(((p.weight - p.weight_ci.ci_lower) * 100).toFixed(1)),
          parseFloat(((p.weight_ci.ci_upper - p.weight) * 100).toFixed(1)),
        ]
      : [0, 0],
  }));

  return (
    <div className="health-card">

      {/* ── Summary ─────────────────────────────────────────────── */}
      <section id="summary">
        <Card className="card-header">
          <div className="card-title-row">
            <h2>MSME Financial Health Card</h2>
            <Badge tone="neutral">{data.gstin}</Badge>
          </div>
          <div className="card-meta">
            <span className="card-meta-item">Peer cohort: <strong>{data.peer_cohort}</strong></span>
            <span className="card-meta-item">Model: <strong>{data.model_used === 'main' ? 'Full assessment' : 'Thin-file'}</strong></span>
            <span className="card-meta-item">Coverage: <strong>{(data.coverage_index * 100).toFixed(0)}%</strong></span>
          </div>
        </Card>

        {elig && (
          <Callout tone={eTone} icon={eTone === 'success' ? CheckCircle2 : ShieldAlert} title={ELIGIBILITY_LABEL[elig.decision] || elig.decision}>
            {elig.reason}
            <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', color: 'var(--text-tertiary)', fontSize: 11.5 }}>
              Peer percentile {elig.peer_percentile}/100 · Eligible (60th pct): PD ≤ {(elig.eligible_pd_threshold * 100).toFixed(2)}% ·
              Review (80th pct): PD ≤ {(elig.review_pd_threshold * 100).toFixed(2)}%
              <InfoTip text="Eligible = your PD is below the 60th-percentile PD of all firms in your cohort (better than 60% of peers). Review = between 60th and 80th. Declined = above 80th. Thresholds are computed fresh from training data at every retrain." />
            </div>
          </Callout>
        )}

        <Card className="summary-card">
          <div className="summary-grid">
            <div className="score-block">
              <div className="ui-metric-label">Score<InfoTip text="Score = 300 + (peer_percentile / 100) × 600. A score of 750 means you are at the 75th percentile of your cohort — better than 75% of similar firms. The scale mirrors the CIBIL range familiar to Indian bankers." /></div>
              <div className="score-row">
                <span className="score-number" style={{ color: gradeColor }}>{data.score}</span>
                <span className="score-grade-badge" style={{ background: gradeColor }}>Grade {data.grade}</span>
              </div>
              <div className="score-sub">CI {data.score_ci_lower}–{data.score_ci_upper}<InfoTip text="Confidence interval on the score. Derived from ±10 percentile points around your peer percentile. For thin-file route the interval is wider due to the MAPIE conformal prediction interval on PD." /></div>
              <div className="score-sub">Peer percentile <strong>&nbsp;{data.peer_percentile}/100</strong><InfoTip text="Your rank within the same industry + turnover band cohort. 100 = lowest probability of default in the cohort (best). Formula: 100 - percentile_rank(your_PD, cohort_PD_distribution). Computed from training data distribution." /></div>
            </div>

            <div className="pd-block">
              <div className="ui-metric-label">12-month default probability<InfoTip text="Output of the calibrated monotonic LightGBM model. Calibrated using isotonic regression so that if the model outputs 0.12, approximately 12% of firms with similar features historically defaulted. Not a raw score — a true probability." /></div>
              <div className="ui-metric-value ui-metric-value-lg ui-tone-neutral">{(data.pd_12m * 100).toFixed(2)}%</div>
              <div className="score-sub">Interval {(data.pd_lower_bound * 100).toFixed(2)}–{(data.pd_upper_bound * 100).toFixed(2)}%<InfoTip text="For thin-file route: MAPIE conformal prediction interval (90% coverage guarantee — the true PD falls in this range for 9 out of 10 applicants with similar profiles). For main route: ±0.04 base, plus 0.05 added per failed consistency check (max +0.20)." /></div>
            </div>
          </div>

          <div className="score-bar-section">
            <div className="score-bar-head">Score scale (300 = bottom of cohort, 900 = top)<InfoTip text="A score of 750 means you are at the 75th percentile of your cohort. The scale mirrors the CIBIL range familiar to Indian bankers." /></div>
            <ProgressBar value={data.score - 300} max={600} tone={gTone} height={8} />
            <div className="score-bar-labels">
              <span>300</span><span>Poor</span><span>Fair</span><span>Good</span><span>Excellent</span><span>900</span>
            </div>
          </div>
        </Card>

        {data.model_used === 'thin_file' && (
          <Callout tone="warning" icon={ShieldAlert} title="Thin-file assessment">
            Limited data ({(data.coverage_index * 100).toFixed(0)}% pillar coverage) routed this application to the MAPIE conformal
            classifier instead of the full monotonic LightGBM. The conformal interval guarantees 90% coverage. Missing:{' '}
            {data.missing_pillars.map(p => PILLAR_SHORT[p] || p).join(', ')}.
          </Callout>
        )}
      </section>

      {/* ── Pillars ─────────────────────────────────────────────── */}
      <Card as="section" id="pillars" className="report-section">
        <h2 className="report-section-title">Pillars</h2>
        <div className="radar-section">
          <div>
            <div className="panel-title">Pillar radar — peer cohort percentile<InfoTip text="Each spoke = this pillar's SHAP-derived score for your record, expressed as a percentile within your peer cohort. Formula: 50 + (protective_SHAP - risk_SHAP) / total_|SHAP| × 500, clipped to [0,100]. 50 = neutral, 100 = this pillar strongly helped vs peers." /></div>
            <div className="panel-subtitle">Position within <strong>{data.peer_cohort}</strong> peers (100 = best in cohort)</div>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#DEE1E7" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6C7484' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#98A0AF' }} />
                <Radar name="Cohort Percentile" dataKey="score" stroke={TONE_HEX.accent} fill={TONE_HEX.accent} fillOpacity={0.22} />
                <Tooltip formatter={(val) => [`${val}/100`, 'Peer Percentile']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <div className="panel-title">Pillar weights — per-cohort SHAP<InfoTip text="Weight = sum of mean |SHAP value| for all features in this pillar, divided by total |SHAP| across all 30 features. Computed on 500 rows sampled from your specific cohort (industry × turnover band). Recomputed at every retrain. Never set by hand." /></div>
            <div className="panel-subtitle">Error bars = 95% CI from 1,000 bootstrap resamples of the SHAP matrix<InfoTip text="Bootstrap: the full 1,000-row SHAP matrix is computed once. Then 1,000 random re-samples of those rows are drawn (with replacement) and the pillar weight is recomputed each time. The 2.5th and 97.5th percentiles of those 1,000 weights form the CI shown here." /></div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={weightChartData} layout="vertical" margin={{ left: 60, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBEDF1" />
                <XAxis type="number" unit="%" domain={[0, 'auto']} tick={{ fontSize: 10, fill: '#98A0AF' }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#6C7484' }} width={62} />
                <Tooltip formatter={(val) => [`${val}%`, 'Weight']} />
                <Bar dataKey="weight" radius={4}>
                  {weightChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.weight >= 20 ? TONE_HEX.accent : entry.weight >= 12 ? '#5D7FF0' : '#B4C4FA'} />
                  ))}
                  <ErrorBar dataKey="errorY" width={4} strokeWidth={1.5} stroke="#4C5462" direction="x" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="weight-rows">
              {data.pillar_scores.map(p => (
                <div key={p.pillar} className="weight-row">
                  <span className="weight-label">{PILLAR_SHORT[p.pillar] || p.pillar}</span>
                  <span className="weight-pct">{(p.weight * 100).toFixed(1)}%</span>
                  {p.weight_ci && (
                    <span className="weight-ci">[{(p.weight_ci.ci_lower * 100).toFixed(1)}–{(p.weight_ci.ci_upper * 100).toFixed(1)}%]</span>
                  )}
                  <span className="weight-score" style={{ color: TONE_HEX[gradeToneForScore(p.score)] }}>{p.score}pct</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ── Explainability ──────────────────────────────────────── */}
      <Card as="section" id="explain" className="report-section">
        <h2 className="report-section-title">Explainability</h2>
        <div className="sr-section">
          <div>
            <div className="panel-title">Strengths<InfoTip text="Features whose SHAP value is negative — they pushed your predicted default probability DOWN. Sorted by |SHAP| so the most impactful strength appears first. SHAP (Shapley Additive Explanations) is the exact, game-theory-based attribution of each feature's contribution to your specific prediction." /></div>
            <div className="panel-subtitle">Sorted by impact on your predicted default probability</div>
            {data.strengths.length === 0 && <EmptyState icon={Layers} title="No SHAP data" body="The thin-file route uses simpler logic and does not compute per-feature attributions." />}
            <div className="sr-list">
              {data.strengths.map((s, i) => (
                <div key={i} className="sr-item sr-item-good">
                  <div className="sr-label">{s.label}</div>
                  <div className="sr-meta">
                    <span>Your value: {s.feature_value != null ? s.feature_value.toFixed(3) : '—'}</span>
                    <span className="sr-shap sr-shap-good">
                      {s.shap_value.toFixed(4)}
                      <InfoTip text={`SHAP = ${s.shap_value.toFixed(4)} means this feature reduced your default probability by ${Math.abs(s.shap_value * 100).toFixed(2)} percentage points compared to the average applicant.`} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="panel-title">Risk factors<InfoTip text="Features whose SHAP value is positive — they pushed your predicted default probability UP. These are the principal reasons for adverse action under RBI Digital Lending Guidelines. TreeSHAP is used (exact, not approximate) so the same input always gives the same reason." /></div>
            <div className="panel-subtitle">Principal reasons for adverse action, per RBI guidelines</div>
            {data.risks.length === 0 && <EmptyState icon={Layers} title="No SHAP data" body="The thin-file route uses simpler logic and does not compute per-feature attributions." />}
            <div className="sr-list">
              {data.risks.map((r, i) => (
                <div key={i} className="sr-item sr-item-bad">
                  <div className="sr-label">{r.label}</div>
                  <div className="sr-meta">
                    <span>Your value: {r.feature_value != null ? r.feature_value.toFixed(3) : '—'}</span>
                    <span className="sr-shap sr-shap-bad">
                      +{r.shap_value.toFixed(4)}
                      <InfoTip text={`SHAP = +${r.shap_value.toFixed(4)} means this feature increased your default probability by ${(r.shap_value * 100).toFixed(2)} percentage points compared to the average applicant.`} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ── Recommendations ─────────────────────────────────────── */}
      <Card as="section" id="actions" className="report-section">
        <h2 className="report-section-title">Recommendations</h2>
        <div className="panel-title">Actions to improve<InfoTip text="DiCE (Diverse Counterfactual Explanations) searches for the minimum realistic change to your input features that would move you into a better eligibility tier. These are not arbitrary suggestions — DiCE constrains changes to values seen in the training population and respects monotone constraints (e.g. it will never suggest increasing your EMI bounce rate)." /></div>
        {data.actions_to_improve.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="No counterfactuals needed" body="Either this applicant is already in the top eligibility tier, or DiCE could not find a realistic minimum change within the training population's data ranges." />
        ) : (
          <>
            <p className="actions-note">Minimum changes projected to improve your eligibility tier (DiCE counterfactuals).</p>
            <div className="action-cards">
              {data.actions_to_improve.map((action, i) => (
                <div key={i} className="action-card">
                  <div className="action-num">Option {i + 1}</div>
                  {action.changes.map((c, j) => (
                    <div key={j} className="action-change">
                      <span className="action-label">{c.label}</span>
                      <span className="action-from">{c.current_value.toFixed(3)}</span>
                      <span>→</span>
                      <span className="action-to">{c.target_value.toFixed(3)}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* ── Data quality ─────────────────────────────────────────── */}
      <Card as="section" id="dataquality" className="report-section">
        <h2 className="report-section-title">Data quality</h2>
        <div className="dq-block">
          <div className="panel-title">
            Cross-source consistency: {data.consistency_summary}
            <InfoTip text="4 triangulation checks run across independent data sources (GST vs electricity, EPFO vs salary, GSTR-1 vs bank inflows, e-way bills vs turnover). A firm can manipulate one source but not all four simultaneously. Failures widen the PD interval by 0.05 each (max +0.20) but do not directly lower the score." />
          </div>
          {data.manual_review_recommended && (
            <div style={{ marginBottom: 12 }}><Badge tone="warning" icon={ShieldAlert}>Manual review recommended</Badge></div>
          )}
          {data.consistency_flags.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="All consistency checks passed" body="GST turnover, electricity usage, EPFO headcount, salary outflow, GSTR-1 sales, and e-way bill value are mutually consistent." />
          ) : (
            <div className="flag-list">
              {data.consistency_flags.map((f, i) => {
                const tone = severityTone(f.severity);
                return (
                  <div key={i} className={`flag-item flag-item-${tone}`}>
                    <div className="flag-header">
                      <Badge tone={tone} size="sm">{f.severity === 'red' ? 'Critical' : 'Warning'}</Badge>
                      <strong>{f.check_name}</strong>
                    </div>
                    <p className="flag-desc">{f.description}</p>
                    <p className="flag-rec">{f.recommendation}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dq-block">
          <div className="panel-title">Data coverage<InfoTip text="Pillars where fewer than 50% of features were provided. Missing pillars reduce the Coverage Index. If Coverage Index falls below 0.60, the system routes to the thin-file model with wider confidence intervals. Providing data for these pillars may move you to the full model and improve your score." /></div>
          {data.missing_pillars.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Full data provided" body="All 6 pillars had sufficient feature coverage to use the full monotonic model." />
          ) : (
            <div className="missing-list">
              {data.missing_pillars.map(p => (
                <Badge key={p} tone="warning">{PILLAR_SHORT[p] || p}</Badge>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
