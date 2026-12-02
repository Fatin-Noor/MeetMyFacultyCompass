import {
  useEffect,
  useMemo,
  useState,
  Activity,
  AlertTriangle,
  Badge,
  Button,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Empty,
  ExternalLink,
  Field,
  Input,
  Modal,
  Notice,
  PageTitle,
  Panel,
  Plus,
  ProgressBar,
  SearchInput,
  Select,
  Spinner,
  StatCard,
  Status,
  Textarea,
  Users,
  api,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const BLANK_TASK = {
  title: '',
  course: '',
  description: '',
  deadline: '',
  priority: 'medium',
  studentIds: [],
  subtasksText: ''
};

export default function AcademicProgressPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({});
  const [alerts, setAlerts] = useState({});
  const [caseProgress, setCaseProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Filters & view mode
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [form, setForm] = useState(BLANK_TASK);

  // Per-task drafts
  const [notes, setNotes] = useState({});
  const [progressDraft, setProgressDraft] = useState({});
  const [submissions, setSubmissions] = useState({});
  const [feedback, setFeedback] = useState({});

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [taskRes, progRes] = await Promise.all([
        api.get('/academic-tasks'),
        api.get('/progress').catch(() => ({ data: null }))
      ]);
      setTasks(taskRes.data.tasks || []);
      setStudents(taskRes.data.students || []);
      setSummary(taskRes.data.summary || {});
      setAlerts(taskRes.data.alerts || {});
      setCaseProgress(progRes.data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createTask = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const subtasks = form.subtasksText
        .split('\n')
        .map((title) => title.trim())
        .filter(Boolean)
        .map((title) => ({ title }));
      const { data } = await api.post('/academic-tasks', { ...form, subtasks });
      setNotice(data.message || 'Academic task assigned.');
      setForm(BLANK_TASK);
      setAssignModalOpen(false);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const patchTask = async (task, payload) => {
    setError('');
    setNotice('');
    try {
      const { data } = await api.patch(`/academic-tasks/${task._id}`, payload);
      setNotice(data.message || 'Task updated.');
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const isTaskOverdue = (t) =>
    Boolean(t.deadline && new Date(`${t.deadline}T23:59:59`) < new Date() && t.progress < 100);

  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      const overdue = isTaskOverdue(t);
      if (filterStatus === 'Completed' && t.progress !== 100) return false;
      if (filterStatus === 'In Progress' && (t.progress === 0 || t.progress === 100)) return false;
      if (filterStatus === 'Not Started' && t.progress !== 0) return false;
      if (filterStatus === 'Overdue' && !overdue) return false;
      if (filterStatus === 'Revision' && t.submission?.reviewStatus !== 'revision_requested') return false;
      if (!q) return true;
      return `${t.title} ${t.course} ${t.description} ${t.student?.name || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [tasks, filterStatus, searchQuery]);

  const distribution = useMemo(() => {
    const total = tasks.length || 1;
    const completed = tasks.filter((t) => t.progress === 100).length;
    const inProgress = tasks.filter((t) => t.progress > 0 && t.progress < 100).length;
    const notStarted = tasks.filter((t) => t.progress === 0).length;
    return {
      completed,
      inProgress,
      notStarted,
      completedPct: Math.round((completed / total) * 100),
      inProgressPct: Math.round((inProgress / total) * 100),
      notStartedPct: Math.round((notStarted / total) * 100)
    };
  }, [tasks]);

  // Faculty group progress breakdown by task title
  const groupSummary = useMemo(() => {
    if (user.role === 'student') return [];
    const groups = new Map();
    tasks.forEach((t) => {
      const key = `${t.title}__${t.course}`;
      if (!groups.has(key)) {
        groups.set(key, { title: t.title, course: t.course, total: 0, completed: 0, sum: 0 });
      }
      const g = groups.get(key);
      g.total += 1;
      if (t.progress === 100) g.completed += 1;
      g.sum += Number(t.progress) || 0;
    });
    return [...groups.values()].map((g) => ({
      ...g,
      avg: Math.round(g.sum / Math.max(1, g.total))
    }));
  }, [tasks, user.role]);

  if (loading) return <Spinner label="Loading academic progress tracker…" />;

  return (
    <>
      <PageTitle
        eyebrow="ACADEMIC PROGRESS TRACKER"
        title="Academic Progress"
        subtitle={
          user.role === 'faculty'
            ? 'Assign academic milestones, monitor individual & group progress, and review student submissions.'
            : 'Track assigned tasks, check off milestones, submit work, and review faculty feedback.'
        }
        action={
          user.role === 'faculty' && (
            <Button onClick={() => setAssignModalOpen(true)}>
              <Plus size={15} /> Assign Academic Task
            </Button>
          )
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <div className="stats-grid cols-4">
        <StatCard
          label="Assigned tasks"
          value={summary.totalTasks ?? tasks.length}
          caption="Across your workspace"
          icon={ClipboardList}
          color="blue"
        />
        <StatCard
          label="Completed"
          value={summary.completed ?? distribution.completed}
          caption="100% finished"
          icon={CheckCircle2}
          color="green"
        />
        <StatCard
          label="Average progress"
          value={`${summary.averageProgress ?? 0}%`}
          caption="Overall completion rate"
          icon={Activity}
          color="purple"
        />
        <StatCard
          label="Overdue"
          value={summary.overdue ?? 0}
          caption="Incomplete past deadline"
          icon={AlertTriangle}
          color="orange"
        />
      </div>

      {/* Visual Progress Charts & Alerts */}
      <div className="content-grid">
        <Panel title="Completion breakdown" subtitle="Visual distribution across all visible tasks">
          <div className="progress-visual">
            <div className="progress-number">
              {summary.averageProgress ?? 0}
              <small>% avg</small>
            </div>
            <ProgressBar value={summary.averageProgress ?? 0} tone="green" />
            <div className="breakdown-bars mt-md">
              <div className="breakdown-item">
                <span>Completed ({distribution.completed})</span>
                <ProgressBar value={distribution.completedPct} tone="green" />
              </div>
              <div className="breakdown-item">
                <span>In Progress ({distribution.inProgress})</span>
                <ProgressBar value={distribution.inProgressPct} tone="default" />
              </div>
              <div className="breakdown-item">
                <span>Not Started ({distribution.notStarted})</span>
                <ProgressBar value={distribution.notStartedPct} tone="amber" />
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title={user.role === 'faculty' ? 'Students needing support' : 'Progress & early-warning insights'}
          subtitle="Advisory alerts based on deadlines and recent activity"
        >
          <div className="alert-stack">
            {(alerts.overdue || 0) > 0 && (
              <div className="insight-alert">
                <AlertTriangle size={18} />
                <div>
                  <b>{alerts.overdue} overdue task(s)</b>
                  <p>Incomplete work past its deadline needs immediate review.</p>
                </div>
              </div>
            )}
            {(alerts.stale || 0) > 0 && (
              <div className="insight-alert info">
                <Clock3 size={18} />
                <div>
                  <b>{alerts.stale} stale task(s)</b>
                  <p>No progress update recorded in over 5 days.</p>
                </div>
              </div>
            )}
            {(caseProgress?.alerts || []).map((a, idx) => (
              <div className={`insight-alert ${a.level === 'info' ? 'info' : ''}`} key={idx}>
                <AlertTriangle size={18} />
                <div>
                  <b>{a.title}</b>
                  <p>{a.detail}</p>
                </div>
              </div>
            ))}
            {(alerts.overdue || 0) === 0 &&
              (alerts.stale || 0) === 0 &&
              !(caseProgress?.alerts || []).length && (
                <div className="calm-state">
                  <CheckCircle2 size={24} />
                  <b>Everything is on track</b>
                  <p>No overdue or stale milestones detected right now.</p>
                </div>
              )}
          </div>
        </Panel>
      </div>

      {/* Faculty Group Progress Overview */}
      {user.role !== 'student' && groupSummary.length > 0 && (
        <Panel title="Group progress by task" subtitle="Aggregated completion across assigned student cohorts">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Course</th>
                  <th>Students</th>
                  <th>Completed</th>
                  <th>Average Progress</th>
                </tr>
              </thead>
              <tbody>
                {groupSummary.map((g, i) => (
                  <tr key={i}>
                    <td><b>{g.title}</b></td>
                    <td>{g.course}</td>
                    <td>{g.total}</td>
                    <td>{g.completed} / {g.total}</td>
                    <td style={{ minWidth: 160 }}>
                      <div className="inline-progress">
                        <ProgressBar value={g.avg} tone={g.avg === 100 ? 'green' : 'default'} />
                        <span>{g.avg}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* Main Tasks Monitor */}
      <Panel
        title={
          user.role === 'faculty'
            ? 'Individual student progress & submissions'
            : user.role === 'admin'
              ? 'Platform academic tasks'
              : 'My assigned academic tasks'
        }
        subtitle={`${visibleTasks.length} task(s) shown`}
        action={
          <div className="segmented-control">
            <button type="button" className={viewMode === 'cards' ? 'active' : ''} onClick={() => setViewMode('cards')}>
              Cards
            </button>
            <button type="button" className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')}>
              Table
            </button>
          </div>
        }
      >
        <div className="filter-bar mb-md">
          <Field label="Search tasks">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, course, or student name…"
            />
          </Field>
          <Field label="Filter status">
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="All">All tasks</option>
              <option value="In Progress">In Progress</option>
              <option value="Not Started">Not Started</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
              <option value="Revision">Revision Requested</option>
            </Select>
          </Field>
        </div>

        {!visibleTasks.length ? (
          <Empty
            title="No matching tasks"
            description={
              user.role === 'faculty'
                ? 'Assign a task or adjust your filters to monitor student progress.'
                : 'Assigned academic tasks from your faculty will appear here.'
            }
          />
        ) : viewMode === 'table' ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Course</th>
                  {user.role !== 'student' && <th>Student</th>}
                  <th>Deadline</th>
                  <th>Priority</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Submission</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((t) => {
                  const overdue = isTaskOverdue(t);
                  return (
                    <tr key={t._id}>
                      <td><b>{t.title}</b></td>
                      <td>{t.course}</td>
                      {user.role !== 'student' && <td>{t.student?.name || 'Student'}</td>}
                      <td>{t.deadline || 'None'}{overdue ? ' (Overdue)' : ''}</td>
                      <td><Badge tone={t.priority === 'urgent' || t.priority === 'high' ? 'red' : 'blue'}>{t.priority}</Badge></td>
                      <td style={{ minWidth: 140 }}>
                        <div className="inline-progress">
                          <ProgressBar value={t.progress} tone={t.progress === 100 ? 'green' : 'default'} />
                          <span>{t.progress}%</span>
                        </div>
                      </td>
                      <td><Status>{overdue ? 'Overdue' : t.status}</Status></td>
                      <td><Status>{t.submission?.reviewStatus || 'not_submitted'}</Status></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="list-stack">
            {visibleTasks.map((t) => {
              const overdue = isTaskOverdue(t);
              return (
                <article className="task-card" key={t._id}>
                  <div className="task-card-head">
                    <div>
                      <h4>{t.title}</h4>
                      <small>
                        {t.course || 'General'} ·{' '}
                        {user.role === 'student' ? 'Assigned by faculty' : `Student: ${t.student?.name || 'Student'}`}
                      </small>
                    </div>
                    <div className="btn-row">
                      <Badge tone={t.priority === 'urgent' || t.priority === 'high' ? 'red' : 'blue'}>
                        {(t.priority || 'medium').toUpperCase()}
                      </Badge>
                      {t.deadline && (
                        <Badge tone={overdue ? 'red' : 'neutral'}>
                          {overdue ? `OVERDUE · ${t.deadline}` : `DUE · ${t.deadline}`}
                        </Badge>
                      )}
                      {t.submission?.reviewStatus === 'revision_requested' && (
                        <Status>revision_requested</Status>
                      )}
                      <Status>{t.status}</Status>
                    </div>
                  </div>

                  {t.description && <p className="task-desc">{t.description}</p>}

                  <div className="task-progress-row">
                    <b>{t.progress}% complete</b>
                    <span className="muted-note">
                      {t.subtasks?.length
                        ? `${t.subtasks.filter((s) => s.completed).length}/${t.subtasks.length} milestones completed (auto-calculated)`
                        : 'Manual percentage tracking'}
                    </span>
                  </div>
                  <ProgressBar
                    value={t.progress}
                    tone={t.progress === 100 ? 'green' : overdue ? 'amber' : 'default'}
                  />

                  {t.subtasks?.length > 0 && (
                    <div className="subtask-list">
                      {t.subtasks.map((s) => (
                        <label className="subtask-item" key={s._id}>
                          <input
                            type="checkbox"
                            checked={Boolean(s.completed)}
                            disabled={user.role !== 'student'}
                            onChange={(e) =>
                              patchTask(t, { subtasks: [{ id: s._id, completed: e.target.checked }] })
                            }
                          />
                          <span className={s.completed ? 'done' : ''}>{s.title}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {user.role === 'student' && (
                    <div className="task-student-controls">
                      <div className="form-grid">
                        <Field label={`Update completion (${progressDraft[t._id] ?? t.progress ?? 0}%)`}>
                          <Input
                            type="range"
                            min="0"
                            max="100"
                            value={progressDraft[t._id] ?? t.progress ?? 0}
                            onChange={(e) =>
                              setProgressDraft({ ...progressDraft, [t._id]: Number(e.target.value) })
                            }
                          />
                        </Field>
                        <Field label="Progress note">
                          <Input
                            value={notes[t._id] ?? t.note ?? ''}
                            onChange={(e) => setNotes({ ...notes, [t._id]: e.target.value })}
                            placeholder="What did you finish or what is blocking you?"
                          />
                        </Field>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          patchTask(t, {
                            progress: Number(progressDraft[t._id] ?? t.progress),
                            note: notes[t._id] ?? t.note
                          })
                        }
                      >
                        Save progress update
                      </Button>

                      <div className="submission-box">
                        <div className="form-grid">
                          <Field label="Submission link">
                            <Input
                              value={submissions[t._id] ?? t.submission?.url ?? ''}
                              onChange={(e) =>
                                setSubmissions({ ...submissions, [t._id]: e.target.value })
                              }
                              placeholder="Google Drive, GitHub, or OneDrive link"
                            />
                          </Field>
                          <Field label="Submission note">
                            <Input
                              value={notes[`${t._id}-submission`] ?? t.submission?.description ?? ''}
                              onChange={(e) =>
                                setNotes({ ...notes, [`${t._id}-submission`]: e.target.value })
                              }
                              placeholder="Summary of submitted work"
                            />
                          </Field>
                        </div>
                        <Button
                          size="sm"
                          onClick={() =>
                            patchTask(t, {
                              submission: {
                                url: submissions[t._id] ?? t.submission?.url,
                                description: notes[`${t._id}-submission`] ?? t.submission?.description
                              }
                            })
                          }
                        >
                          Submit work for review
                        </Button>
                      </div>
                    </div>
                  )}

                  {user.role !== 'student' && (
                    <div className="task-faculty-controls">
                      <div className="submission-status-line">
                        <span>
                          Submission status: <Status>{t.submission?.reviewStatus || 'not_submitted'}</Status>
                        </span>
                        {t.submission?.url && (
                          <a className="text-link" href={t.submission.url} target="_blank" rel="noreferrer">
                            Open submission <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                      {t.submission?.description && (
                        <p className="muted-note">Student note: {t.submission.description}</p>
                      )}
                      <Field label="Faculty feedback">
                        <Textarea
                          rows={2}
                          value={feedback[t._id] ?? t.submission?.facultyFeedback ?? ''}
                          onChange={(e) => setFeedback({ ...feedback, [t._id]: e.target.value })}
                          placeholder="Provide constructive review comments…"
                        />
                      </Field>
                      <div className="btn-row">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            patchTask(t, {
                              facultyFeedback: feedback[t._id] ?? t.submission?.facultyFeedback,
                              reviewStatus: 'revision_requested'
                            })
                          }
                        >
                          Request revision
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            patchTask(t, {
                              facultyFeedback: feedback[t._id] ?? t.submission?.facultyFeedback,
                              reviewStatus: 'accepted'
                            })
                          }
                        >
                          Accept submission
                        </Button>
                      </div>
                    </div>
                  )}

                  {t.submission?.facultyFeedback && (
                    <Notice tone={t.submission?.reviewStatus === 'revision_requested' ? 'error' : 'info'}>
                      <strong>Faculty feedback:</strong> {t.submission.facultyFeedback}
                    </Notice>
                  )}

                  {t.progressHistory?.length > 0 && (
                    <details className="history-details">
                      <summary>Progress history ({t.progressHistory.length})</summary>
                      <div className="list-stack mt-sm">
                        {[...t.progressHistory]
                          .reverse()
                          .slice(0, 8)
                          .map((h, i) => (
                            <small key={h._id || i} className="muted-note">
                              {new Date(h.createdAt).toLocaleString()} · {h.percentage}%
                              {h.note ? ` · ${h.note}` : ''}
                            </small>
                          ))}
                      </div>
                    </details>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </Panel>

      {/* Faculty Assign Task Modal */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        eyebrow="FACULTY WORKSPACE"
        title="Assign academic task"
        subtitle="Select one or multiple students (leave empty to assign to all active students)."
        maxWidth={620}
      >
        <form className="stack-form" onSubmit={createTask}>
          <div className="form-grid">
            <Field label="Task title">
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Data Structures Assignment 2"
              />
            </Field>
            <Field label="Course / subject">
              <Input
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                placeholder="e.g. CSE 221"
              />
            </Field>
            <Field label="Deadline">
              <Input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </Field>
            <Field label="Priority">
              <Select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
          </div>

          <Field label="Instructions">
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explain requirements, expected deliverables, and submission format…"
            />
          </Field>

          <Field
            label="Assign to students"
            hint="Hold Ctrl/Cmd to select multiple students. Leave unselected to assign to all active students."
          >
            <Select
              multiple
              value={form.studentIds}
              onChange={(e) =>
                setForm({
                  ...form,
                  studentIds: [...e.target.selectedOptions].map((o) => o.value)
                })
              }
              style={{ minHeight: 110 }}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {s.studentId || s.email}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Subtasks / milestones (optional)"
            hint="One milestone per line. Completing subtasks automatically calculates progress."
          >
            <Textarea
              rows={3}
              value={form.subtasksText}
              onChange={(e) => setForm({ ...form, subtasksText: e.target.value })}
              placeholder={'Read problem statement\nImplement core algorithm\nWrite unit tests'}
            />
          </Field>

          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              <Plus size={14} /> {busy ? 'Assigning…' : 'Assign task'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
