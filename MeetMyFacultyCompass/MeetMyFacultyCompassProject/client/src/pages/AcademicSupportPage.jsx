import {
  useEffect,
  useMemo,
  useState,
  ArrowRight,
  Avatar,
  Badge,
  Button,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Empty,
  ExternalLink,
  Field,
  FileText,
  Input,
  LifeBuoy,
  MapPin,
  MessageCircle,
  Modal,
  Notice,
  PageTitle,
  Panel,
  Plus,
  Search,
  Select,
  Send,
  Sparkles,
  Spinner,
  Status,
  TabBar,
  Textarea,
  Trash2,
  Video,
  api,
  cx,
  dateLabel,
  dateOnly,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const BLANK_REQUEST = {
  faculty: '',
  courseName: '',
  category: 'Course difficulty',
  urgency: 'medium',
  preferredContact: 'either',
  preferredTime: '',
  explanation: ''
};

const BLANK_CONCERN = {
  course: '',
  category: 'Concept difficulty',
  urgency: 'Normal',
  description: ''
};

const statusText = (v) => String(v || 'pending').replaceAll('_', ' ');

export default function AcademicSupportPage({ initialTab, routeContext }) {
  const { user } = useAuth();
  const [tab, setTab] = useState(initialTab || 'requests');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Core data
  const [faculty, setFaculty] = useState([]);
  const [requests, setRequests] = useState([]);
  const [cases, setCases] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [counselingRequests, setCounselingRequests] = useState([]);
  const [routines, setRoutines] = useState([]);

  // Tab 1: Support Request & Concern forms
  const [composerMode, setComposerMode] = useState('private'); // 'private' | 'concern'
  const [reqForm, setReqForm] = useState(BLANK_REQUEST);
  const [concernForm, setConcernForm] = useState(BLANK_CONCERN);
  const [recommendations, setRecommendations] = useState(null);
  const [activeConcernId, setActiveConcernId] = useState(null);

  // Tab 2: Selected Request OR Support Case
  const [selectedKind, setSelectedKind] = useState('request'); // 'request' | 'case'
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [facultyReply, setFacultyReply] = useState('');
  const [chatMsg, setChatMsg] = useState('');
  const [caseTask, setCaseTask] = useState({ title: '', description: '', dueDate: '' });
  const [caseSummary, setCaseSummary] = useState('');
  const [caseNote, setCaseNote] = useState('');
  const [caseResource, setCaseResource] = useState({ title: '', url: '', type: 'Article' });

  // Tab 3: Meetings
  const [meetingForm, setMeetingForm] = useState({
    caseId: '',
    startsAt: '',
    durationMinutes: 30,
    meetingType: 'In-person',
    locationOrLink: ''
  });
  const [slotBookingModal, setSlotBookingModal] = useState(null);
  const [slotReason, setSlotReason] = useState('');
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    status: 'alternative_suggested',
    facultyResponse: '',
    alternativeDate: '',
    alternativeStartTime: '',
    alternativeEndTime: ''
  });

  // Tab 4: Calendar & History
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [newSlot, setNewSlot] = useState({ date: '', startTime: '', endTime: '' });
  const [historyFilter, setHistoryFilter] = useState('All');

  useEffect(() => {
    if (initialTab && ['requests', 'responses', 'meetings', 'calendar'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (routeContext?.facultyId) {
      setReqForm((prev) => ({ ...prev, faculty: routeContext.facultyId }));
    }
  }, [routeContext]);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const reqPath = user.role === 'student' ? '/support/requests/my' : '/support/requests/faculty';
      const counselingPath =
        user.role === 'student'
          ? '/counseling/requests/my'
          : user.role === 'faculty'
            ? '/counseling/requests/faculty'
            : null;

      const [reqRes, casesRes, meetRes, slotRes, facRes, routineRes, concernsRes, cReqRes] =
        await Promise.all([
          api.get(reqPath).catch(() => ({ data: { requests: [] } })),
          api.get('/cases').catch(() => ({ data: { cases: [] } })),
          api.get('/meetings').catch(() => ({ data: { meetings: [] } })),
          api.get('/counseling/slots').catch(() => ({ data: { slots: [] } })),
          api.get('/faculty').catch(() => ({ data: { faculty: [] } })),
          api.get('/routines').catch(() => ({ data: { routines: [] } })),
          user.role === 'student'
            ? api.get('/concerns/mine').catch(() => ({ data: { concerns: [] } }))
            : Promise.resolve({ data: { concerns: [] } }),
          counselingPath
            ? api.get(counselingPath).catch(() => ({ data: { requests: [] } }))
            : Promise.resolve({ data: { requests: [] } })
        ]);

      setRequests(reqRes.data.requests || []);
      setCases(casesRes.data.cases || []);
      setMeetings(meetRes.data.meetings || []);
      setSlots(slotRes.data.slots || []);
      setFaculty(facRes.data.faculty || []);
      setRoutines(routineRes.data.routines || []);
      setConcerns((concernsRes.data.concerns || []).filter((c) => c.type !== 'anonymous'));
      setCounselingRequests(cReqRes.data.requests || []);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [user.role]);

  // Tab 1 Handlers
  const submitPrivateRequest = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/support/requests', reqForm);
      setReqForm(BLANK_REQUEST);
      setNotice('Your private academic support request has been sent.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const submitConcern = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data } = await api.post('/concerns', concernForm);
      setConcernForm(BLANK_CONCERN);
      setNotice(
        `Concern submitted. Detected topics: ${
          (data.concern?.detectedTopics || []).join(', ') || 'General academic support'
        }`
      );
      setRecommendations(null);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const findFacultyForConcern = async (concern) => {
    setError('');
    setActiveConcernId(concern._id);
    try {
      const { data } = await api.get(`/faculty/recommendations/${concern._id}`);
      setRecommendations(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const createCaseFromConcern = async (facultyId) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/cases', { concernId: activeConcernId, facultyId });
      setNotice(data.message || 'Support case created.');
      setRecommendations(null);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Tab 2 Handlers
  const openSupportRequest = async (item) => {
    setSelectedKind('request');
    setSelectedCase(null);
    setError('');
    try {
      const { data } = await api.get(`/support/requests/${item._id}`);
      setSelectedRequest(data.request);
      setFacultyReply(data.request.facultyResponse || '');
      setTab('responses');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const openSupportCase = async (item) => {
    setSelectedKind('case');
    setSelectedRequest(null);
    setError('');
    try {
      const { data } = await api.get(`/cases/${item._id}`);
      setSelectedCase(data.supportCase);
      setCaseSummary(data.supportCase.sessionSummary?.text || '');
      setTab('responses');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const updateSupportRequestStatus = async (status) => {
    if (!selectedRequest) return;
    setBusy(true);
    setError('');
    try {
      await api.patch(`/support/requests/${selectedRequest._id}`, {
        status,
        facultyResponse: facultyReply
      });
      await openSupportRequest(selectedRequest);
      await loadAll();
      setNotice('Support request updated.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const sendSupportMessage = async (e) => {
    e.preventDefault();
    if (!chatMsg.trim() || !selectedRequest) return;
    setBusy(true);
    setError('');
    try {
      await api.post(`/support/requests/${selectedRequest._id}/messages`, { text: chatMsg });
      setChatMsg('');
      await openSupportRequest(selectedRequest);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const mutateCase = async (fn, msg) => {
    if (!selectedCase) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await fn();
      setNotice(msg);
      await openSupportCase(selectedCase);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Tab 3 Handlers (Meetings & Counseling)
  const requestCaseMeeting = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data } = await api.post('/meetings', meetingForm);
      setNotice(data.message || 'Meeting request sent.');
      setMeetingForm({
        caseId: '',
        startsAt: '',
        durationMinutes: 30,
        meetingType: 'In-person',
        locationOrLink: ''
      });
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const updateMeetingStatus = async (id, status) => {
    setError('');
    try {
      await api.patch(`/meetings/${id}/status`, { status });
      setNotice(`Meeting marked ${status.toLowerCase()}.`);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const bookCounselingSlot = async (e) => {
    e.preventDefault();
    if (!slotBookingModal) return;
    setBusy(true);
    setError('');
    try {
      await api.post('/counseling/requests', {
        slot: slotBookingModal._id,
        reason: slotReason
      });
      setSlotBookingModal(null);
      setSlotReason('');
      setNotice('Consultation slot requested.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const respondCounseling = async (e) => {
    e.preventDefault();
    if (!rescheduleModal) return;
    setBusy(true);
    setError('');
    try {
      await api.patch(`/counseling/requests/${rescheduleModal._id}`, rescheduleForm);
      setRescheduleModal(null);
      setNotice('Consultation request updated.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addCounselingSlot = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/counseling/slots', newSlot);
      setNewSlot({ date: '', startTime: '', endTime: '' });
      setNotice('Consultation availability slot added.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteCounselingSlot = async (id) => {
    try {
      await api.delete(`/counseling/slots/${id}`);
      setNotice('Slot removed.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const jumpToArrangeMeeting = (prefillCaseId = '') => {
    if (prefillCaseId) {
      setMeetingForm((prev) => ({ ...prev, caseId: prefillCaseId }));
    }
    setTab('meetings');
  };

  const activeCasesForMeetings = useMemo(
    () => cases.filter((c) => !['Resolved', 'Declined'].includes(c.status)),
    [cases]
  );

  const upcomingMeetings = useMemo(
    () => meetings.filter((m) => ['Requested', 'Confirmed'].includes(m.status)),
    [meetings]
  );

  const pastOrFilteredMeetings = useMemo(() => {
    return meetings.filter((m) => {
      if (historyFilter === 'All') return true;
      return m.status === historyFilter;
    });
  }, [meetings, historyFilter]);

  // Calendar Grid Computation
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayMeetings = meetings.filter(
        (m) => m.startsAt && new Date(m.startsAt).toISOString().slice(0, 10) === dateStr
      );
      const daySlots = slots.filter(
        (s) => s.date && new Date(s.date).toISOString().slice(0, 10) === dateStr
      );
      cells.push({ day: d, dateStr, dayMeetings, daySlots });
    }
    return cells;
  }, [calendarMonth, meetings, slots]);

  return (
    <>
      <PageTitle
        eyebrow="ACADEMIC SUPPORT & MEETINGS"
        title="Academic Support"
        subtitle="Submit private support requests, collaborate with faculty, and schedule online or in-person consultations."
        action={
          user.role === 'student' && (
            <Button onClick={() => setTab('meetings')}>
              <CalendarDays size={15} /> Arrange Meeting
            </Button>
          )
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          {
            id: 'requests',
            label: user.role === 'student' ? 'My Support Requests' : 'Support Requests',
            icon: LifeBuoy,
            badge: requests.length + cases.length
          },
          { id: 'responses', label: 'Faculty Responses', icon: MessageCircle },
          {
            id: 'meetings',
            label: 'Meetings',
            icon: CalendarDays,
            badge: upcomingMeetings.length
          },
          { id: 'calendar', label: 'Calendar & History', icon: Calendar }
        ]}
      />

      {loading ? (
        <Spinner label="Loading support requests and meetings…" />
      ) : (
        <>
          {/* ---------------- TAB 1: MY SUPPORT REQUESTS ---------------- */}
          {tab === 'requests' && (
            <>
              {user.role === 'student' && (
                <Panel
                  title="Request academic guidance"
                  subtitle="Choose between direct private support with a faculty member or AI-matched concern routing."
                  action={
                    <div className="segmented-control">
                      <button
                        type="button"
                        className={cx(composerMode === 'private' && 'active')}
                        onClick={() => setComposerMode('private')}
                      >
                        Direct Private Request
                      </button>
                      <button
                        type="button"
                        className={cx(composerMode === 'concern' && 'active')}
                        onClick={() => setComposerMode('concern')}
                      >
                        Smart Concern Matcher
                      </button>
                    </div>
                  }
                >
                  {composerMode === 'private' ? (
                    <form className="stack-form" onSubmit={submitPrivateRequest}>
                      <div className="form-grid">
                        <Field label="Select faculty member">
                          <Select
                            required
                            value={reqForm.faculty}
                            onChange={(e) => setReqForm({ ...reqForm, faculty: e.target.value })}
                          >
                            <option value="">Choose faculty</option>
                            {faculty.map((f) => (
                              <option key={f.id || f._id} value={f.id || f._id}>
                                {f.name} · {f.department || 'Faculty'}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Course / subject">
                          <Input
                            required
                            value={reqForm.courseName}
                            onChange={(e) => setReqForm({ ...reqForm, courseName: e.target.value })}
                            placeholder="e.g. Data Structures"
                          />
                        </Field>
                        <Field label="Support category">
                          <Select
                            value={reqForm.category}
                            onChange={(e) => setReqForm({ ...reqForm, category: e.target.value })}
                          >
                            {[
                              'Course difficulty',
                              'Assignment help',
                              'Project guidance',
                              'Research guidance',
                              'Exam preparation',
                              'Academic planning',
                              'Other'
                            ].map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Urgency">
                          <Select
                            value={reqForm.urgency}
                            onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value })}
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                          </Select>
                        </Field>
                        <Field label="Preferred meeting mode">
                          <Select
                            value={reqForm.preferredContact}
                            onChange={(e) => setReqForm({ ...reqForm, preferredContact: e.target.value })}
                          >
                            <option value="either">Either online or in person</option>
                            <option value="online">Online</option>
                            <option value="in_person">In person</option>
                          </Select>
                        </Field>
                        <Field label="Preferred time (optional)">
                          <Input
                            value={reqForm.preferredTime}
                            onChange={(e) => setReqForm({ ...reqForm, preferredTime: e.target.value })}
                            placeholder="e.g. Tuesday 2:00 PM"
                          />
                        </Field>
                      </div>
                      <Field label="Describe your academic problem">
                        <Textarea
                          required
                          rows={4}
                          maxLength={5000}
                          value={reqForm.explanation}
                          onChange={(e) => setReqForm({ ...reqForm, explanation: e.target.value })}
                          placeholder="Explain what concept or assignment you need help with, what you have tried, and any upcoming deadlines…"
                        />
                      </Field>
                      <div className="form-footer">
                        <span className="muted-note">
                          Private: visible only to you and the selected faculty member.
                        </span>
                        <Button type="submit" disabled={busy || !reqForm.faculty}>
                          <Send size={14} /> {busy ? 'Sending…' : 'Send support request'}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="stack-form">
                      <form className="stack-form" onSubmit={submitConcern}>
                        <div className="form-grid">
                          <Field label="Course">
                            <Input
                              required
                              value={concernForm.course}
                              onChange={(e) => setConcernForm({ ...concernForm, course: e.target.value })}
                              placeholder="e.g. Data Structures"
                            />
                          </Field>
                          <Field label="Category">
                            <Select
                              value={concernForm.category}
                              onChange={(e) => setConcernForm({ ...concernForm, category: e.target.value })}
                            >
                              {[
                                'Concept difficulty',
                                'Assignment difficulty',
                                'Weak quiz performance',
                                'Project confusion',
                                'Study planning',
                                'Attendance concern',
                                'Group-work issue'
                              ].map((x) => (
                                <option key={x} value={x}>{x}</option>
                              ))}
                            </Select>
                          </Field>
                          <Field label="Urgency">
                            <Select
                              value={concernForm.urgency}
                              onChange={(e) => setConcernForm({ ...concernForm, urgency: e.target.value })}
                            >
                              <option value="Low">Low</option>
                              <option value="Normal">Normal</option>
                              <option value="High">High</option>
                            </Select>
                          </Field>
                        </div>
                        <Field label="Describe your concern">
                          <Textarea
                            required
                            rows={3}
                            maxLength={3000}
                            value={concernForm.description}
                            onChange={(e) => setConcernForm({ ...concernForm, description: e.target.value })}
                            placeholder="Describe the topic so Compass can detect keywords and recommend faculty…"
                          />
                        </Field>
                        <Button type="submit" disabled={busy}>
                          <Sparkles size={14} /> {busy ? 'Analyzing…' : 'Submit & detect topics'}
                        </Button>
                      </form>

                      {concerns.length > 0 && (
                        <div className="list-stack mt-md">
                          {concerns.map((c) => (
                            <div className="concern-card" key={c._id}>
                              <div className="concern-card-top">
                                <div>
                                  <strong>{c.course}</strong>
                                  <small>{c.category} · {dateOnly(c.createdAt)}</small>
                                </div>
                                <Status>{c.status}</Status>
                              </div>
                              <p>{c.description}</p>
                              <div className="topic-list">
                                {(c.confirmedTopics?.length ? c.confirmedTopics : c.detectedTopics || []).map((t) => (
                                  <span key={t}>{t}</span>
                                ))}
                              </div>
                              <Button size="sm" variant="secondary" onClick={() => findFacultyForConcern(c)}>
                                <Search size={14} /> Find matching faculty
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      {recommendations?.recommendations && (
                        <div className="recommendation-grid mt-md">
                          {recommendations.recommendations.map((r) => (
                            <div className="recommend-card" key={r.faculty.id}>
                              <div className="recommend-top">
                                <b>{r.faculty.name}</b>
                                <div className="match-score">
                                  <b>{r.score}%</b>
                                  <small>match</small>
                                </div>
                              </div>
                              <p>{r.reasons?.join(' · ')}</p>
                              <Button
                                size="sm"
                                disabled={busy}
                                onClick={() => createCaseFromConcern(r.faculty.id)}
                              >
                                Open support case
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </Panel>
              )}

              <div className="content-grid">
                <Panel
                  title={user.role === 'student' ? 'My private support requests' : 'Incoming private requests'}
                  subtitle={`${requests.length} private request(s)`}
                >
                  {requests.length ? (
                    <div className="list-stack">
                      {requests.map((r) => (
                        <div className="case-row" key={r._id}>
                          <div className="row-icon">
                            <LifeBuoy size={16} />
                          </div>
                          <div className="row-main">
                            <strong>{r.courseName} · {r.category}</strong>
                            <small>
                              {user.role === 'student'
                                ? `Faculty: ${r.faculty?.name || 'Faculty'}`
                                : `Student: ${r.student?.name || 'Student'}`}
                              {' · '}Urgency: {statusText(r.urgency)} · {dateOnly(r.createdAt)}
                            </small>
                          </div>
                          <Status>{r.status}</Status>
                          <Button size="sm" variant="secondary" onClick={() => openSupportRequest(r)}>
                            Open
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty
                      title="No private support requests"
                      description="Private guidance requests will appear here."
                      icon={LifeBuoy}
                    />
                  )}
                </Panel>

                <Panel
                  title={user.role === 'student' ? 'My support cases' : 'Support cases'}
                  subtitle={`${cases.length} structured support case(s)`}
                >
                  {cases.length ? (
                    <div className="list-stack">
                      {cases.map((c) => (
                        <div className="case-row" key={c._id}>
                          <div className="row-icon">
                            <FileText size={16} />
                          </div>
                          <div className="row-main">
                            <strong>{c.caseCode} · {c.course || 'Academic Support'}</strong>
                            <small>
                              {user.role === 'student'
                                ? `Faculty: ${c.faculty?.name || 'Assigned'}`
                                : `Student: ${c.student?.name || 'Student'}`}
                              {' · '}Updated {dateOnly(c.updatedAt)}
                            </small>
                          </div>
                          <Status>{c.status}</Status>
                          <Button size="sm" variant="secondary" onClick={() => openSupportCase(c)}>
                            Open
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty
                      title="No support cases"
                      description="Cases opened from concerns will appear here."
                      icon={ClipboardList}
                    />
                  )}
                </Panel>
              </div>
            </>
          )}

          {/* ---------------- TAB 2: FACULTY RESPONSES ---------------- */}
          {tab === 'responses' && (
            <div className="cases-layout">
              <Panel
                title="Requests & cases"
                subtitle={`${requests.length + cases.length} thread(s)`}
                className="case-list-panel"
              >
                {requests.length === 0 && cases.length === 0 ? (
                  <Empty
                    title="No support threads"
                    description="Create or receive a support request to start collaborating."
                  />
                ) : (
                  <div className="case-select-list">
                    {requests.map((r) => (
                      <button
                        type="button"
                        key={r._id}
                        onClick={() => openSupportRequest(r)}
                        className={cx(
                          'case-select',
                          selectedKind === 'request' && selectedRequest?._id === r._id && 'active'
                        )}
                      >
                        <span className="case-select-icon">
                          <LifeBuoy size={16} />
                        </span>
                        <span className="case-select-content">
                          <b>{r.courseName}</b>
                          <small>
                            {user.role === 'student' ? r.faculty?.name : r.student?.name} · {r.category}
                          </small>
                        </span>
                        <Status>{r.status}</Status>
                      </button>
                    ))}
                    {cases.map((c) => (
                      <button
                        type="button"
                        key={c._id}
                        onClick={() => openSupportCase(c)}
                        className={cx(
                          'case-select',
                          selectedKind === 'case' && selectedCase?._id === c._id && 'active'
                        )}
                      >
                        <span className="case-select-icon">
                          <FileText size={16} />
                        </span>
                        <span className="case-select-content">
                          <b>{c.caseCode} · {c.course}</b>
                          <small>{user.role === 'student' ? c.faculty?.name : c.student?.name}</small>
                        </span>
                        <Status>{c.status}</Status>
                      </button>
                    ))}
                  </div>
                )}
              </Panel>

              <div className="case-detail">
                {selectedKind === 'request' && selectedRequest ? (
                  <Panel
                    title={selectedRequest.courseName}
                    subtitle={`${selectedRequest.category} · Urgency: ${statusText(selectedRequest.urgency)}`}
                    action={
                      <div className="btn-row">
                        <Status>{selectedRequest.status}</Status>
                        {user.role === 'student' && (
                          <Button size="sm" onClick={() => jumpToArrangeMeeting()}>
                            <CalendarDays size={14} /> Arrange meeting
                          </Button>
                        )}
                      </div>
                    }
                  >
                    <div className="detail-meta">
                      <div>
                        <small>Student</small>
                        <b>{selectedRequest.student?.name || user.name}</b>
                      </div>
                      <div>
                        <small>Faculty</small>
                        <b>{selectedRequest.faculty?.name || 'Faculty'}</b>
                      </div>
                      <div>
                        <small>Submitted</small>
                        <b>{dateLabel(selectedRequest.createdAt)}</b>
                      </div>
                    </div>

                    <div className="quote-box">
                      <small>PRIVATE ACADEMIC PROBLEM</small>
                      <p>{selectedRequest.explanation}</p>
                    </div>

                    <p className="muted-note">
                      <b>Preferred mode:</b> {statusText(selectedRequest.preferredContact)} ·{' '}
                      <b>Preferred time:</b> {selectedRequest.preferredTime || 'Flexible'}
                    </p>

                    {user.role !== 'student' && (
                      <div className="stack-form mt-md">
                        <Field label="Faculty response">
                          <Textarea
                            rows={3}
                            value={facultyReply}
                            onChange={(e) => setFacultyReply(e.target.value)}
                            placeholder="Write guidance, next steps, or request more details…"
                          />
                        </Field>
                        <div className="btn-row">
                          <Button size="sm" disabled={busy} onClick={() => updateSupportRequestStatus('under_review')}>
                            Under review
                          </Button>
                          <Button size="sm" variant="secondary" disabled={busy} onClick={() => updateSupportRequestStatus('accepted')}>
                            Accept
                          </Button>
                          <Button size="sm" variant="secondary" disabled={busy} onClick={() => updateSupportRequestStatus('more_information_needed')}>
                            Need info
                          </Button>
                          <Button size="sm" disabled={busy} onClick={() => updateSupportRequestStatus('in_progress')}>
                            In progress
                          </Button>
                          <Button size="sm" disabled={busy} onClick={() => updateSupportRequestStatus('resolved')}>
                            Resolve
                          </Button>
                          <Button size="sm" variant="danger" disabled={busy} onClick={() => updateSupportRequestStatus('rejected')}>
                            Decline
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="timeline">
                      <h4>Private conversation</h4>
                      {selectedRequest.facultyResponse && (
                        <div className="timeline-item">
                          <span className="timeline-dot" />
                          <div>
                            <b>Faculty response</b>
                            <p>{selectedRequest.facultyResponse}</p>
                          </div>
                        </div>
                      )}
                      {(selectedRequest.messages || []).map((m, i) => (
                        <div className="timeline-item" key={m._id || i}>
                          <span className="timeline-dot" />
                          <div>
                            <b>{m.sender?.name || m.senderRole}</b>
                            <p>{m.text}</p>
                            <small>{dateLabel(m.createdAt)}</small>
                          </div>
                        </div>
                      ))}
                    </div>

                    {!['resolved', 'closed', 'rejected'].includes(selectedRequest.status) && (
                      <form className="inline-form" onSubmit={sendSupportMessage}>
                        <Field label="Send private message">
                          <Input
                            value={chatMsg}
                            onChange={(e) => setChatMsg(e.target.value)}
                            placeholder="Write a reply…"
                            required
                          />
                        </Field>
                        <Button type="submit" size="sm" disabled={busy}>
                          <Send size={14} /> Send
                        </Button>
                      </form>
                    )}
                  </Panel>
                ) : selectedKind === 'case' && selectedCase ? (
                  <>
                    <Panel
                      title={selectedCase.caseCode}
                      subtitle={`${selectedCase.course} · ${selectedCase.topic || 'Academic support case'}`}
                      action={
                        <div className="btn-row">
                          <Status>{selectedCase.status}</Status>
                          {user.role === 'student' && (
                            <Button size="sm" onClick={() => jumpToArrangeMeeting(selectedCase._id)}>
                              <CalendarDays size={14} /> Arrange meeting
                            </Button>
                          )}
                        </div>
                      }
                    >
                      <div className="detail-meta">
                        <div>
                          <small>Student</small>
                          <b>{selectedCase.student?.name || 'Student'}</b>
                        </div>
                        <div>
                          <small>Faculty</small>
                          <b>{selectedCase.faculty?.name || 'Faculty'}</b>
                        </div>
                        <div>
                          <small>Created</small>
                          <b>{dateOnly(selectedCase.createdAt)}</b>
                        </div>
                      </div>

                      {selectedCase.concern?.description && (
                        <div className="quote-box">
                          <small>ORIGINAL CONCERN</small>
                          <p>{selectedCase.concern.description}</p>
                        </div>
                      )}

                      {user.role !== 'student' && (
                        <div className="case-actions">
                          <Field label="Update case status">
                            <Select
                              value={selectedCase.status}
                              onChange={(e) =>
                                mutateCase(
                                  () => api.patch(`/cases/${selectedCase._id}/status`, { status: e.target.value }),
                                  `Case marked ${e.target.value}.`
                                )
                              }
                            >
                              {['Submitted', 'Under Review', 'Accepted', 'In Progress', 'Resolved', 'Reopened', 'Declined'].map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </Select>
                          </Field>
                          {user.role === 'admin' && (
                            <>
                              <Field label="Reassign faculty">
                                <Select
                                  defaultValue=""
                                  onChange={(e) =>
                                    mutateCase(
                                      () => api.patch(`/cases/${selectedCase._id}/reassign`, { facultyId: e.target.value }),
                                      'Case reassigned.'
                                    )
                                  }
                                >
                                  <option value="" disabled>Choose faculty</option>
                                  {faculty.map((f) => (
                                    <option key={f.id} value={f.id}>{f.name}</option>
                                  ))}
                                </Select>
                              </Field>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  mutateCase(
                                    () =>
                                      api.post(`/cases/${selectedCase._id}/escalate`, {
                                        reason: 'Administrator review requested.'
                                      }),
                                    'Case escalated.'
                                  )
                                }
                              >
                                Escalate
                              </Button>
                            </>
                          )}
                        </div>
                      )}

                      <div className="timeline">
                        <h4>Case timeline</h4>
                        {(selectedCase.events || [])
                          .slice()
                          .reverse()
                          .map((ev, i) => (
                            <div className="timeline-item" key={i}>
                              <span className="timeline-dot" />
                              <div>
                                <b>{ev.action}</b>
                                <p>{ev.detail}</p>
                                <small>{dateLabel(ev.createdAt)}</small>
                              </div>
                            </div>
                          ))}
                      </div>
                    </Panel>

                    <Panel title="Recovery plan & resources" subtitle="Actionable steps and shared links">
                      {selectedCase.tasks?.length ? (
                        <div className="task-list">
                          {selectedCase.tasks.map((t) => (
                            <div className="task-item" key={t._id}>
                              <CheckCircle2 size={17} className="task-check" />
                              <div className="task-body">
                                <b>{t.title}</b>
                                {t.description && <p>{t.description}</p>}
                                <small>Due: {dateOnly(t.dueDate)}</small>
                              </div>
                              {user.role === 'student' ? (
                                <Select
                                  className="task-status"
                                  value={t.status}
                                  onChange={(e) =>
                                    mutateCase(
                                      () =>
                                        api.patch(`/cases/${selectedCase._id}/tasks/${t._id}`, {
                                          status: e.target.value
                                        }),
                                      'Task progress updated.'
                                    )
                                  }
                                >
                                  <option>Not Started</option>
                                  <option>In Progress</option>
                                  <option>Completed</option>
                                </Select>
                              ) : (
                                <Status>{t.status}</Status>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <Empty title="No recovery tasks" description="Faculty can add practical next steps here." />
                      )}

                      {user.role === 'faculty' && (
                        <form
                          className="inline-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            mutateCase(
                              () => api.post(`/cases/${selectedCase._id}/tasks`, caseTask),
                              'Recovery task added.'
                            );
                            setCaseTask({ title: '', description: '', dueDate: '' });
                          }}
                        >
                          <Field label="New recovery task">
                            <Input
                              required
                              value={caseTask.title}
                              onChange={(e) => setCaseTask({ ...caseTask, title: e.target.value })}
                              placeholder="e.g. Complete recursion worksheet"
                            />
                          </Field>
                          <Field label="Due date">
                            <Input
                              type="date"
                              value={caseTask.dueDate}
                              onChange={(e) => setCaseTask({ ...caseTask, dueDate: e.target.value })}
                            />
                          </Field>
                          <Button type="submit" size="sm" disabled={busy}>
                            <Plus size={14} /> Add task
                          </Button>
                        </form>
                      )}

                      {selectedCase.resources?.length > 0 && (
                        <div className="resource-list">
                          {selectedCase.resources.map((r, idx) => (
                            <a key={idx} href={r.url} target="_blank" rel="noreferrer">
                              <ExternalLink size={13} /> {r.title}
                            </a>
                          ))}
                        </div>
                      )}

                      {user.role === 'faculty' && (
                        <form
                          className="inline-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            mutateCase(
                              () => api.post(`/cases/${selectedCase._id}/resources`, caseResource),
                              'Resource added.'
                            );
                            setCaseResource({ title: '', url: '', type: 'Article' });
                          }}
                        >
                          <Field label="Resource title">
                            <Input
                              required
                              value={caseResource.title}
                              onChange={(e) => setCaseResource({ ...caseResource, title: e.target.value })}
                            />
                          </Field>
                          <Field label="URL">
                            <Input
                              type="url"
                              required
                              value={caseResource.url}
                              onChange={(e) => setCaseResource({ ...caseResource, url: e.target.value })}
                              placeholder="https://..."
                            />
                          </Field>
                          <Button type="submit" size="sm" variant="secondary">Add link</Button>
                        </form>
                      )}
                    </Panel>

                    <Panel title="Session summary & private notes" subtitle="Approved guidance record">
                      {selectedCase.sessionSummary?.approved ? (
                        <div className="summary-approved">
                          <div className="approved-mark">
                            <CheckCircle2 size={15} /> Faculty approved
                          </div>
                          <p>{selectedCase.sessionSummary.text}</p>
                          <small>Approved {dateLabel(selectedCase.sessionSummary.approvedAt)}</small>
                        </div>
                      ) : (
                        <Empty title="No approved summary yet" description="Faculty will publish the approved summary after consultation." />
                      )}

                      {user.role === 'faculty' && (
                        <>
                          <form
                            className="stack-form summary-form"
                            onSubmit={(e) => {
                              e.preventDefault();
                              mutateCase(
                                () => api.put(`/cases/${selectedCase._id}/summary`, { text: caseSummary }),
                                'Session summary approved.'
                              );
                            }}
                          >
                            <Field label="Write or update session summary">
                              <Textarea
                                required
                                rows={3}
                                value={caseSummary}
                                onChange={(e) => setCaseSummary(e.target.value)}
                              />
                            </Field>
                            <Button type="submit" size="sm" disabled={busy}>
                              Approve & save summary
                            </Button>
                          </form>
                          <form
                            className="inline-form"
                            onSubmit={(e) => {
                              e.preventDefault();
                              mutateCase(
                                () => api.post(`/cases/${selectedCase._id}/notes`, { text: caseNote }),
                                'Private note saved.'
                              );
                              setCaseNote('');
                            }}
                          >
                            <Field label="Faculty-only private note">
                              <Input
                                required
                                value={caseNote}
                                onChange={(e) => setCaseNote(e.target.value)}
                                placeholder="Visible only to faculty…"
                              />
                            </Field>
                            <Button type="submit" size="sm" variant="secondary">Add note</Button>
                          </form>
                          {selectedCase.privateNotes?.length > 0 && (
                            <div className="private-notes">
                              <b>Private notes</b>
                              {selectedCase.privateNotes.map((n, idx) => (
                                <p key={idx}>{n.text}</p>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </Panel>
                  </>
                ) : (
                  <div className="case-empty">
                    <Empty
                      title="Select a request or support case"
                      description="Choose an item on the left to read faculty responses, send messages, or arrange a meeting."
                      icon={MessageCircle}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- TAB 3: MEETINGS ---------------- */}
          {tab === 'meetings' && (
            <>
              {user.role === 'student' && (
                <div className="content-grid">
                  <Panel
                    title="Request a case consultation meeting"
                    subtitle="Schedule a meeting for an active support case (8:30 AM – 5:30 PM working hours)."
                  >
                    {activeCasesForMeetings.length ? (
                      <form className="stack-form" onSubmit={requestCaseMeeting}>
                        <Field label="Support case">
                          <Select
                            required
                            value={meetingForm.caseId}
                            onChange={(e) => setMeetingForm({ ...meetingForm, caseId: e.target.value })}
                          >
                            <option value="">Select a support case</option>
                            {activeCasesForMeetings.map((c) => (
                              <option key={c._id} value={c._id}>
                                {c.caseCode} · {c.course} ({c.faculty?.name || 'Faculty'})
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <div className="form-grid">
                          <Field label="Date & time">
                            <Input
                              type="datetime-local"
                              required
                              value={meetingForm.startsAt}
                              onChange={(e) => setMeetingForm({ ...meetingForm, startsAt: e.target.value })}
                            />
                          </Field>
                          <Field label="Duration">
                            <Select
                              value={meetingForm.durationMinutes}
                              onChange={(e) =>
                                setMeetingForm({ ...meetingForm, durationMinutes: Number(e.target.value) })
                              }
                            >
                              <option value={30}>30 minutes</option>
                              <option value={45}>45 minutes</option>
                              <option value={60}>60 minutes</option>
                            </Select>
                          </Field>
                          <Field label="Meeting mode">
                            <Select
                              value={meetingForm.meetingType}
                              onChange={(e) => setMeetingForm({ ...meetingForm, meetingType: e.target.value })}
                            >
                              <option value="In-person">In-person</option>
                              <option value="Online">Online</option>
                            </Select>
                          </Field>
                          <Field label="Room or meeting link">
                            <Input
                              value={meetingForm.locationOrLink}
                              onChange={(e) =>
                                setMeetingForm({ ...meetingForm, locationOrLink: e.target.value })
                              }
                              placeholder="Room 403 or Zoom/Meet URL"
                            />
                          </Field>
                        </div>
                        <Button type="submit" disabled={busy}>
                          <CalendarDays size={15} /> {busy ? 'Sending…' : 'Request meeting'}
                        </Button>
                      </form>
                    ) : (
                      <Empty
                        title="No active support cases"
                        description="Book an open faculty consultation slot on the right, or open a support case first."
                        icon={CalendarDays}
                      />
                    )}
                  </Panel>

                  <Panel
                    title="Available counseling slots"
                    subtitle="Open time slots published by faculty members"
                  >
                    {slots.filter((s) => !s.isBooked).length ? (
                      <div className="list-stack">
                        {slots
                          .filter((s) => !s.isBooked)
                          .map((s) => (
                            <div className="case-row" key={s._id}>
                              <div className="row-icon">
                                <Clock3 size={16} />
                              </div>
                              <div className="row-main">
                                <strong>{s.faculty?.name || 'Faculty'}</strong>
                                <small>
                                  {dateOnly(s.date)} · {s.startTime} – {s.endTime}
                                </small>
                              </div>
                              <Button size="sm" onClick={() => setSlotBookingModal(s)}>
                                Book slot
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <Empty
                        title="No open slots right now"
                        description="Use the case meeting form or send a private support request."
                        icon={Clock3}
                      />
                    )}
                  </Panel>
                </div>
              )}

              <Panel
                title="Upcoming & active meetings"
                subtitle={`${upcomingMeetings.length} scheduled meeting(s)`}
              >
                {upcomingMeetings.length ? (
                  <div className="list-stack">
                    {upcomingMeetings.map((m) => (
                      <div className="meeting-card" key={m._id}>
                        <div className="date-tile large">
                          <b>{new Date(m.startsAt).getDate()}</b>
                          <small>{new Date(m.startsAt).toLocaleString([], { month: 'short' })}</small>
                        </div>
                        <div className="row-main">
                          <strong>{m.supportCase?.course || 'Academic Consultation'}</strong>
                          <small>
                            {dateLabel(m.startsAt)} · {m.durationMinutes || 30} min ·{' '}
                            {m.meetingType === 'Online' ? <Video size={12} /> : <MapPin size={12} />}{' '}
                            {m.meetingType}
                          </small>
                          <small>
                            {user.role === 'student'
                              ? `Faculty: ${m.faculty?.name || 'Faculty'}`
                              : `Student: ${m.student?.name || 'Student'}`}
                            {m.locationOrLink ? ` · ${m.locationOrLink}` : ''}
                          </small>
                        </div>
                        <div className="meeting-actions">
                          <Status>{m.status}</Status>
                          <div className="btn-row">
                            {user.role === 'faculty' && m.status === 'Requested' && (
                              <Button size="sm" onClick={() => updateMeetingStatus(m._id, 'Confirmed')}>
                                Confirm
                              </Button>
                            )}
                            {user.role !== 'student' && m.status === 'Confirmed' && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => updateMeetingStatus(m._id, 'Completed')}
                              >
                                Complete
                              </Button>
                            )}
                            {user.role === 'student' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => updateMeetingStatus(m._id, 'Cancelled')}
                              >
                                Cancel
                              </Button>
                            )}
                            {user.role !== 'student' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => updateMeetingStatus(m._id, 'Cancelled')}
                              >
                                Reject / Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty
                    title="No upcoming meetings"
                    description="Requested and confirmed meetings will appear here."
                    icon={CalendarDays}
                  />
                )}
              </Panel>

              {counselingRequests.length > 0 && (
                <Panel
                  title="Slot-based counseling requests"
                  subtitle={`${counselingRequests.length} slot request(s)`}
                >
                  <div className="list-stack">
                    {counselingRequests.map((cr) => (
                      <div className="case-row" key={cr._id}>
                        <div className="row-icon">
                          <CalendarDays size={16} />
                        </div>
                        <div className="row-main">
                          <strong>
                            {user.role === 'student'
                              ? `Faculty: ${cr.faculty?.name || 'Faculty'}`
                              : `Student: ${cr.student?.name || 'Student'}`}
                          </strong>
                          <small>
                            {cr.slot ? `${dateOnly(cr.slot.date)} (${cr.slot.startTime}–${cr.slot.endTime})` : 'Slot'} ·{' '}
                            {cr.reason}
                          </small>
                          {cr.alternativeStartTime && (
                            <small>
                              Suggested reschedule: {dateOnly(cr.alternativeDate)} {cr.alternativeStartTime}–
                              {cr.alternativeEndTime}
                            </small>
                          )}
                        </div>
                        <Status>{cr.status}</Status>
                        {user.role === 'faculty' && cr.status === 'pending' && (
                          <div className="btn-row">
                            <Button
                              size="sm"
                              onClick={() => {
                                api
                                  .patch(`/counseling/requests/${cr._id}`, { status: 'approved' })
                                  .then(() => {
                                    setNotice('Counseling request approved.');
                                    loadAll();
                                  })
                                  .catch((e) => setError(errorMessage(e)));
                              }}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setRescheduleModal(cr);
                                setRescheduleForm({
                                  status: 'alternative_suggested',
                                  facultyResponse: '',
                                  alternativeDate: '',
                                  alternativeStartTime: '',
                                  alternativeEndTime: ''
                                });
                              }}
                            >
                              Reschedule / Respond
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Panel>
              )}
            </>
          )}

          {/* ---------------- TAB 4: CALENDAR & HISTORY ---------------- */}
          {tab === 'calendar' && (
            <>
              <div className="content-grid">
                <Panel
                  title={calendarMonth.toLocaleString([], { month: 'long', year: 'numeric' })}
                  subtitle="Monthly overview of scheduled meetings and open consultation slots"
                  action={
                    <div className="btn-row">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setCalendarMonth(
                            (d) => new Date(d.getFullYear(), d.getMonth() - 1, 1)
                          )
                        }
                      >
                        <ChevronLeft size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setCalendarMonth(
                            (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)
                          )
                        }
                      >
                        <ChevronRight size={14} />
                      </Button>
                    </div>
                  }
                >
                  <div className="calendar-weekdays">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                      <div key={d}>{d}</div>
                    ))}
                  </div>
                  <div className="calendar-grid">
                    {calendarDays.map((cell, idx) =>
                      cell ? (
                        <div
                          key={cell.dateStr}
                          className={cx(
                            'calendar-cell',
                            cell.dateStr === new Date().toISOString().slice(0, 10) && 'today'
                          )}
                        >
                          <span className="calendar-day-num">{cell.day}</span>
                          {cell.dayMeetings.map((m) => (
                            <span key={m._id} className="cal-pill meeting" title={m.supportCase?.course || 'Meeting'}>
                              {new Date(m.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                              {m.status}
                            </span>
                          ))}
                          {cell.daySlots.map((s) => (
                            <span key={s._id} className="cal-pill slot">
                              Slot {s.startTime}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div key={`empty-${idx}`} className="calendar-cell empty-cell" />
                      )
                    )}
                  </div>
                </Panel>

                <Panel
                  title={user.role === 'faculty' ? 'Manage consultation slots' : 'Available slots & class blocks'}
                  subtitle={
                    user.role === 'faculty'
                      ? 'Publish open counseling slots for students'
                      : 'Open slots and published teaching routine hours'
                  }
                >
                  {user.role === 'faculty' && (
                    <form className="stack-form mb-md" onSubmit={addCounselingSlot}>
                      <div className="form-grid">
                        <Field label="Date">
                          <Input
                            type="date"
                            required
                            value={newSlot.date}
                            onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                          />
                        </Field>
                        <Field label="Start time">
                          <Input
                            type="time"
                            required
                            value={newSlot.startTime}
                            onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                          />
                        </Field>
                        <Field label="End time">
                          <Input
                            type="time"
                            required
                            value={newSlot.endTime}
                            onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                          />
                        </Field>
                      </div>
                      <Button type="submit" size="sm" disabled={busy}>
                        <Plus size={14} /> Add slot
                      </Button>
                    </form>
                  )}

                  <div className="list-stack">
                    {slots.map((s) => (
                      <div className="case-row" key={s._id}>
                        <div className="row-main">
                          <strong>{dateOnly(s.date)} · {s.startTime} – {s.endTime}</strong>
                          <small>{s.faculty?.name || 'Faculty'} · {s.isBooked ? 'Booked' : 'Available'}</small>
                        </div>
                        <Badge tone={s.isBooked ? 'amber' : 'green'}>
                          {s.isBooked ? 'Booked' : 'Open'}
                        </Badge>
                        {user.role === 'faculty' && !s.isBooked && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteCounselingSlot(s._id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                    ))}
                    {!slots.length && (
                      <Empty title="No counseling slots" description="Published slots will appear here." icon={Clock3} />
                    )}
                  </div>

                  {routines.length > 0 && (
                    <div className="mt-md">
                      <span className="field-label">Published class blocks (unavailable)</span>
                      <div className="faculty-tags mt-sm">
                        {routines.slice(0, 6).map((rt) => (
                          <span key={rt._id}>
                            {rt.day} {rt.startTime}–{rt.endTime} ({rt.courseCode})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </Panel>
              </div>

              <Panel
                title="Meeting history"
                subtitle={`${pastOrFilteredMeetings.length} record(s)`}
                action={
                  <Select value={historyFilter} onChange={(e) => setHistoryFilter(e.target.value)}>
                    <option value="All">All statuses</option>
                    <option value="Requested">Requested</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </Select>
                }
              >
                {pastOrFilteredMeetings.length ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Course / Case</th>
                          <th>Participant</th>
                          <th>Date & Time</th>
                          <th>Mode</th>
                          <th>Location / Link</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pastOrFilteredMeetings.map((m) => (
                          <tr key={m._id}>
                            <td><b>{m.supportCase?.course || 'Consultation'}</b></td>
                            <td>{user.role === 'student' ? m.faculty?.name : m.student?.name}</td>
                            <td>{dateLabel(m.startsAt)}</td>
                            <td>{m.meetingType}</td>
                            <td>{m.locationOrLink || '—'}</td>
                            <td><Status>{m.status}</Status></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty title="No meetings in history" description="Your meeting history will appear here." />
                )}
              </Panel>
            </>
          )}
        </>
      )}

      {/* Book Slot Modal */}
      <Modal
        open={Boolean(slotBookingModal)}
        onClose={() => setSlotBookingModal(null)}
        eyebrow="COUNSELING SLOT"
        title="Book faculty consultation slot"
        subtitle={
          slotBookingModal
            ? `${slotBookingModal.faculty?.name || 'Faculty'} · ${dateOnly(slotBookingModal.date)} (${slotBookingModal.startTime}–${slotBookingModal.endTime})`
            : ''
        }
      >
        <form className="stack-form" onSubmit={bookCounselingSlot}>
          <Field label="Reason for meeting">
            <Textarea
              rows={3}
              required
              value={slotReason}
              onChange={(e) => setSlotReason(e.target.value)}
              placeholder="Briefly explain what you would like to discuss…"
            />
          </Field>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setSlotBookingModal(null)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Booking…' : 'Confirm booking'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Faculty Reschedule / Respond Modal */}
      <Modal
        open={Boolean(rescheduleModal)}
        onClose={() => setRescheduleModal(null)}
        eyebrow="MEETING RESPONSE"
        title="Respond or suggest reschedule"
        subtitle={`Student: ${rescheduleModal?.student?.name || 'Student'}`}
      >
        <form className="stack-form" onSubmit={respondCounseling}>
          <Field label="Action">
            <Select
              value={rescheduleForm.status}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, status: e.target.value })}
            >
              <option value="approved">Approve slot</option>
              <option value="alternative_suggested">Suggest alternative time (Reschedule)</option>
              <option value="rejected">Decline request</option>
            </Select>
          </Field>
          {rescheduleForm.status === 'alternative_suggested' && (
            <div className="form-grid">
              <Field label="Alternative date">
                <Input
                  type="date"
                  value={rescheduleForm.alternativeDate}
                  onChange={(e) =>
                    setRescheduleForm({ ...rescheduleForm, alternativeDate: e.target.value })
                  }
                />
              </Field>
              <Field label="Start time">
                <Input
                  type="time"
                  value={rescheduleForm.alternativeStartTime}
                  onChange={(e) =>
                    setRescheduleForm({ ...rescheduleForm, alternativeStartTime: e.target.value })
                  }
                />
              </Field>
              <Field label="End time">
                <Input
                  type="time"
                  value={rescheduleForm.alternativeEndTime}
                  onChange={(e) =>
                    setRescheduleForm({ ...rescheduleForm, alternativeEndTime: e.target.value })
                  }
                />
              </Field>
            </div>
          )}
          <Field label="Message to student">
            <Textarea
              rows={3}
              value={rescheduleForm.facultyResponse}
              onChange={(e) =>
                setRescheduleForm({ ...rescheduleForm, facultyResponse: e.target.value })
              }
              placeholder="Optional note or room/meeting link…"
            />
          </Field>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setRescheduleModal(null)}>Cancel</Button>
            <Button type="submit" disabled={busy}>Save response</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
