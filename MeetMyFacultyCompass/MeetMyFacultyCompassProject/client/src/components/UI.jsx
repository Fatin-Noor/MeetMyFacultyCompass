import { ClipboardList, Search, X } from 'lucide-react';

const cx = (...v) => v.filter(Boolean).join(' ');

const initials = (name = '') =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'U';

const dateLabel = (value) =>
  value
    ? new Date(value).toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short'
      })
    : 'Not set';

const dateOnly = (value) =>
  value ? new Date(value).toLocaleDateString() : 'No deadline';

const errorMessage = (error) => error?.message || 'Something went wrong.';

function Button({
  children,
  variant = 'primary',
  size = '',
  disabled,
  onClick,
  type = 'button',
  className = '',
  title
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={cx('btn', `btn-${variant}`, size && `btn-${size}`, className)}
    >
      {children}
    </button>
  );
}

function Field({ label, children, hint, className = '' }) {
  return (
    <label className={cx('field', className)}>
      {label && <span className="field-label">{label}</span>}
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}

function Input({ className = '', ...props }) {
  return <input className={cx('input', className)} {...props} />;
}

function Select({ className = '', ...props }) {
  return <select className={cx('input', className)} {...props} />;
}

function Textarea({ className = '', ...props }) {
  return <textarea className={cx('input textarea', className)} {...props} />;
}

function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <div className={cx('search-input-wrap', className)}>
      <Search size={15} className="search-input-icon" />
      <input
        className="input search-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={() => onChange({ target: { value: '' } })}
          aria-label="Clear search"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}

function PageTitle({ eyebrow, title, subtitle, action, badge }) {
  return (
    <div className="page-title">
      <div className="page-title-main">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <div className="page-title-row">
          <h1>{title}</h1>
          {badge}
        </div>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="page-title-action">{action}</div>}
    </div>
  );
}

function TabBar({ tabs = [], active, onChange, className = '' }) {
  return (
    <div className={cx('tab-bar', className)} role="tablist">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cx('tab-btn', isActive && 'active')}
          >
            {Icon && <Icon size={15} />}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && tab.badge !== 0 && (
              <span className="tab-badge">{tab.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={cx('panel', className)}>
      {(title || subtitle || action) && (
        <div className="panel-heading">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function Notice({ children, tone = 'info', onClose, className = '' }) {
  if (!children) return null;
  return (
    <div className={cx('notice', `notice-${tone}`, className)} role="status">
      <span className="notice-text">{children}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="notice-close"
          aria-label="Close notice"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

function Status({ children }) {
  const raw = String(children || 'Pending');
  const status = raw.toLowerCase().replaceAll(' ', '-').replaceAll('_', '-');

  const tone = [
    'resolved',
    'completed',
    'confirmed',
    'accepted',
    'approved',
    'active',
    'matched'
  ].includes(status)
    ? 'green'
    : [
        'declined',
        'cancelled',
        'rejected',
        'reopened',
        'overdue',
        'inactive',
        'urgent',
        'revision-requested'
      ].includes(status)
      ? 'red'
      : [
          'in-progress',
          'under-review',
          'submitted',
          'high',
          'recommended'
        ].includes(status)
        ? 'blue'
        : 'amber';

  return <span className={`status status-${tone}`}>{raw.replaceAll('_', ' ')}</span>;
}

function Badge({ children, tone = 'neutral', className = '' }) {
  return <span className={cx('ui-badge', `ui-badge-${tone}`, className)}>{children}</span>;
}

function StatCard({ label, value, caption, icon: Icon, color = 'blue', onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cx('stat-card', onClick && 'stat-card-clickable')}
    >
      <div className={cx('stat-icon', `stat-${color}`)}>{Icon && <Icon size={19} />}</div>
      <div className="stat-body">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value ?? '—'}</div>
        {caption && <div className="stat-caption">{caption}</div>}
      </div>
    </Tag>
  );
}

function Avatar({ name = '', src = '', size = 'md', className = '' }) {
  return (
    <div className={cx('avatar', `avatar-${size}`, className)}>
      {src ? (
        <img src={src} alt={name || 'Avatar'} className="avatar-img" />
      ) : (
        <span>{initials(name)}</span>
      )}
    </div>
  );
}

function ProgressBar({ value = 0, tone = 'default', className = '' }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={cx('progress-track', className)} aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <span className={cx('progress-fill', `progress-${tone}`)} style={{ width: `${safe}%` }} />
    </div>
  );
}

function Modal({ open, onClose, title, subtitle, eyebrow, children, maxWidth = 560 }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card"
        style={{ width: `min(100%, ${maxWidth}px)` }}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}

function Empty({ title, description, icon: Icon = ClipboardList, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon size={22} />
      </div>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

function Spinner({ label = 'Loading your workspace…' }) {
  return (
    <div className="spinner-wrap">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  );
}

export {
  cx,
  initials,
  dateLabel,
  dateOnly,
  errorMessage,
  Button,
  Field,
  Input,
  Select,
  Textarea,
  SearchInput,
  PageTitle,
  TabBar,
  Panel,
  Notice,
  Status,
  Badge,
  StatCard,
  Avatar,
  ProgressBar,
  Modal,
  Empty,
  Spinner
};
