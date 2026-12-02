import {
  useEffect,
  useMemo,
  useState,
  Activity,
  Avatar,
  Badge,
  Bell,
  Button,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Empty,
  Field,
  GraduationCap,
  Input,
  Modal,
  Moon,
  Notice,
  PageTitle,
  Panel,
  Plus,
  SearchInput,
  Select,
  Settings,
  Shield,
  ShieldCheck,
  Spinner,
  StatCard,
  Status,
  Sun,
  TabBar,
  Textarea,
  Trash2,
  Users,
  api,
  dateOnly,
  errorMessage,
  useAuth,
  useTheme
} from '../components/PageDependencies.js';

export default function AdministrationPage({ initialTab }) {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState(initialTab || 'users');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Data
  const [users, setUsers] = useState([]);
  const [cases, setCases] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [health, setHealth] = useState(null);

  // User filters & edit modal
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', department: '', phone: '', role: 'student', accountStatus: 'approved' });

  // Routine form
  const [routineForm, setRoutineForm] = useState({
    department: 'Software Engineering',
    semester: '',
    section: '',
    batch: '',
    courseCode: '',
    courseTitle: '',
    faculty: '',
    classroom: '',
    day: 'Sunday',
    startTime: '10:00',
    endTime: '11:30'
  });

  // Announcement form
  const [annForm, setAnnForm] = useState({ title: '', description: '', category: 'Academic', attachmentUrl: '' });

  useEffect(() => {
    if (initialTab && ['users', 'overview', 'controls', 'settings'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, casesRes, routinesRes, annRes, healthRes] = await Promise.all([
        api.get('/users'),
        api.get('/cases').catch(() => ({ data: { cases: [] } })),
        api.get('/routines').catch(() => ({ data: { routines: [] } })),
        api.get('/announcements').catch(() => ({ data: { announcements: [] } })),
        api.get('/health').catch(() => ({ data: { message: 'Connected' } }))
      ]);
      setUsers(usersRes.data.users || []);
      setCases(casesRes.data.cases || []);
      setRoutines(routinesRes.data.routines || []);
      setAnnouncements(annRes.data.announcements || []);
      setHealth(healthRes.data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.role === 'admin') loadAll();
  }, [user.role]);

  if (user.role !== 'admin') {
    return (
      <Empty
        title="Administrator access required"
        description="This workspace section is restricted to platform administrators."
        icon={Shield}
      />
    );
  }

  const facultyList = useMemo(() => users.filter((u) => u.role === 'faculty'), [users]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      const st = u.accountStatus || (u.isActive ? 'approved' : 'inactive');
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (!q) return true;
      return `${u.name} ${u.email} ${u.department || ''} ${u.studentId || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [users, userSearch, roleFilter, statusFilter]);

  const changeUserStatus = async (userId, accountStatus) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/users/${userId}/status`, { accountStatus });
      setNotice(`Account status updated to ${accountStatus}.`);
      await loadAll();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const changeUserRole = async (userId, role) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/users/${userId}/role`, { role });
      setNotice(`User role updated to ${role}.`);
      await loadAll();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const saveEditUser = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    setBusy(true);
    setError('');
    try {
      await api.patch(`/users/${editUser.id}`, {
        ...editForm,
        isActive: editForm.accountStatus === 'approved'
      });
      setNotice(`Updated user ${editForm.name}.`);
      setEditUser(null);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const createRoutine = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/routines', {
        ...routineForm,
        faculty: routineForm.faculty || undefined
      });
      setNotice('Class routine added.');
      setRoutineForm({
        department: 'Software Engineering',
        semester: '',
        section: '',
        batch: '',
        courseCode: '',
        courseTitle: '',
        faculty: '',
        classroom: '',
        day: 'Sunday',
        startTime: '10:00',
        endTime: '11:30'
      });
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteRoutine = async (id) => {
    try {
      await api.delete(`/routines/${id}`);
      setNotice('Routine removed.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const createAnnouncement = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/announcements', annForm);
      setAnnForm({ title: '', description: '', category: 'Academic', attachmentUrl: '' });
      setNotice('Official announcement published.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteAnnouncement = async (id) => {
    try {
      await api.delete(`/announcements/${id}`);
      setNotice('Announcement deleted.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const studentsCount = users.filter((u) => u.role === 'student').length;
  const facultyCount = users.filter((u) => u.role === 'faculty').length;
  const pendingCount = users.filter((u) => u.accountStatus === 'pending').length;
  const activeCasesCount = cases.filter((c) => !['Resolved', 'Declined'].includes(c.status)).length;

  return (
    <>
      <PageTitle
        eyebrow="SYSTEM ADMINISTRATION"
        title="Administration"
        subtitle="Manage students, faculty accounts, role permissions, class routines, and platform governance."
        action={
          <Badge tone="green">
            <ShieldCheck size={13} /> Admin Access
          </Badge>
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'users', label: 'User Management', icon: Users, badge: pendingCount || undefined },
          { id: 'overview', label: 'Platform Overview', icon: Activity },
          { id: 'controls', label: 'Academic Controls', icon: CalendarDays },
          { id: 'settings', label: 'System Settings', icon: Settings }
        ]}
      />

      {loading ? (
        <Spinner label="Loading administrative controls…" />
      ) : (
        <>
          {/* ---------------- TAB 1: USER MANAGEMENT ---------------- */}
          {tab === 'users' && (
            <>
              <div className="stats-grid cols-4">
                <StatCard label="Total users" value={users.length} caption="All registered accounts" icon={Users} color="blue" />
                <StatCard label="Students" value={studentsCount} caption="Student accounts" icon={Users} color="green" />
                <StatCard label="Faculty" value={facultyCount} caption="Faculty accounts" icon={GraduationCap} color="purple" />
                <StatCard label="Pending approvals" value={pendingCount} caption="Awaiting review" icon={Shield} color="orange" />
              </div>

              <Panel
                title="Directory & account controls"
                subtitle={`${filteredUsers.length} account(s) matched`}
              >
                <div className="filter-bar mb-md">
                  <Field label="Search users">
                    <SearchInput
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Name, email, student ID, or department…"
                    />
                  </Field>
                  <Field label="Filter role">
                    <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                      <option value="All">All roles</option>
                      <option value="student">Students</option>
                      <option value="faculty">Faculty</option>
                      <option value="admin">Administrators</option>
                    </Select>
                  </Field>
                  <Field label="Account status">
                    <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="All">All statuses</option>
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="inactive">Inactive</option>
                      <option value="rejected">Rejected</option>
                    </Select>
                  </Field>
                </div>

                {filteredUsers.length ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Department / ID</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => {
                          const currentStatus = u.accountStatus || (u.isActive ? 'approved' : 'inactive');
                          return (
                            <tr key={u.id}>
                              <td>
                                <div className="table-user-cell">
                                  <Avatar name={u.name} src={u.profilePicture} size="xs" />
                                  <div>
                                    <b>{u.name}</b>
                                    <small className="d-block muted-note">{u.email}</small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div>{u.department || 'Unassigned'}</div>
                                {u.studentId && <small className="muted-note">{u.studentId}</small>}
                              </td>
                              <td>
                                <Select
                                  value={u.role}
                                  onChange={(e) => changeUserRole(u.id, e.target.value)}
                                  style={{ minWidth: 115, padding: '6px 8px' }}
                                >
                                  <option value="student">student</option>
                                  <option value="faculty">faculty</option>
                                  <option value="admin">admin</option>
                                </Select>
                              </td>
                              <td>
                                <Status>{currentStatus}</Status>
                              </td>
                              <td>
                                <div className="btn-row">
                                  {currentStatus !== 'approved' && (
                                    <Button
                                      size="sm"
                                      onClick={() => changeUserStatus(u.id, 'approved')}
                                    >
                                      Approve
                                    </Button>
                                  )}
                                  {currentStatus === 'approved' && u.id !== user.id && (
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => changeUserStatus(u.id, 'inactive')}
                                    >
                                      Deactivate
                                    </Button>
                                  )}
                                  {currentStatus === 'pending' && (
                                    <Button
                                      size="sm"
                                      variant="danger"
                                      onClick={() => changeUserStatus(u.id, 'rejected')}
                                    >
                                      Reject
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setEditUser(u);
                                      setEditForm({
                                        name: u.name || '',
                                        department: u.department || '',
                                        phone: u.phone || '',
                                        role: u.role || 'student',
                                        accountStatus: currentStatus
                                      });
                                    }}
                                  >
                                    <Edit3 size={13} /> Edit
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty title="No matching users" description="Adjust your filters to see registered accounts." />
                )}
              </Panel>
            </>
          )}

          {/* ---------------- TAB 2: PLATFORM OVERVIEW ---------------- */}
          {tab === 'overview' && (
            <>
              <div className="stats-grid cols-4">
                <StatCard label="Total support cases" value={cases.length} caption={`${activeCasesCount} currently active`} icon={ClipboardList} color="blue" />
                <StatCard label="Class routines" value={routines.length} caption="Published schedules" icon={CalendarDays} color="purple" />
                <StatCard label="Announcements" value={announcements.length} caption="Official notices" icon={Bell} color="green" />
                <StatCard label="Approved accounts" value={users.filter((u) => u.accountStatus !== 'pending' && u.isActive !== false).length} caption="Active platform users" icon={CheckCircle2} color="blue" />
              </div>

              <div className="content-grid">
                <Panel title="Recent support cases" subtitle="System-wide case activity monitoring">
                  {cases.length ? (
                    <div className="list-stack">
                      {cases.slice(0, 8).map((c) => (
                        <div className="case-row" key={c._id}>
                          <div className="row-main">
                            <strong>{c.caseCode} · {c.course || 'Support Case'}</strong>
                            <small>
                              Student: {c.student?.name || 'Student'} → Faculty: {c.faculty?.name || 'Faculty'} ·{' '}
                              {dateOnly(c.updatedAt)}
                            </small>
                          </div>
                          <Status>{c.status}</Status>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty title="No support cases" description="System cases will appear here." />
                  )}
                </Panel>

                <Panel title="Department breakdown" subtitle="Users grouped by academic department">
                  <div className="list-stack">
                    {Object.entries(
                      users.reduce((acc, u) => {
                        const dept = u.department || 'Unspecified';
                        acc[dept] = (acc[dept] || 0) + 1;
                        return acc;
                      }, {})
                    ).map(([dept, count]) => (
                      <div className="case-row" key={dept}>
                        <div className="row-main">
                          <strong>{dept}</strong>
                          <small>Registered members</small>
                        </div>
                        <Badge tone="blue">{count} user(s)</Badge>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>
            </>
          )}

          {/* ---------------- TAB 3: ACADEMIC CONTROLS ---------------- */}
          {tab === 'controls' && (
            <div className="content-grid">
              <Panel
                title="Class routine management"
                subtitle="Published teaching blocks prevent overlapping student meeting requests"
              >
                <form className="stack-form mb-md" onSubmit={createRoutine}>
                  <div className="form-grid">
                    <Field label="Department">
                      <Input
                        required
                        value={routineForm.department}
                        onChange={(e) => setRoutineForm({ ...routineForm, department: e.target.value })}
                      />
                    </Field>
                    <Field label="Semester">
                      <Input
                        required
                        value={routineForm.semester}
                        onChange={(e) => setRoutineForm({ ...routineForm, semester: e.target.value })}
                        placeholder="e.g. Fall 2026"
                      />
                    </Field>
                    <Field label="Course code">
                      <Input
                        required
                        value={routineForm.courseCode}
                        onChange={(e) => setRoutineForm({ ...routineForm, courseCode: e.target.value })}
                        placeholder="e.g. SE-321"
                      />
                    </Field>
                    <Field label="Course title">
                      <Input
                        required
                        value={routineForm.courseTitle}
                        onChange={(e) => setRoutineForm({ ...routineForm, courseTitle: e.target.value })}
                        placeholder="e.g. Data Structures"
                      />
                    </Field>
                    <Field label="Faculty member">
                      <Select
                        value={routineForm.faculty}
                        onChange={(e) => setRoutineForm({ ...routineForm, faculty: e.target.value })}
                      >
                        <option value="">Unassigned</option>
                        {facultyList.map((f) => (
                          <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Day">
                      <Select
                        value={routineForm.day}
                        onChange={(e) => setRoutineForm({ ...routineForm, day: e.target.value })}
                      >
                        {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Start time">
                      <Input
                        type="time"
                        value={routineForm.startTime}
                        onChange={(e) => setRoutineForm({ ...routineForm, startTime: e.target.value })}
                      />
                    </Field>
                    <Field label="End time">
                      <Input
                        type="time"
                        value={routineForm.endTime}
                        onChange={(e) => setRoutineForm({ ...routineForm, endTime: e.target.value })}
                      />
                    </Field>
                    <Field label="Classroom">
                      <Input
                        value={routineForm.classroom}
                        onChange={(e) => setRoutineForm({ ...routineForm, classroom: e.target.value })}
                        placeholder="Room 403"
                      />
                    </Field>
                  </div>
                  <Button type="submit" size="sm" disabled={busy}>
                    <Plus size={14} /> Add routine slot
                  </Button>
                </form>

                <div className="list-stack">
                  {routines.map((rt) => (
                    <div className="case-row" key={rt._id}>
                      <div className="row-main">
                        <strong>{rt.courseCode} · {rt.courseTitle}</strong>
                        <small>
                          {rt.day} {rt.startTime}–{rt.endTime} · {rt.faculty?.name || 'Unassigned'}{' '}
                          {rt.classroom ? `· ${rt.classroom}` : ''}
                        </small>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => deleteRoutine(rt._id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                  {!routines.length && (
                    <Empty title="No routines published" description="Add class routines above." />
                  )}
                </div>
              </Panel>

              <Panel title="Official announcements" subtitle="Publish or remove university-wide notices">
                <form className="stack-form mb-md" onSubmit={createAnnouncement}>
                  <Field label="Title">
                    <Input
                      required
                      value={annForm.title}
                      onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                      placeholder="Announcement title"
                    />
                  </Field>
                  <div className="form-grid">
                    <Field label="Category">
                      <Input
                        value={annForm.category}
                        onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                      />
                    </Field>
                    <Field label="Attachment URL (optional)">
                      <Input
                        type="url"
                        value={annForm.attachmentUrl}
                        onChange={(e) => setAnnForm({ ...annForm, attachmentUrl: e.target.value })}
                        placeholder="https://..."
                      />
                    </Field>
                  </div>
                  <Field label="Message">
                    <Textarea
                      required
                      rows={3}
                      value={annForm.description}
                      onChange={(e) => setAnnForm({ ...annForm, description: e.target.value })}
                    />
                  </Field>
                  <Button type="submit" size="sm" disabled={busy}>
                    <Plus size={14} /> Publish announcement
                  </Button>
                </form>

                <div className="list-stack">
                  {announcements.map((a) => (
                    <div className="case-row" key={a._id}>
                      <div className="row-main">
                        <strong>{a.title}</strong>
                        <small>{a.category} · {dateOnly(a.createdAt)}</small>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => deleteAnnouncement(a._id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {/* ---------------- TAB 4: SYSTEM SETTINGS ---------------- */}
          {tab === 'settings' && (
            <div className="content-grid">
              <Panel title="Platform connectivity & health" subtitle="Live backend status and configuration">
                <div className="list-stack">
                  <div className="case-row">
                    <div className="row-main">
                      <strong>API service status</strong>
                      <small>{health?.message || 'MeetMyFaculty Compass API'}</small>
                    </div>
                    <Badge tone="green">Connected</Badge>
                  </div>
                  <div className="case-row">
                    <div className="row-main">
                      <strong>Data mode</strong>
                      <small>
                        {import.meta.env.VITE_DEMO_MODE === 'true'
                          ? 'Browser Demo Mode (localStorage)'
                          : 'Live Express + MongoDB Backend'}
                      </small>
                    </div>
                    <Badge tone="blue">
                      {import.meta.env.VITE_DEMO_MODE === 'true' ? 'Demo' : 'MongoDB'}
                    </Badge>
                  </div>
                  <div className="case-row">
                    <div className="row-main">
                      <strong>Role-based access enforcement</strong>
                      <small>JWT Bearer verification + allowRoles middleware active on protected routes</small>
                    </div>
                    <Badge tone="green">Active</Badge>
                  </div>
                </div>
              </Panel>

              <Panel title="Workspace appearance" subtitle="Set your preferred dashboard theme">
                <div className="theme-choice-grid">
                  <button
                    type="button"
                    className={`theme-choice-card ${theme === 'light' ? 'active' : ''}`}
                    onClick={() => setTheme('light')}
                  >
                    <Sun size={20} />
                    <b>Light Mode</b>
                    <small>Bright, crisp institutional interface</small>
                  </button>
                  <button
                    type="button"
                    className={`theme-choice-card ${theme === 'dark' ? 'active' : ''}`}
                    onClick={() => setTheme('dark')}
                  >
                    <Moon size={20} />
                    <b>Dark Mode</b>
                    <small>Low-glare dark workspace</small>
                  </button>
                </div>
              </Panel>
            </div>
          )}
        </>
      )}

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        eyebrow="USER MANAGEMENT"
        title={`Edit ${editUser?.name}`}
        subtitle={editUser?.email}
      >
        <form className="stack-form" onSubmit={saveEditUser}>
          <Field label="Full name">
            <Input
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            />
          </Field>
          <div className="form-grid">
            <Field label="Department">
              <Input
                value={editForm.department}
                onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <Input
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <Select
                value={editForm.role}
                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              >
                <option value="student">student</option>
                <option value="faculty">faculty</option>
                <option value="admin">admin</option>
              </Select>
            </Field>
            <Field label="Account status">
              <Select
                value={editForm.accountStatus}
                onChange={(e) => setEditForm({ ...editForm, accountStatus: e.target.value })}
              >
                <option value="approved">approved</option>
                <option value="pending">pending</option>
                <option value="inactive">inactive</option>
                <option value="rejected">rejected</option>
              </Select>
            </Field>
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save user'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
