import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react';

export function SetupPage({
  eyebrow,
  title,
  description,
  accent = 'lime',
  icon,
  children,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  accent?: 'lime' | 'coral' | 'violet' | 'sky' | 'yellow' | 'pink';
  icon: ReactNode;
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <main className="setup-page">
      <div className="setup-wrap">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} strokeWidth={2.6} /> All modes
        </Link>
        <div className="setup-head">
          <span className={`setup-head-icon tone-${accent}`}>{icon}</span>
          <div>
            <span className="section-kicker">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
        </div>
        <div className="setup-grid">
          <div className="setup-main">{children}</div>
          <aside className="setup-aside">{aside}</aside>
        </div>
      </div>
    </main>
  );
}

export function SetupPanel({
  num,
  title,
  hint,
  children,
  action,
}: {
  num: number;
  title: string;
  hint?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <span className="panel-num">{num}</span>
        <div className="panel-head-copy">
          <h2>{title}</h2>
          {hint ? <p>{hint}</p> : null}
        </div>
        {action ? <div className="panel-head-action">{action}</div> : null}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

export interface SummaryRow {
  label: string;
  value: ReactNode;
}

export function StartCard({
  title,
  rows,
  ctaLabel,
  onStart,
  disabled = false,
  disabledReason,
  note,
  tone = 'dark',
  children,
}: {
  title: string;
  rows: SummaryRow[];
  ctaLabel: string;
  onStart: () => void;
  disabled?: boolean;
  disabledReason?: string;
  note?: ReactNode;
  tone?: 'dark' | 'light';
  children?: ReactNode;
}) {
  return (
    <div className={`start-card start-card-${tone}`}>
      <span className="start-card-kicker">Game plan</span>
      <h2>{title}</h2>
      <dl className="start-rows">
        {rows.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
      {children}
      <button type="button" className="btn btn-lime btn-lg btn-block start-btn" onClick={onStart} disabled={disabled}>
        {ctaLabel} <ArrowRight size={19} strokeWidth={2.8} />
      </button>
      {disabled && disabledReason ? <p className="start-warning">{disabledReason}</p> : null}
      <div className="start-note">
        <Check size={15} strokeWidth={3} />
        <span>{note ?? 'You can review and fix any mis-taps after the turn.'}</span>
      </div>
    </div>
  );
}

export function InlineNote({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'warn' | 'good' }) {
  return (
    <p className={`inline-note inline-note-${tone}`}>
      <Info size={15} /> <span>{children}</span>
    </p>
  );
}
