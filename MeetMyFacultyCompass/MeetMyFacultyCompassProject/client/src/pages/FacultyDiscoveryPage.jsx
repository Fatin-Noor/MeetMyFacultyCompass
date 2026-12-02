import {
  useEffect,
  useMemo,
  useState,
  ArrowRight,
  Avatar,
  Badge,
  BookOpen,
  Button,
  CheckCircle2,
  Clock3,
  Compass,
  Empty,
  Field,
  FlaskConical,
  GraduationCap,
  History,
  Input,
  MessageCircle,
  Modal,
  Network,
  Notice,
  PageTitle,
  Panel,
  Search,
  SearchInput,
  Select,
  Sparkles,
  Spinner,
  Star,
  Status,
  TabBar,
  Textarea,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  Users,
  X,
  api,
  dateOnly,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const EXAMPLE_SEARCHES = [
  'I am struggling with recursion, linked lists, trees and C++ programming.',
  'I need help with SQL joins, database normalization and MongoDB.',
  'I want to understand React components, JavaScript and frontend development.'
];

export default function FacultyDiscoveryPage({ initialTab, navigate }) {
  const { user } = useAuth();
  const [tab, setTab] = useState(initialTab || 'browse');

  // Shared directory + network + courses data
  const [faculty, setFaculty] = useState([]);
  const [requests, setRequests] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Tab 1: Browse Faculty state
  const [q, setQ] = useState('');
  const [department, setDepartment] = useState('All');
  const [expertiseFilter, setExpertiseFilter] = useState('All');
  const [researchFilter, setResearchFilter] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mmf_favorite_faculty') || '[]');
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState([]);
  const [detailFaculty, setDetailFaculty] = useState(null);
  const [connectModalFaculty, setConnectModalFaculty] = useState(null);
  const [connectReason, setConnectReason] = useState('');
  const [connectCourse, setConnectCourse] = useState('');
  const [connectBusy, setConnectBusy] = useState(false);

  // Tab 2: Smart Faculty Search state
  const [smartForm, setSmartForm] = useState({
    searchText: '',
    course: '',
    department: '',
    expertiseFilter: '',
    researchFilter: '',
    availabilityOnly: false
  });
  const [smartResult, setSmartResult] = useState(null);
  const [smartHistory, setSmartHistory] = useState([]);
  const [smartLoading, setSmartLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [supportFaculty, setSupportFaculty] = useState(null);
  const [requestForm, setRequestForm] = useState({
    category: 'Concept difficulty',
    urgency: 'medium',
    preferredContact: 'either',
    preferredTime: ''
  });
  const [requestBusy, setRequestBusy] = useState(false);

  // Tab 3: Explore Courses state
  const [courseQuery, setCourseQuery] = useState('');
  const [courseDept, setCourseDept] = useState('All');
  const [favoriteCourses, setFavoriteCourses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mmf_favorite_courses') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    if (initialTab && ['browse', 'smart', 'courses'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadDirectoryData = async () => {
    setLoading(true);
    setError('');
    try {
      const reqPromise =
        user.role === 'student'
          ? api.get('/network/requests/my').catch(() => ({ data: { requests: [] } }))
          : user.role === 'faculty'
            ? api.get('/network/requests/faculty').catch(() => ({ data: { requests: [] } }))
            : Promise.resolve({ data: { requests: [] } });

      const [facRes, reqRes, routineRes, resRes] = await Promise.all([
        api.get('/faculty'),
        reqPromise,
        api.get('/routines').catch(() => ({ data: { routines: [] } })),
        api.get('/resources').catch(() => ({ data: { resources: [] } }))
      ]);

      setFaculty(facRes.data.faculty || []);
      setRequests(reqRes.data.requests || []);
      setRoutines(routineRes.data.routines || []);
      setResources(resRes.data.resources || []);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const loadSearchHistory = async () => {
    if (user.role !== 'student') return;
    setHistoryLoading(true);
    try {
      const { data } = await api.get('/faculty/smart-search/history');
      setSmartHistory(data.history || []);
    } catch {
      // Optional history
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadDirectoryData();
    loadSearchHistory();
  }, [user.role]);

  const departments = useMemo(
    () => [...new Set(faculty.map((f) => f.department).filter(Boolean))].sort(),
    [faculty]
  );
  const expertiseOptions = useMemo(
    () => [...new Set(faculty.flatMap((f) => f.expertise || []).filter(Boolean))].sort(),
    [faculty]
  );
  const researchOptions = useMemo(
    () => [...new Set(faculty.flatMap((f) => f.researchInterests || []).filter(Boolean))].sort(),
    [faculty]
  );

  const visibleFaculty = useMemo(() => {
    const query = q.trim().toLowerCase();
    return faculty.filter((f) => {
      const id = f.id || f._id;
      if (favoritesOnly && !favorites.includes(id)) return false;
      if (department !== 'All' && f.department !== department) return false;
      if (expertiseFilter !== 'All' && !(f.expertise || []).includes(expertiseFilter)) return false;
      if (researchFilter !== 'All' && !(f.researchInterests || []).includes(researchFilter)) return false;
      if (!query) return true;
      const haystack = [
        f.name,
        f.designation,
        f.department,
        ...(f.expertise || []),
        ...(f.supportTopics || []),
        ...(f.coursesTaught || []),
        ...(f.researchInterests || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [faculty, q, department, expertiseFilter, researchFilter, favoritesOnly, favorites]);

  const toggleFavoriteFaculty = (id) => {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem('mmf_favorite_faculty', JSON.stringify(next));
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-3)));
  };

  const sendConnection = async (event) => {
    event.preventDefault();
    if (!connectModalFaculty) return;
    setConnectBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/network/requests', {
        faculty: connectModalFaculty.id || connectModalFaculty._id,
        courseName: connectCourse,
        reason: connectReason.trim() || 'I would like to connect for academic guidance.'
      });
      setNotice(`Connection request sent to ${connectModalFaculty.name}.`);
      setConnectModalFaculty(null);
      setConnectReason('');
      setConnectCourse('');
      await loadDirectoryData();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setConnectBusy(false);
    }
  };

  const respondConnection = async (id, status) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/network/requests/${id}`, { status });
      setNotice(`Connection request ${status}.`);
      await loadDirectoryData();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  // Tab 2 handlers
  const runSmartSearch = async (event) => {
    event?.preventDefault();
    if (user.role !== 'student') return;
    setError('');
    setNotice('');
    setSmartLoading(true);
    try {
      const { data } = await api.post('/faculty/smart-search', smartForm);
      setSmartResult(data);
      await loadSearchHistory();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSmartLoading(false);
    }
  };

  const rateRecommendation = async (searchId, feedback) => {
    try {
      await api.patch(`/faculty/smart-search/history/${searchId}/feedback`, { feedback });
      setSmartHistory((items) =>
        items.map((item) => (String(item._id) === String(searchId) ? { ...item, feedback } : item))
      );
      setNotice('Recommendation feedback saved.');
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const sendSmartSupportRequest = async (event) => {
    event.preventDefault();
    if (!supportFaculty) return;
    setRequestBusy(true);
    setError('');
    try {
      const fac = supportFaculty.faculty || supportFaculty;
      const matchedCourse = smartForm.course || fac.coursesTaught?.[0] || 'General Academic Support';
      await api.post('/support/requests', {
        faculty: fac.id || fac._id,
        courseName: matchedCourse,
        category: requestForm.category,
        urgency: requestForm.urgency,
        explanation: smartForm.searchText
          ? `Smart Faculty Search request.\nDescription: ${smartForm.searchText}\nMatch score: ${supportFaculty.score || 0}%`
          : `Academic support request initiated from Faculty Discovery.`,
        preferredContact: requestForm.preferredContact,
        preferredTime: requestForm.preferredTime
      });
      setNotice(`Academic support request sent to ${fac.name}.`);
      setSupportFaculty(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRequestBusy(false);
    }
  };

  // Tab 3: Derive Course Directory from real faculty profiles, routines, and resources
  const coursesCatalog = useMemo(() => {
    const map = new Map();
    const ensureCourse = (title, departmentName = '') => {
      const clean = String(title || '').trim();
      if (!clean) return null;
      const key = clean.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          key,
          title: clean,
          code: '',
          department: departmentName || 'General',
          semester: '',
          facultyList: [],
          schedules: [],
          resourceCount: 0
        });
      }
      return map.get(key);
    };

    faculty.forEach((f) => {
      (f.coursesTaught || []).forEach((courseTitle) => {
        const entry = ensureCourse(courseTitle, f.department);
        if (entry && !entry.facultyList.some((x) => (x.id || x._id) === (f.id || f._id))) {
          entry.facultyList.push(f);
        }
      });
    });

    routines.forEach((rt) => {
      const entry = ensureCourse(rt.courseTitle, rt.department);
      if (entry) {
        if (!entry.code && rt.courseCode) entry.code = rt.courseCode;
        if (!entry.semester && rt.semester) entry.semester = rt.semester;
        if (rt.day && rt.startTime) {
          entry.schedules.push(`${rt.day} ${rt.startTime}–${rt.endTime || ''}${rt.classroom ? ` (${rt.classroom})` : ''}`);
        }
        if (rt.faculty && !entry.facultyList.some((x) => (x.id || x._id) === (rt.faculty._id || rt.faculty.id))) {
          entry.facultyList.push({
            id: rt.faculty._id || rt.faculty.id,
            name: rt.faculty.name,
            designation: rt.faculty.designation || 'Faculty',
            department: rt.department
          });
        }
      }
    });

    resources.forEach((res) => {
      const entry = ensureCourse(res.courseName);
      if (entry) {
        entry.resourceCount += 1;
        if (!entry.code && res.courseCode) entry.code = res.courseCode;
        if (!entry.semester && res.semester) entry.semester = res.semester;
      }
    });

    return [...map.values()].sort((a, b) => a.title.localeCompare(b.title));
  }, [faculty, routines, resources]);

  const filteredCourses = useMemo(() => {
    const qLower = courseQuery.trim().toLowerCase();
    return coursesCatalog.filter((c) => {
      if (courseDept !== 'All' && c.department !== courseDept) return false;
      if (!qLower) return true;
      return `${c.title} ${c.code} ${c.department} ${c.facultyList.map((f) => f.name).join(' ')}`
        .toLowerCase()
        .includes(qLower);
    });
  }, [coursesCatalog, courseQuery, courseDept]);

  const toggleFavoriteCourse = (courseKey) => {
    const next = favoriteCourses.includes(courseKey)
      ? favoriteCourses.filter((x) => x !== courseKey)
      : [...favoriteCourses, courseKey];
    setFavoriteCourses(next);
    localStorage.setItem('mmf_favorite_courses', JSON.stringify(next));
  };

  return (
    <>
      <PageTitle
        eyebrow="FACULTY & COURSE DISCOVERY"
        title="Faculty & Courses"
        subtitle="Browse faculty expertise, use AI-assisted matching to find the right mentor, and explore active courses."
        action={
          <span className="smart-ai-badge">
            <Sparkles size={14} /> AI-assisted discovery
          </span>
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'browse', label: 'Browse Faculty', icon: Users, badge: faculty.length },
          { id: 'smart', label: 'Smart Faculty Search', icon: Sparkles },
          { id: 'courses', label: 'Explore Courses', icon: BookOpen, badge: coursesCatalog.length }
        ]}
      />

      {loading ? (
        <Spinner label="Loading faculty and course directory…" />
      ) : (
        <>
          {/* ---------------- TAB 1: BROWSE FACULTY ---------------- */}
          {tab === 'browse' && (
            <>
              <Panel
                title="Faculty directory"
                subtitle={`${visibleFaculty.length} of ${faculty.length} faculty profile(s)`}
                action={
                  <div className="btn-row">
                    <Button
                      size="sm"
                      variant={favoritesOnly ? 'primary' : 'secondary'}
                      onClick={() => setFavoritesOnly((v) => !v)}
                    >
                      <Star size={14} fill={favoritesOnly ? 'currentColor' : 'none'} /> Saved ({favorites.length})
                    </Button>
                  </div>
                }
              >
                <div className="filter-bar">
                  <Field label="Search directory">
                    <SearchInput
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Name, course, expertise or research…"
                    />
                  </Field>
                  <Field label="Department">
                    <Select value={department} onChange={(e) => setDepartment(e.target.value)}>
                      <option value="All">All departments</option>
                      {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Expertise">
                    <Select value={expertiseFilter} onChange={(e) => setExpertiseFilter(e.target.value)}>
                      <option value="All">All expertise</option>
                      {expertiseOptions.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Research interest">
                    <Select value={researchFilter} onChange={(e) => setResearchFilter(e.target.value)}>
                      <option value="All">All research areas</option>
                      {researchOptions.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </Select>
                  </Field>
                </div>

                {visibleFaculty.length ? (
                  <div className="faculty-grid mt-md">
                    {visibleFaculty.map((f) => {
                      const fid = f.id || f._id;
                      const isSaved = favorites.includes(fid);
                      const isCompared = compareIds.includes(fid);
                      return (
                        <article className="faculty-card" key={fid}>
                          <div className="faculty-card-top">
                            <Avatar name={f.name} src={f.profilePicture} size="lg" />
                            <button
                              type="button"
                              className={`icon-btn fav-btn ${isSaved ? 'active' : ''}`}
                              onClick={() => toggleFavoriteFaculty(fid)}
                              title={isSaved ? 'Remove favorite' : 'Save favorite'}
                              aria-label="Toggle favorite faculty"
                            >
                              <Star size={16} fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <h3>{f.name}</h3>
                          <p className="faculty-subtitle">
                            {f.designation || 'Faculty Member'} · {f.department}
                          </p>

                          <div className="faculty-tags">
                            {(f.expertise || []).slice(0, 5).map((tag) => (
                              <span key={tag}>{tag}</span>
                            ))}
                          </div>

                          <div className="faculty-meta-line">
                            <GraduationCap size={14} />
                            <span>
                              <b>Courses:</b> {(f.coursesTaught || []).join(', ') || 'Not listed'}
                            </span>
                          </div>
                          <div className="faculty-meta-line">
                            <FlaskConical size={14} />
                            <span>
                              <b>Research:</b> {(f.researchInterests || []).join(', ') || 'Not listed'}
                            </span>
                          </div>

                          <div className="faculty-card-actions">
                            <Button size="sm" variant="secondary" onClick={() => setDetailFaculty(f)}>
                              View details
                            </Button>
                            {user.role === 'student' && (
                              <>
                                <Button
                                  size="sm"
                                  variant={isCompared ? 'primary' : 'ghost'}
                                  onClick={() => toggleCompare(fid)}
                                >
                                  {isCompared ? 'Comparing' : 'Compare'}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setConnectModalFaculty(f);
                                    setConnectCourse((f.coursesTaught || [])[0] || '');
                                  }}
                                >
                                  <UserPlus size={14} /> Connect
                                </Button>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <Empty
                    title="No matching faculty found"
                    description="Try clearing a filter or searching by a broader keyword."
                    icon={Users}
                  />
                )}
              </Panel>

              {user.role === 'student' && compareIds.length > 0 && (
                <Panel
                  title="Faculty comparison"
                  subtitle={`Comparing ${compareIds.length} selected faculty profile(s)`}
                  action={
                    <Button size="sm" variant="ghost" onClick={() => setCompareIds([])}>
                      Clear comparison
                    </Button>
                  }
                >
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Faculty</th>
                          <th>Department</th>
                          <th>Designation</th>
                          <th>Courses taught</th>
                          <th>Expertise</th>
                          <th>Availability</th>
                        </tr>
                      </thead>
                      <tbody>
                        {faculty
                          .filter((f) => compareIds.includes(f.id || f._id))
                          .map((f) => (
                            <tr key={f.id || f._id}>
                              <td><b>{f.name}</b></td>
                              <td>{f.department}</td>
                              <td>{f.designation || 'Faculty'}</td>
                              <td>{(f.coursesTaught || []).join(', ') || '—'}</td>
                              <td>{(f.expertise || []).join(', ') || '—'}</td>
                              <td>
                                {(f.availability || []).length
                                  ? f.availability.map((a) => `${a.day} ${a.start}-${a.end}`).join(' · ')
                                  : 'Not listed'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              )}

              {user.role !== 'admin' && (
                <Panel
                  title={user.role === 'faculty' ? 'Incoming connection requests' : 'My connection requests'}
                  subtitle={`${requests.length} connection request(s)`}
                >
                  {requests.length ? (
                    <div className="list-stack">
                      {requests.map((r) => (
                        <div className="case-row" key={r._id}>
                          <div className="row-icon">
                            <Network size={16} />
                          </div>
                          <div className="row-main">
                            <strong>
                              {user.role === 'faculty'
                                ? `${r.student?.name || 'Student'} wants to connect`
                                : `Request to ${r.faculty?.name || 'Faculty'}`}
                            </strong>
                            <small>
                              {r.courseName ? `${r.courseName} · ` : ''}
                              {r.reason || 'Academic mentorship request'} · {dateOnly(r.createdAt)}
                            </small>
                            {r.facultyResponse && <small>Response: {r.facultyResponse}</small>}
                          </div>
                          <Status>{r.status}</Status>
                          {user.role === 'faculty' && String(r.status).toLowerCase() === 'pending' && (
                            <div className="btn-row">
                              <Button size="sm" onClick={() => respondConnection(r._id, 'approved')}>
                                Accept
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => respondConnection(r._id, 'rejected')}>
                                Reject
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty
                      title="No connection requests"
                      description="Connection requests between students and faculty will appear here."
                      icon={Network}
                    />
                  )}
                </Panel>
              )}
            </>
          )}

          {/* ---------------- TAB 2: SMART FACULTY SEARCH ---------------- */}
          {tab === 'smart' && (
            <>
              {user.role !== 'student' ? (
                <Panel
                  title="Smart Faculty Search (Student Discovery Tool)"
                  subtitle="AI-assisted natural-language matching is scoped to student accounts."
                >
                  <Empty
                    title="Student-only matching endpoint"
                    description="Faculty and administrator accounts can browse all faculty profiles and expertise in the Browse Faculty tab."
                    icon={Sparkles}
                    action={
                      <Button variant="secondary" onClick={() => setTab('browse')}>
                        Go to Browse Faculty
                      </Button>
                    }
                  />
                </Panel>
              ) : (
                <>
                  <Panel
                    title="Describe your academic need"
                    subtitle="Explain what you are working on in natural language. Compass compares your topics, course, and filters against faculty profiles."
                    action={
                      <span className="smart-ai-badge">
                        <Sparkles size={14} /> Explainable AI matching
                      </span>
                    }
                  >
                    <form className="smart-search-form" onSubmit={runSmartSearch}>
                      <Field label="What do you need help with?">
                        <Textarea
                          rows={4}
                          maxLength={3000}
                          required
                          minLength={8}
                          value={smartForm.searchText}
                          onChange={(e) => setSmartForm({ ...smartForm, searchText: e.target.value })}
                          placeholder="Example: I am struggling with recursion, linked lists, trees and C++ programming. I need someone who can walk through practical examples."
                        />
                      </Field>

                      <div className="smart-filter-grid">
                        <Field label="Course filter">
                          <Input
                            value={smartForm.course}
                            onChange={(e) => setSmartForm({ ...smartForm, course: e.target.value })}
                            placeholder="e.g. Data Structures"
                          />
                        </Field>
                        <Field label="Department filter">
                          <Select
                            value={smartForm.department}
                            onChange={(e) => setSmartForm({ ...smartForm, department: e.target.value })}
                          >
                            <option value="">All departments</option>
                            {departments.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Expertise filter">
                          <Select
                            value={smartForm.expertiseFilter}
                            onChange={(e) => setSmartForm({ ...smartForm, expertiseFilter: e.target.value })}
                          >
                            <option value="">Any expertise</option>
                            {expertiseOptions.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Research area filter">
                          <Select
                            value={smartForm.researchFilter}
                            onChange={(e) => setSmartForm({ ...smartForm, researchFilter: e.target.value })}
                          >
                            <option value="">Any research area</option>
                            {researchOptions.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </Select>
                        </Field>
                      </div>

                      <label className="smart-availability-filter">
                        <input
                          type="checkbox"
                          checked={smartForm.availabilityOnly}
                          onChange={(e) => setSmartForm({ ...smartForm, availabilityOnly: e.target.checked })}
                        />
                        <span>Only show faculty with consultation availability listed</span>
                      </label>

                      <div className="smart-form-bottom">
                        <span>{smartForm.searchText.length}/3000 characters</span>
                        <Button type="submit" disabled={smartLoading || smartForm.searchText.trim().length < 8}>
                          <Search size={15} />
                          {smartLoading ? 'Finding matches…' : 'Find matching faculty'}
                        </Button>
                      </div>
                    </form>

                    <div className="smart-examples">
                      <span>Try an example:</span>
                      {EXAMPLE_SEARCHES.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => setSmartForm({ ...smartForm, searchText: example })}
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </Panel>

                  {smartLoading && (
                    <Panel>
                      <Spinner label="Analyzing topics and ranking faculty profiles…" />
                    </Panel>
                  )}

                  {smartResult && !smartLoading && (
                    <Panel
                      title="Recommended faculty matches"
                      subtitle={`${smartResult.total} faculty match(es), ranked by explainable profile relevance.`}
                      action={<Badge tone="violet">Sorted by match %</Badge>}
                    >
                      {smartResult.detectedTopics?.length > 0 && (
                        <div className="smart-detected-topics">
                          <b>Topics detected:</b>
                          {smartResult.detectedTopics.map((topic) => (
                            <span key={topic}>{topic}</span>
                          ))}
                        </div>
                      )}

                      <div className="smart-method-note">
                        <Sparkles size={15} />
                        <span>{smartResult.matchingMethod}</span>
                      </div>

                      {smartResult.recommendations?.length ? (
                        <div className="smart-results-grid">
                          {smartResult.recommendations.map((item) => {
                            const fac = item.faculty || {};
                            const tags = [...(fac.expertise || []), ...(fac.supportTopics || [])];
                            return (
                              <article className="smart-match-card" key={fac.id || fac._id}>
                                <div className="smart-match-head">
                                  <Avatar name={fac.name} src={fac.profilePicture} size="md" />
                                  <div className="smart-match-score">
                                    <strong>{item.score}%</strong>
                                    <span>match</span>
                                  </div>
                                </div>

                                <div className="smart-faculty-name">{fac.name}</div>
                                <div className="smart-faculty-role">
                                  {fac.designation || 'Faculty member'} · {fac.department || 'Department unset'}
                                </div>

                                <div className="smart-tags">
                                  {tags.slice(0, 6).map((tag) => (
                                    <span key={tag}>{tag}</span>
                                  ))}
                                </div>

                                <div className="smart-match-section">
                                  <b><GraduationCap size={14} /> Courses taught</b>
                                  <p>{(fac.coursesTaught || []).join(', ') || 'No courses listed yet.'}</p>
                                </div>

                                <div className="smart-match-section">
                                  <b><FlaskConical size={14} /> Research interests</b>
                                  <p>{(fac.researchInterests || []).join(', ') || 'No research interests listed yet.'}</p>
                                </div>

                                <div className="smart-reasons">
                                  <b>Why this faculty member matches</b>
                                  {(item.reasons || []).map((reason) => (
                                    <div key={reason}>
                                      <span>✓</span>
                                      <span>{reason}</span>
                                    </div>
                                  ))}
                                </div>

                                {item.matchingTopics?.length > 0 && (
                                  <div className="smart-topic-match">
                                    Matched topics: {item.matchingTopics.join(' · ')}
                                  </div>
                                )}

                                <div className="smart-card-actions">
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setSupportFaculty(item);
                                      setRequestForm({
                                        category: 'Concept difficulty',
                                        urgency: 'medium',
                                        preferredContact: 'either',
                                        preferredTime: ''
                                      });
                                    }}
                                  >
                                    Request academic support <ArrowRight size={14} />
                                  </Button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <Empty
                          title="No close matches found"
                          description="Try broadening your filters or adding course names and technical keywords."
                        />
                      )}

                      {smartResult.searchId && (
                        <div className="smart-result-feedback">
                          <span>Were these recommendations helpful?</span>
                          <button type="button" onClick={() => rateRecommendation(smartResult.searchId, 'helpful')}>
                            <ThumbsUp size={14} /> Helpful
                          </button>
                          <button type="button" onClick={() => rateRecommendation(smartResult.searchId, 'not_helpful')}>
                            <ThumbsDown size={14} /> Not helpful
                          </button>
                        </div>
                      )}
                    </Panel>
                  )}

                  <Panel
                    title="Search history"
                    subtitle="Revisit and replay previous faculty searches"
                    action={
                      <span className="smart-history-count">
                        <History size={14} /> {smartHistory.length} saved
                      </span>
                    }
                  >
                    {historyLoading ? (
                      <Spinner label="Loading search history…" />
                    ) : smartHistory.length ? (
                      <div className="smart-history-list">
                        {smartHistory.map((item) => (
                          <div className="smart-history-row" key={item._id}>
                            <div className="smart-history-copy">
                              <b>{item.searchText}</b>
                              <small>
                                <Clock3 size={12} /> {new Date(item.createdAt).toLocaleString()} ·{' '}
                                {(item.detectedTopics || []).join(', ') || 'General search'}
                              </small>
                            </div>
                            <div className="smart-history-actions">
                              {item.feedback && (
                                <Badge tone={item.feedback === 'helpful' ? 'green' : 'neutral'}>
                                  {item.feedback === 'helpful' ? 'Helpful' : 'Not helpful'}
                                </Badge>
                              )}
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setSmartForm({
                                    searchText: item.searchText,
                                    course: item.course || '',
                                    department: item.department || '',
                                    expertiseFilter: item.expertiseFilter || '',
                                    researchFilter: item.researchFilter || '',
                                    availabilityOnly: Boolean(item.availabilityOnly)
                                  });
                                  setSmartResult(null);
                                  setNotice('Loaded previous search. Click "Find matching faculty" to run.');
                                }}
                              >
                                Use search again
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Empty
                        title="No previous searches"
                        description="Your natural-language searches will be saved here for quick reuse."
                      />
                    )}
                  </Panel>
                </>
              )}
            </>
          )}

          {/* ---------------- TAB 3: EXPLORE COURSES ---------------- */}
          {tab === 'courses' && (
            <Panel
              title="Course directory"
              subtitle={`${filteredCourses.length} course(s) aggregated from faculty profiles, routines, and resources`}
            >
              <div className="filter-bar">
                <Field label="Search courses">
                  <SearchInput
                    value={courseQuery}
                    onChange={(e) => setCourseQuery(e.target.value)}
                    placeholder="Course title, code, or instructor…"
                  />
                </Field>
                <Field label="Department">
                  <Select value={courseDept} onChange={(e) => setCourseDept(e.target.value)}>
                    <option value="All">All departments</option>
                    {[...new Set(coursesCatalog.map((c) => c.department).filter(Boolean))].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </Select>
                </Field>
              </div>

              {filteredCourses.length ? (
                <div className="faculty-grid mt-md">
                  {filteredCourses.map((c) => {
                    const isFav = favoriteCourses.includes(c.key);
                    return (
                      <article className="faculty-card" key={c.key}>
                        <div className="faculty-card-top">
                          <div className="row-icon">
                            <BookOpen size={18} />
                          </div>
                          <button
                            type="button"
                            className={`icon-btn fav-btn ${isFav ? 'active' : ''}`}
                            onClick={() => toggleFavoriteCourse(c.key)}
                            title={isFav ? 'Remove favorite course' : 'Favorite course'}
                            aria-label="Toggle favorite course"
                          >
                            <Star size={16} fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <h3>{c.title}</h3>
                        <p className="faculty-subtitle">
                          {c.code ? `${c.code} · ` : ''}{c.department}{c.semester ? ` · ${c.semester}` : ''}
                        </p>

                        <div className="faculty-meta-line">
                          <Users size={14} />
                          <span>
                            <b>Faculty:</b>{' '}
                            {c.facultyList.map((f) => f.name).join(', ') || 'Faculty unassigned'}
                          </span>
                        </div>
                        <div className="faculty-meta-line">
                          <BookOpen size={14} />
                          <span>
                            <b>Learning materials:</b> {c.resourceCount} in Learning Hub
                          </span>
                        </div>

                        <div className="faculty-card-actions">
                          <Button size="sm" variant="secondary" onClick={() => setSelectedCourse(c)}>
                            Course details
                          </Button>
                          <Button
                            size="sm"
                            onClick={() =>
                              navigate({ page: 'learning', tab: 'resources', context: { course: c.title } })
                            }
                          >
                            Resources <ArrowRight size={13} />
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <Empty
                  title="No courses match your search"
                  description="Try clearing the department filter or searching another keyword."
                  icon={BookOpen}
                />
              )}
            </Panel>
          )}
        </>
      )}

      {/* Faculty Detail Modal */}
      <Modal
        open={Boolean(detailFaculty)}
        onClose={() => setDetailFaculty(null)}
        eyebrow="FACULTY PROFILE"
        title={detailFaculty?.name}
        subtitle={`${detailFaculty?.designation || 'Faculty Member'} · ${detailFaculty?.department || ''}`}
      >
        {detailFaculty && (
          <div className="stack-form">
            <div className="detail-meta">
              <div>
                <small>Email</small>
                <b>{detailFaculty.email}</b>
              </div>
              <div>
                <small>Department</small>
                <b>{detailFaculty.department || 'Not listed'}</b>
              </div>
              <div>
                <small>Support Preference</small>
                <b>{detailFaculty.supportPreference || 'Any'}</b>
              </div>
            </div>

            <div>
              <span className="field-label">Courses taught</span>
              <p className="modal-text">{(detailFaculty.coursesTaught || []).join(', ') || 'Not listed'}</p>
            </div>
            <div>
              <span className="field-label">Expertise & support topics</span>
              <div className="faculty-tags">
                {(detailFaculty.expertise || []).concat(detailFaculty.supportTopics || []).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <div>
              <span className="field-label">Research interests</span>
              <p className="modal-text">{(detailFaculty.researchInterests || []).join(', ') || 'Not listed'}</p>
            </div>
            <div>
              <span className="field-label">Academic qualifications</span>
              <p className="modal-text">{(detailFaculty.academicQualifications || []).join(', ') || 'Not listed'}</p>
            </div>
            <div>
              <span className="field-label">Consultation availability</span>
              <p className="modal-text">
                {(detailFaculty.availability || []).length
                  ? detailFaculty.availability.map((a) => `${a.day}: ${a.start} – ${a.end}`).join(' · ')
                  : 'No recurring availability listed'}
              </p>
            </div>

            {user.role === 'student' && (
              <div className="modal-actions">
                <Button
                  variant="secondary"
                  onClick={() => {
                    const target = detailFaculty;
                    setDetailFaculty(null);
                    setConnectModalFaculty(target);
                  }}
                >
                  <UserPlus size={14} /> Request connection
                </Button>
                <Button
                  onClick={() => {
                    const target = detailFaculty;
                    setDetailFaculty(null);
                    setSupportFaculty({ faculty: target, score: null });
                  }}
                >
                  Request academic support <ArrowRight size={14} />
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Connection Request Modal */}
      <Modal
        open={Boolean(connectModalFaculty)}
        onClose={() => setConnectModalFaculty(null)}
        eyebrow="FACULTY NETWORK"
        title={`Connect with ${connectModalFaculty?.name}`}
        subtitle={connectModalFaculty?.department}
      >
        <form className="stack-form" onSubmit={sendConnection}>
          <Field label="Related course (optional)">
            <Input
              value={connectCourse}
              onChange={(e) => setConnectCourse(e.target.value)}
              placeholder="e.g. Data Structures"
            />
          </Field>
          <Field label="Reason for connecting">
            <Textarea
              rows={3}
              required
              value={connectReason}
              onChange={(e) => setConnectReason(e.target.value)}
              placeholder="Briefly explain what guidance or mentorship you are looking for…"
            />
          </Field>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setConnectModalFaculty(null)}>Cancel</Button>
            <Button type="submit" disabled={connectBusy}>
              {connectBusy ? 'Sending…' : 'Send connection request'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Smart Support Request Modal */}
      <Modal
        open={Boolean(supportFaculty)}
        onClose={() => setSupportFaculty(null)}
        eyebrow="ACADEMIC SUPPORT"
        title={`Request help from ${(supportFaculty?.faculty || supportFaculty)?.name}`}
        subtitle={supportFaculty?.score ? `${supportFaculty.score}% profile match` : 'Private academic support'}
      >
        <form className="stack-form" onSubmit={sendSmartSupportRequest}>
          <Field label="Support category">
            <Select
              value={requestForm.category}
              onChange={(e) => setRequestForm({ ...requestForm, category: e.target.value })}
            >
              <option>Concept difficulty</option>
              <option>Programming help</option>
              <option>Assignment support</option>
              <option>Project guidance</option>
              <option>Exam preparation</option>
            </Select>
          </Field>
          <div className="form-grid">
            <Field label="Urgency">
              <Select
                value={requestForm.urgency}
                onChange={(e) => setRequestForm({ ...requestForm, urgency: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Preferred contact">
              <Select
                value={requestForm.preferredContact}
                onChange={(e) => setRequestForm({ ...requestForm, preferredContact: e.target.value })}
              >
                <option value="either">Either</option>
                <option value="online">Online</option>
                <option value="in_person">In person</option>
              </Select>
            </Field>
          </div>
          <Field label="Preferred meeting time (optional)">
            <Input
              value={requestForm.preferredTime}
              onChange={(e) => setRequestForm({ ...requestForm, preferredTime: e.target.value })}
              placeholder="e.g. Sunday after 2:00 PM"
            />
          </Field>
          {smartForm.searchText && (
            <div className="smart-request-context">
              <b>Your search description will be attached:</b>
              <p>{smartForm.searchText}</p>
            </div>
          )}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setSupportFaculty(null)}>Cancel</Button>
            <Button type="submit" disabled={requestBusy}>
              {requestBusy ? 'Sending…' : 'Send support request'} <ArrowRight size={14} />
            </Button>
          </div>
        </form>
      </Modal>

      {/* Course Detail Modal */}
      <Modal
        open={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        eyebrow="COURSE DETAILS"
        title={selectedCourse?.title}
        subtitle={`${selectedCourse?.code ? `${selectedCourse.code} · ` : ''}${selectedCourse?.department || ''}`}
      >
        {selectedCourse && (
          <div className="stack-form">
            <div className="detail-meta">
              <div>
                <small>Course Code</small>
                <b>{selectedCourse.code || 'Not specified'}</b>
              </div>
              <div>
                <small>Semester</small>
                <b>{selectedCourse.semester || 'Active'}</b>
              </div>
              <div>
                <small>Resources</small>
                <b>{selectedCourse.resourceCount} materials</b>
              </div>
            </div>
            <div>
              <span className="field-label">Associated faculty</span>
              <div className="list-stack mt-sm">
                {selectedCourse.facultyList.length ? (
                  selectedCourse.facultyList.map((f) => (
                    <div key={f.id || f._id || f.name} className="case-row">
                      <Avatar name={f.name} size="sm" />
                      <div className="row-main">
                        <strong>{f.name}</strong>
                        <small>{f.designation || 'Faculty'} · {f.department || selectedCourse.department}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="muted-note">No faculty currently mapped to this course.</p>
                )}
              </div>
            </div>
            {selectedCourse.schedules.length > 0 && (
              <div>
                <span className="field-label">Routine schedule</span>
                <div className="faculty-tags">
                  {selectedCourse.schedules.map((s, idx) => (
                    <span key={idx}>{s}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setSelectedCourse(null)}>Close</Button>
              <Button
                onClick={() => {
                  const title = selectedCourse.title;
                  setSelectedCourse(null);
                  navigate({ page: 'learning', tab: 'resources', context: { course: title } });
                }}
              >
                Explore course resources <ArrowRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
