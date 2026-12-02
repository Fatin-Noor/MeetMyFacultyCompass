import {
  useEffect,
  useMemo,
  useState,
  ArrowRight,
  Badge,
  Bell,
  BookOpen,
  Button,
  CalendarDays,
  CheckCheck,
  ClipboardList,
  Clock3,
  Empty,
  Info,
  MessageCircle,
  Network,
  Notice,
  PageTitle,
  Panel,
  SearchInput,
  Spinner,
  Trash2,
  api,
  errorMessage
} from '../components/PageDependencies.js';

const CATEGORY_META = {
  meeting: { label: 'Meeting', icon: CalendarDays, tone: 'purple' },
  support: { label: 'Support', icon: MessageCircle, tone: 'blue' },
  resource: { label: 'Resource', icon: BookOpen, tone: 'green' },
  announcement: { label: 'Announcement', icon: Bell, tone: 'violet' },
  assignment: { label: 'Task', icon: ClipboardList, tone: 'blue' },
  deadline: { label: 'Deadline', icon: Clock3, tone: 'amber' },
  connection: { label: 'Connection', icon: Network, tone: 'green' },
  availability: { label: 'Availability', icon: CalendarDays, tone: 'blue' },
  system: { label: 'System', icon: Bell, tone: 'neutral' }
};

export default function NotificationsPage({ navigate, onSync }) {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const load = async () => {
    setError('');
    try {
      const r = await api.get('/notifications');
      setItems(r.data.notifications || []);
      setUnread(r.data.unread || 0);
      window.dispatchEvent(new CustomEvent('mmc-notifications-updated'));
      if (onSync) onSync();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotice('All notifications marked as read.');
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((n) => {
      if (filter === 'unread' && n.readAt) return false;
      if (filter === 'read' && !n.readAt) return false;
      if (!['all', 'unread', 'read'].includes(filter) && n.category !== filter) return false;
      if (!q) return true;
      return `${n.title} ${n.message} ${n.category}`.toLowerCase().includes(q);
    });
  }, [items, filter, query]);

  return (
    <>
      <PageTitle
        eyebrow="NOTIFICATION CENTER"
        title="Notifications & Reminders"
        subtitle="Stay updated on academic tasks, 24-hour deadline reminders, upcoming meetings, support updates, and announcements."
        action={
          <div className="btn-row">
            <Badge tone={unread > 0 ? 'blue' : 'green'}>{unread} unread</Badge>
            <Button size="sm" variant="secondary" onClick={markAllRead} disabled={unread === 0}>
              <CheckCheck size={14} /> Mark all read
            </Button>
          </div>
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <Panel
        title="Notification feed"
        subtitle={`${shown.length} notification(s) displayed`}
        action={
          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notifications…"
          />
        }
      >
        <div className="notification-filters">
          {[
            ['all', 'All'],
            ['unread', 'Unread'],
            ['read', 'Read'],
            ['meeting', 'Meetings'],
            ['support', 'Support'],
            ['resource', 'Resources'],
            ['announcement', 'Announcements'],
            ['assignment', 'Tasks'],
            ['deadline', 'Deadlines'],
            ['connection', 'Connections']
          ].map(([val, label]) => (
            <button
              type="button"
              key={val}
              className={filter === val ? 'active' : ''}
              onClick={() => setFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <Spinner label="Syncing reminders and notifications…" />
        ) : shown.length ? (
          <div className="notification-list">
            {shown.map((n) => {
              const meta = CATEGORY_META[n.category] || CATEGORY_META.system;
              const Icon = meta.icon;
              return (
                <article className={`notification-row ${!n.readAt ? 'unread' : ''}`} key={n._id}>
                  <div className={`notification-icon tone-${meta.tone}`}>
                    <Icon size={17} />
                  </div>
                  <div className="notification-copy">
                    <div className="notif-title-line">
                      <b>{n.title}</b>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      {!n.readAt && <Badge tone="blue">New</Badge>}
                    </div>
                    <p>{n.message}</p>
                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                  <div className="notification-actions">
                    {n.link && navigate && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(n.link)}
                        title="Open related section"
                      >
                        Open <ArrowRight size={13} />
                      </Button>
                    )}
                    {!n.readAt && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => markRead(n._id)}
                        title="Mark as read"
                      >
                        <CheckCheck size={14} /> Read
                      </Button>
                    )}
                    <button
                      type="button"
                      className="icon-btn danger-text"
                      onClick={() => remove(n._id)}
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            title="You're all caught up"
            description="No notifications match the selected filter right now."
            icon={Bell}
          />
        )}
      </Panel>

      <div className="helper-box">
        <Info size={16} />
        <span>
          In-app reminders for tasks due within 24 hours and confirmed upcoming meetings are generated
          automatically when notifications load. External email or push notifications are not configured.
        </span>
      </div>
    </>
  );
}
