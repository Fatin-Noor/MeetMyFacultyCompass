import {
  useEffect,
  useState,
  Activity,
  AlertTriangle,
  ArrowRight,
  Avatar,
  Badge,
  Bell,
  BookOpen,
  Button,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Compass,
  Empty,
  ExternalLink,
  FileText,
  GraduationCap,
  LifeBuoy,
  MessagesSquare,
  Notice,
  PageTitle,
  Panel,
  Plus,
  ProgressBar,
  ShieldCheck,
  Sparkles,
  Spinner,
  StatCard,
  Status,
  Users,
  api,
  dateLabel,
  dateOnly,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

export default function DashboardPage({ navigate }) {
  const { user } = useAuth();
  const [dash, setDash] = useState(null);
  const [tasksData, setTasksData] = useState({ tasks: [], summary: {}, alerts: {} });
  const [notifData, setNotifData] = useState({ notifications: [], unread: 0 });
  const [extra, setExtra] = useState({
    faculty: [],
    resources: [],
    supportRequests: [],
    connections: [],
    users: [],
    forumPosts: [],
    routines: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      setError('');
      try {
        const basePromises = [
          api.get('/dashboard'),
          api.get('/academic-tasks').catch(() => ({ data: { tasks: [], summary: {}, alerts: {} } })),
          api.get('/notifications').catch(() => ({ data: { notifications: [], unread: 0 } }))
        ];

        const rolePromises =
          user.role === 'student'
            ? [
                api.get('/faculty').catch(() => ({ data: { faculty: [] } })),
                api.get('/resources').catch(() => ({ data: { resources: [] } })),
                api.get('/support/requests/my').catch(() => ({ data: { requests: [] } }))
              ]
            : user.role === 'faculty'
              ? [
                  api.get('/support/requests/faculty').catch(() => ({ data: { requests: [] } })),
                  api.get('/network/requests/faculty').catch(() => ({ data: { requests: [] } })),
                  api.get('/resources').catch(() => ({ data: { resources: [] } }))
                ]
              : [
                  api.get('/users').catch(() => ({ data: { users: [] } })),
                  api.get('/support/requests/faculty').catch(() => ({ data: { requests: [] } })),
                  api.get('/forum/posts').catch(() => ({ data: { posts: [] } })),
                  api.get('/routines').catch(() => ({ data: { routines: [] } }))
                ];

        const [dashRes, taskRes, notifRes, ...rest] = await Promise.all([...basePromises, ...rolePromises]);
        if (!active) return;

        setDash(dashRes.data);
        setTasksData(taskRes.data || { tasks: [], summary: {}, alerts: {} });
        setNotifData(notifRes.data || { notifications: [], unread: 0 });

        if (user.role === 'student') {
          setExtra({
            faculty: rest[0]?.data?.faculty || [],
            resources: rest[1]?.data?.resources || [],
            supportRequests: rest[2]?.data?.requests || [],
            connections: [],
            users: [],
            forumPosts: [],
            routines: []
          });
        } else if (user.role === 'faculty') {
          setExtra({
            faculty: [],
            resources: rest[2]?.data?.resources || [],
            supportRequests: rest[0]?.data?.requests || [],
            connections: rest[1]?.data?.requests || [],
            users: [],
            forumPosts: [],
            routines: []
          });
        } else {
          setExtra({
            faculty: [],
            resources: [],
            supportRequests: rest[1]?.data?.requests || [],
            connections: [],
            users: rest[0]?.data?.users || [],
            forumPosts: rest[2]?.data?.posts || [],
            routines: rest[3]?.data?.routines || []
          });
        }
      } catch (err) {
        if (active) setError(errorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, [user.role, user.id]);

  if (loading) return <Spinner label="Loading dashboard overview…" />;
  if (error) return <Notice tone="error">{error}</Notice>;

  const { stats = {}, recentCases = [], upcomingMeetings = [] } = dash || {};
  const tasks = tasksData.tasks || [];
  const summary = tasksData.summary || {};
  const alerts = tasksData.alerts || {};
  const notifications = notifData.notifications || [];
  const firstName = user.name?.split(' ')[0] || 'there';

  // ---------------- STUDENT DASHBOARD ----------------
  if (user.role === 'student') {
    const pendingTasks = tasks.filter((t) => t.progress < 100);
    const avgProgress = summary.averageProgress ?? 0;
    const recommendedFaculty = extra.faculty.slice(0, 4);
    const recentResources = extra.resources.slice(0, 4);
    const pendingSupport = extra.supportRequests.filter((r) => !['resolved', 'closed', 'rejected'].includes(r.status));

    return (
      <>
        <PageTitle
          eyebrow="STUDENT OVERVIEW"
          title={`Welcome back, ${firstName}`}
          subtitle="Track your academic tasks, upcoming faculty meetings, learning materials, and support updates."
          action={
            <div className="btn-row">
              <Button variant="secondary" onClick={() => navigate({ page: 'discovery', tab: 'smart' })}>
                <Sparkles size={15} /> Smart Faculty Search
              </Button>
              <Button onClick={() => navigate({ page: 'support', tab: 'requests' })}>
                <Plus size={15} /> Request Support
              </Button>
            </div>
          }
        />

        <div className="stats-grid cols-4">
          <StatCard
            label="Active support"
            value={pendingSupport.length + (stats.openCases || 0)}
            caption={`${stats.concerns || 0} concerns · ${extra.supportRequests.length} requests`}
            icon={LifeBuoy}
            color="blue"
            onClick={() => navigate('support')}
          />
          <StatCard
            label="Upcoming meetings"
            value={upcomingMeetings.length}
            caption="Confirmed & requested"
            icon={CalendarDays}
            color="purple"
            onClick={() => navigate({ page: 'support', tab: 'meetings' })}
          />
          <StatCard
            label="Pending tasks"
            value={pendingTasks.length}
            caption={`${avgProgress}% average progress`}
            icon={ClipboardList}
            color="orange"
            onClick={() => navigate('progress')}
          />
          <StatCard
            label="Unread notifications"
            value={notifData.unread || 0}
            caption="Reminders & updates"
            icon={Bell}
            color="green"
            onClick={() => navigate('notifications')}
          />
        </div>

        <div className="content-grid">
          <Panel
            title="Academic progress"
            subtitle="Task completion across your assigned milestones"
            action={
              <button type="button" className="text-link" onClick={() => navigate('progress')}>
                Open tracker <ArrowRight size={14} />
              </button>
            }
          >
            <div className="progress-overview-box">
              <div className="progress-ring-stat">
                <div className="progress-number">
                  {avgProgress}
                  <small>%</small>
                </div>
                <div>
                  <b>{summary.completed || 0} of {summary.totalTasks ?? tasks.length} tasks completed</b>
                  <p className="muted-note">
                    {summary.overdue ? `${summary.overdue} overdue task(s) need attention` : 'You are on track with current deadlines'}
                  </p>
                </div>
              </div>
              <ProgressBar value={avgProgress} tone={summary.overdue ? 'amber' : 'green'} />
            </div>

            <div className="list-stack mt-md">
              {pendingTasks.slice(0, 4).map((t) => (
                <div className="case-row" key={t._id}>
                  <div className="row-icon">
                    <Activity size={16} />
                  </div>
                  <div className="row-main">
                    <strong>{t.title}</strong>
                    <small>
                      {t.course} · Due {t.deadline || 'No deadline'} · {t.progress}% complete
                    </small>
                  </div>
                  <Status>{t.status}</Status>
                </div>
              ))}
              {!pendingTasks.length && (
                <Empty
                  title="No pending assignments"
                  description="All assigned academic tasks are complete or none have been assigned yet."
                  icon={CheckCircle2}
                />
              )}
            </div>
          </Panel>

          <Panel
            title="Upcoming meetings"
            subtitle="Your scheduled faculty consultations"
            action={
              <button
                type="button"
                className="text-link"
                onClick={() => navigate({ page: 'support', tab: 'meetings' })}
              >
                Manage meetings <ArrowRight size={14} />
              </button>
            }
          >
            {upcomingMeetings.length ? (
              <div className="list-stack">
                {upcomingMeetings.slice(0, 5).map((m) => (
                  <div className="meeting-row" key={m._id}>
                    <div className="date-tile">
                      <b>{new Date(m.startsAt).getDate()}</b>
                      <small>{new Date(m.startsAt).toLocaleString([], { month: 'short' })}</small>
                    </div>
                    <div className="row-main">
                      <strong>{m.supportCase?.course || 'Faculty Consultation'}</strong>
                      <small>
                        {dateLabel(m.startsAt)} · {m.faculty?.name || 'Faculty'} ({m.meetingType})
                      </small>
                    </div>
                    <Status>{m.status}</Status>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                title="No upcoming meetings"
                description="Request a consultation slot from Academic Support when you need guidance."
                icon={CalendarDays}
              />
            )}
          </Panel>
        </div>

        <div className="content-grid">
          <Panel
            title="Faculty directory highlights"
            subtitle="Connect with faculty members or launch AI-assisted search"
            action={
              <button type="button" className="text-link" onClick={() => navigate('discovery')}>
                Explore all <ArrowRight size={14} />
              </button>
            }
          >
            {recommendedFaculty.length ? (
              <div className="mini-card-grid">
                {recommendedFaculty.map((f) => (
                  <div key={f.id || f._id} className="mini-profile-card">
                    <Avatar name={f.name} src={f.profilePicture} size="md" />
                    <div className="mini-profile-info">
                      <b>{f.name}</b>
                      <small>{f.designation || 'Faculty'} · {f.department}</small>
                      <div className="tag-row">
                        {(f.expertise || []).slice(0, 2).map((t) => (
                          <span key={t} className="mini-tag">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No faculty profiles loaded" description="Visit Faculty & Courses to browse the directory." icon={GraduationCap} />
            )}
          </Panel>

          <Panel
            title="Recently added resources"
            subtitle="Latest materials from the Faculty Resource Hub"
            action={
              <button type="button" className="text-link" onClick={() => navigate('learning')}>
                Open Learning Hub <ArrowRight size={14} />
              </button>
            }
          >
            {recentResources.length ? (
              <div className="list-stack">
                {recentResources.map((r) => (
                  <div className="case-row" key={r._id}>
                    <div className="row-icon">
                      <BookOpen size={16} />
                    </div>
                    <div className="row-main">
                      <strong>{r.title}</strong>
                      <small>
                        {r.courseName || 'General'} · {r.resourceType || 'Resource'} · {r.faculty?.name || 'Faculty'}
                      </small>
                    </div>
                    {r.resourceUrl && (
                      <a className="text-link" href={r.resourceUrl} target="_blank" rel="noreferrer">
                        Open <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No resources yet" description="Faculty learning materials will appear here." icon={BookOpen} />
            )}
          </Panel>
        </div>

        <div className="content-grid">
          <Panel
            title="Recent notifications"
            subtitle="Latest alerts and reminders"
            action={
              <button type="button" className="text-link" onClick={() => navigate('notifications')}>
                View all <ArrowRight size={14} />
              </button>
            }
          >
            {notifications.length ? (
              <div className="list-stack">
                {notifications.slice(0, 4).map((n) => (
                  <div className="case-row" key={n._id}>
                    <div className="row-icon">
                      <Bell size={16} />
                    </div>
                    <div className="row-main">
                      <strong>{n.title}</strong>
                      <small>{n.message}</small>
                    </div>
                    {!n.readAt && <Badge tone="blue">Unread</Badge>}
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="All caught up" description="No recent notifications." icon={Bell} />
            )}
          </Panel>

          <Panel
            title="Recent academic activity"
            subtitle="Support cases and private guidance updates"
            action={
              <button type="button" className="text-link" onClick={() => navigate('support')}>
                View support <ArrowRight size={14} />
              </button>
            }
          >
            {recentCases.length || extra.supportRequests.length ? (
              <div className="list-stack">
                {extra.supportRequests.slice(0, 3).map((req) => (
                  <div className="case-row" key={req._id}>
                    <div className="row-icon">
                      <LifeBuoy size={16} />
                    </div>
                    <div className="row-main">
                      <strong>{req.courseName} · {req.category}</strong>
                      <small>Faculty: {req.faculty?.name || 'Assigned'} · {dateOnly(req.createdAt)}</small>
                    </div>
                    <Status>{req.status}</Status>
                  </div>
                ))}
                {recentCases.slice(0, 3).map((c) => (
                  <div className="case-row" key={c._id}>
                    <div className="row-icon">
                      <FileText size={16} />
                    </div>
                    <div className="row-main">
                      <strong>{c.course || 'Support Case'} ({c.caseCode})</strong>
                      <small>Faculty: {c.faculty?.name || 'Assigned'}</small>
                    </div>
                    <Status>{c.status}</Status>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No recent activity" description="Submit a support request or academic concern to get started." icon={FileText} />
            )}
          </Panel>
        </div>
      </>
    );
  }

  // ---------------- FACULTY DASHBOARD ----------------
  if (user.role === 'faculty') {
    const pendingRequests = extra.supportRequests.filter((r) => ['pending', 'under_review', 'more_information_needed'].includes(r.status));
    const pendingConnections = extra.connections.filter((c) => String(c.status).toLowerCase() === 'pending');

    return (
      <>
        <PageTitle
          eyebrow="FACULTY WORKSPACE"
          title={`Welcome, ${user.name}`}
          subtitle="Monitor student support requests, upcoming consultations, assigned tasks, and academic progress."
          action={
            <div className="btn-row">
              <Button variant="secondary" onClick={() => navigate('learning')}>
                <BookOpen size={15} /> Publish Resource
              </Button>
              <Button onClick={() => navigate('progress')}>
                <Plus size={15} /> Assign Task
              </Button>
            </div>
          }
        />

        <div className="stats-grid cols-4">
          <StatCard
            label="Support requests"
            value={extra.supportRequests.length}
            caption={`${pendingRequests.length} awaiting response`}
            icon={LifeBuoy}
            color="blue"
            onClick={() => navigate('support')}
          />
          <StatCard
            label="Upcoming meetings"
            value={upcomingMeetings.length}
            caption="Consultation schedule"
            icon={CalendarDays}
            color="purple"
            onClick={() => navigate({ page: 'support', tab: 'meetings' })}
          />
          <StatCard
            label="Assigned tasks"
            value={summary.totalTasks ?? tasks.length}
            caption={`${summary.averageProgress ?? 0}% avg completion`}
            icon={ClipboardList}
            color="green"
            onClick={() => navigate('progress')}
          />
          <StatCard
            label="Unread notifications"
            value={notifData.unread || 0}
            caption={`${pendingConnections.length} pending connections`}
            icon={Bell}
            color="orange"
            onClick={() => navigate('notifications')}
          />
        </div>

        <div className="content-grid">
          <Panel
            title="Student support requests"
            subtitle="Recent private guidance requests assigned to you"
            action={
              <button type="button" className="text-link" onClick={() => navigate('support')}>
                Review all <ArrowRight size={14} />
              </button>
            }
          >
            {extra.supportRequests.length ? (
              <div className="list-stack">
                {extra.supportRequests.slice(0, 5).map((r) => (
                  <div className="case-row" key={r._id}>
                    <div className="row-icon">
                      <LifeBuoy size={16} />
                    </div>
                    <div className="row-main">
                      <strong>{r.courseName} · {r.student?.name || 'Student'}</strong>
                      <small>{r.category} · Urgency: {r.urgency} · {dateOnly(r.createdAt)}</small>
                    </div>
                    <Status>{r.status}</Status>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No support requests" description="Student private support requests will appear here." icon={LifeBuoy} />
            )}
          </Panel>

          <Panel
            title="Upcoming meetings"
            subtitle="Requested and confirmed consultation sessions"
            action={
              <button
                type="button"
                className="text-link"
                onClick={() => navigate({ page: 'support', tab: 'meetings' })}
              >
                Open schedule <ArrowRight size={14} />
              </button>
            }
          >
            {upcomingMeetings.length ? (
              <div className="list-stack">
                {upcomingMeetings.slice(0, 5).map((m) => (
                  <div className="meeting-row" key={m._id}>
                    <div className="date-tile">
                      <b>{new Date(m.startsAt).getDate()}</b>
                      <small>{new Date(m.startsAt).toLocaleString([], { month: 'short' })}</small>
                    </div>
                    <div className="row-main">
                      <strong>{m.supportCase?.course || 'Academic Consultation'}</strong>
                      <small>
                        {dateLabel(m.startsAt)} · {m.student?.name || 'Student'} ({m.meetingType})
                      </small>
                    </div>
                    <Status>{m.status}</Status>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No upcoming meetings" description="Scheduled meetings with students will appear here." icon={CalendarDays} />
            )}
          </Panel>
        </div>

        <div className="content-grid">
          <Panel
            title="Student progress overview"
            subtitle="Completion metrics and attention alerts across assigned tasks"
            action={
              <button type="button" className="text-link" onClick={() => navigate('progress')}>
                Monitor students <ArrowRight size={14} />
              </button>
            }
          >
            <div className="stats-grid cols-2 mb-md">
              <div className="mini-metric">
                <small>Completed tasks</small>
                <b>{summary.completed || 0} / {summary.totalTasks ?? tasks.length}</b>
              </div>
              <div className="mini-metric">
                <small>Need attention</small>
                <b>{(alerts.overdue || 0) + (alerts.stale || 0)} alert(s)</b>
              </div>
            </div>
            <ProgressBar value={summary.averageProgress ?? 0} tone="default" />
            <div className="list-stack mt-md">
              {tasks.slice(0, 4).map((t) => (
                <div className="case-row" key={t._id}>
                  <div className="row-main">
                    <strong>{t.title} — {t.student?.name || 'Student'}</strong>
                    <small>{t.course} · {t.progress}% complete</small>
                  </div>
                  <Status>{t.status}</Status>
                </div>
              ))}
              {!tasks.length && (
                <Empty title="No assigned tasks" description="Assign tasks in Academic Progress to track milestones." icon={ClipboardList} />
              )}
            </div>
          </Panel>

          <Panel
            title="Recent notifications & faculty activity"
            subtitle="Cases, network connections, and alerts"
            action={
              <button type="button" className="text-link" onClick={() => navigate('notifications')}>
                Notification center <ArrowRight size={14} />
              </button>
            }
          >
            <div className="list-stack">
              {notifications.slice(0, 3).map((n) => (
                <div className="case-row" key={n._id}>
                  <div className="row-icon">
                    <Bell size={16} />
                  </div>
                  <div className="row-main">
                    <strong>{n.title}</strong>
                    <small>{n.message}</small>
                  </div>
                  {!n.readAt && <Badge tone="blue">New</Badge>}
                </div>
              ))}
              {recentCases.slice(0, 3).map((c) => (
                <div className="case-row" key={c._id}>
                  <div className="row-icon">
                    <FileText size={16} />
                  </div>
                  <div className="row-main">
                    <strong>{c.caseCode} · {c.course}</strong>
                    <small>Student: {c.student?.name || 'Student'}</small>
                  </div>
                  <Status>{c.status}</Status>
                </div>
              ))}
              {!notifications.length && !recentCases.length && (
                <Empty title="No recent activity" description="New cases and notifications will appear here." icon={Activity} />
              )}
            </div>
          </Panel>
        </div>
      </>
    );
  }

  // ---------------- ADMIN DASHBOARD ----------------
  const allUsers = extra.users || [];
  const totalStudents = allUsers.filter((u) => u.role === 'student').length;
  const totalFaculty = allUsers.filter((u) => u.role === 'faculty').length;
  const pendingUsers = allUsers.filter((u) => u.accountStatus === 'pending');
  const pendingSupportCount = extra.supportRequests.filter((r) => ['pending', 'under_review'].includes(r.status)).length;

  return (
    <>
      <PageTitle
        eyebrow="ADMINISTRATION OVERVIEW"
        title={`Platform Control Center`}
        subtitle="Real-time overview of students, faculty members, account approvals, support cases, and platform activity."
        action={
          <Button onClick={() => navigate('admin')}>
            <ShieldCheck size={15} /> Open Administration
          </Button>
        }
      />

      <div className="stats-grid cols-4">
        <StatCard
          label="Total students"
          value={totalStudents}
          caption="Registered student accounts"
          icon={Users}
          color="blue"
          onClick={() => navigate({ page: 'admin', tab: 'users' })}
        />
        <StatCard
          label="Total faculty"
          value={totalFaculty}
          caption="Faculty profiles"
          icon={GraduationCap}
          color="purple"
          onClick={() => navigate({ page: 'admin', tab: 'users' })}
        />
        <StatCard
          label="Pending requests"
          value={pendingUsers.length + pendingSupportCount}
          caption={`${pendingUsers.length} account approvals · ${pendingSupportCount} support`}
          icon={AlertTriangle}
          color="orange"
          onClick={() => navigate({ page: 'admin', tab: 'users' })}
        />
        <StatCard
          label="Support cases"
          value={stats.totalCases ?? recentCases.length}
          caption={`${stats.openCases ?? 0} currently open`}
          icon={ClipboardList}
          color="green"
          onClick={() => navigate('support')}
        />
      </div>

      <div className="content-grid">
        <Panel
          title="User management overview"
          subtitle={`${allUsers.length} total accounts across all roles`}
          action={
            <button type="button" className="text-link" onClick={() => navigate({ page: 'admin', tab: 'users' })}>
              Manage users <ArrowRight size={14} />
            </button>
          }
        >
          <div className="list-stack">
            {allUsers.slice(0, 6).map((u) => (
              <div className="case-row" key={u.id}>
                <Avatar name={u.name} src={u.profilePicture} size="sm" />
                <div className="row-main">
                  <strong>{u.name}</strong>
                  <small>{u.email} · {u.role} · {u.department || 'Department unset'}</small>
                </div>
                <Status>{u.accountStatus || (u.isActive ? 'approved' : 'inactive')}</Status>
              </div>
            ))}
            {!allUsers.length && <Empty title="No users found" description="Registered accounts will appear here." icon={Users} />}
          </div>
        </Panel>

        <Panel
          title="Platform statistics"
          subtitle="Live counts from MongoDB collections"
          action={
            <button type="button" className="text-link" onClick={() => navigate({ page: 'admin', tab: 'overview' })}>
              View analytics <ArrowRight size={14} />
            </button>
          }
        >
          <div className="stats-grid cols-2">
            <div className="mini-metric">
              <small>Forum discussions</small>
              <b>{extra.forumPosts.length}</b>
            </div>
            <div className="mini-metric">
              <small>Published routines</small>
              <b>{extra.routines.length}</b>
            </div>
            <div className="mini-metric">
              <small>Academic tasks</small>
              <b>{summary.totalTasks ?? tasks.length}</b>
            </div>
            <div className="mini-metric">
              <small>Upcoming meetings</small>
              <b>{upcomingMeetings.length}</b>
            </div>
          </div>
        </Panel>
      </div>

      <div className="content-grid">
        <Panel
          title="Pending approvals & requests"
          subtitle="Accounts and support items needing review"
          action={
            <button type="button" className="text-link" onClick={() => navigate({ page: 'admin', tab: 'users' })}>
              Review queue <ArrowRight size={14} />
            </button>
          }
        >
          {pendingUsers.length ? (
            <div className="list-stack">
              {pendingUsers.slice(0, 5).map((u) => (
                <div className="case-row" key={u.id}>
                  <Avatar name={u.name} size="sm" />
                  <div className="row-main">
                    <strong>{u.name} ({u.role})</strong>
                    <small>{u.email} · Awaiting approval</small>
                  </div>
                  <Status>pending</Status>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No pending user approvals" description="All registered accounts are processed." icon={CheckCircle2} />
          )}
        </Panel>

        <Panel
          title="Recent system activity"
          subtitle="Latest support cases and forum discussions"
        >
          <div className="list-stack">
            {recentCases.slice(0, 3).map((c) => (
              <div className="case-row" key={c._id}>
                <div className="row-icon">
                  <FileText size={16} />
                </div>
                <div className="row-main">
                  <strong>Case {c.caseCode} · {c.course}</strong>
                  <small>{c.student?.name || 'Student'} → {c.faculty?.name || 'Faculty'}</small>
                </div>
                <Status>{c.status}</Status>
              </div>
            ))}
            {extra.forumPosts.slice(0, 3).map((p) => (
              <div className="case-row" key={p._id}>
                <div className="row-icon">
                  <MessagesSquare size={16} />
                </div>
                <div className="row-main">
                  <strong>{p.title}</strong>
                  <small>Forum · {p.category} · {dateOnly(p.createdAt)}</small>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
