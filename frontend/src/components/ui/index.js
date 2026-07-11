import React, { useState, useId } from 'react';
import { ChevronDown } from 'lucide-react';

/* ── Tone helpers ──────────────────────────────────────────────────────
   Every place that maps a domain value (grade, severity, decision) to a
   color goes through one of these, so the 4-color system stays the only
   source of meaning in the UI. */

export function gradeTone(grade) {
  if (['A+', 'A', 'B+'].includes(grade)) return 'success';
  if (['B', 'C+'].includes(grade)) return 'warning';
  return 'danger';
}

export function severityTone(severity) {
  return severity === 'red' ? 'danger' : 'warning';
}

export function eligibilityTone(decision) {
  if (decision === 'Eligible') return 'success';
  if (decision === 'Review') return 'warning';
  return 'danger';
}

/* ── Primitives ────────────────────────────────────────────────────── */

export function Badge({ tone = 'neutral', size = 'md', icon: Icon, mono = true, className = '', children }) {
  return (
    <span className={`ui-badge ui-badge-${tone} ui-badge-${size} ${mono ? 'ui-font-mono' : ''} ${className}`}>
      {Icon && <Icon size={size === 'sm' ? 11 : 12} strokeWidth={2.5} />}
      {children}
    </span>
  );
}

export function Card({ children, className = '', as: As = 'div', ...props }) {
  return (
    <As className={`ui-card ${className}`} {...props}>
      {children}
    </As>
  );
}

export function Eyebrow({ children, tone = 'default' }) {
  return <div className={`ui-eyebrow ${tone === 'inverse' ? 'ui-eyebrow-inverse' : ''}`}>{children}</div>;
}

export function Divider({ className = '' }) {
  return <div className={`ui-divider ${className}`} />;
}

export function ProgressBar({ value, max = 100, tone = 'accent', height = 8 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="ui-progress" style={{ height }}>
      <div className={`ui-progress-fill ui-tone-bg-${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatusDot({ tone = 'neutral' }) {
  return <span className={`ui-status-dot ui-tone-bg-${tone}`} />;
}

export function Tabs({ items, active, onChange }) {
  return (
    <div className="ui-tabs" role="tablist">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={active === item.key}
          className={`ui-tab ${active === item.key ? 'ui-tab-active' : ''}`}
          onClick={() => onChange(item.key)}
        >
          {item.label}
          {item.badge != null && <span className="ui-tab-badge">{item.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function AccordionSection({ title, subtitle, meta, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={`ui-accordion ${open ? 'ui-accordion-open' : ''}`}>
      <button
        type="button"
        className="ui-accordion-header"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="ui-accordion-heading">
          <span className="ui-accordion-title">{title}</span>
          {subtitle && <span className="ui-accordion-subtitle">{subtitle}</span>}
        </span>
        <span className="ui-accordion-right">
          {meta}
          <ChevronDown size={16} strokeWidth={2} className="ui-accordion-chevron" />
        </span>
      </button>
      <div className="ui-accordion-body" id={id}>
        <div className="ui-accordion-body-inner">{children}</div>
      </div>
    </div>
  );
}

export function Callout({ tone = 'neutral', icon: Icon, title, children }) {
  return (
    <div className={`ui-callout ui-callout-${tone}`}>
      {Icon && <Icon size={16} strokeWidth={2} className="ui-callout-icon" />}
      <div className="ui-callout-content">
        {title && <div className="ui-callout-title">{title}</div>}
        {children && <div className="ui-callout-body">{children}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="ui-empty-state">
      {Icon && <Icon size={20} strokeWidth={1.5} />}
      <p className="ui-empty-title">{title}</p>
      {body && <p className="ui-empty-body">{body}</p>}
    </div>
  );
}

export function MetricTile({ label, value, sublabel, tone = 'neutral', size = 'md', info }) {
  return (
    <div className="ui-metric-tile">
      <div className="ui-metric-label">
        {label}
        {info}
      </div>
      <div className={`ui-metric-value ui-metric-value-${size} ui-tone-${tone}`}>{value}</div>
      {sublabel && <div className="ui-metric-sublabel">{sublabel}</div>}
    </div>
  );
}
