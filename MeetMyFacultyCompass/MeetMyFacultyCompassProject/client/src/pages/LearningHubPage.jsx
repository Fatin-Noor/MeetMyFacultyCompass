import {
  useEffect,
  useMemo,
  useState,
  Badge,
  BookMarked,
  BookOpen,
  Bookmark,
  Button,
  Clock3,
  Download,
  Empty,
  ExternalLink,
  Eye,
  Field,
  FileText,
  Input,
  Lock,
  Modal,
  Notice,
  PageTitle,
  Panel,
  Plus,
  Search,
  SearchInput,
  Select,
  Sparkles,
  Spinner,
  Status,
  TabBar,
  Textarea,
  Trash2,
  api,
  dateOnly,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const CATEGORIES = [
  'Lecture Notes',
  'Assignment Materials',
  'Presentation Slides',
  'Question Papers',
  'Research Papers',
  'Reference Books',
  'Programming Resources',
  'Video Tutorials',
  'Other'
];

const SMART_EXAMPLES = [
  'How can I understand recursion?',
  'Explain database normalization and SQL joins',
  'How does React useState work?'
];

export default function LearningHubPage({ initialTab, routeContext }) {
  const { user } = useAuth();
  const [tab, setTab] = useState(initialTab || 'resources');

  const [resources, setResources] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Filters
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('All');
  const [course, setCourse] = useState(routeContext?.course || 'All');

  // Faculty publish / edit modal
  const [publishOpen, setPublishOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    courseName: '',
    courseCode: '',
    semester: '',
    resourceType: 'Lecture Notes',
    resourceUrl: '',
    description: '',
    isRestricted: false
  });
  const [busy, setBusy] = useState(false);

  // Preview modal
  const [previewItem, setPreviewItem] = useState(null);

  // Smart Course Help state
  const [smartQuery, setSmartQuery] = useState('');
  const [smartCourse, setSmartCourse] = useState(routeContext?.course || '');
  const [smartData, setSmartData] = useState(null);
  const [smartBusy, setSmartBusy] = useState(false);

  // Bookmarks & Recently Viewed (persisted in localStorage)
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mmf_resource_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [recentViewed, setRecentViewed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mmf_recent_resources') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialTab && ['resources', 'smart', 'bookmarks', 'recent'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (routeContext?.course) {
      setCourse(routeContext.course);
      setSmartCourse(routeContext.course);
    }
  }, [routeContext]);

  const loadResources = async () => {
    setLoading(true);
    setError('');
    try {
      const accessPromise =
        user.role === 'faculty'
          ? api.get('/resource-access-requests/faculty').catch(() => ({ data: { requests: [] } }))
          : user.role === 'student'
            ? api.get('/resource-access-requests/my').catch(() => ({ data: { requests: [] } }))
            : Promise.resolve({ data: { requests: [] } });

      const [resRes, reqRes] = await Promise.all([api.get('/resources'), accessPromise]);
      setResources(resRes.data.resources || []);
      setAccessRequests(reqRes.data.requests || []);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, [user.role]);

  const courses = useMemo(
    () => [...new Set(resources.map((r) => r.courseName).filter(Boolean))].sort(),
    [resources]
  );

  const availableCategories = useMemo(
    () => [...new Set([...CATEGORIES, ...resources.map((r) => r.resourceType).filter(Boolean)])],
    [resources]
  );

  const filteredResources = useMemo(() => {
    const query = q.trim().toLowerCase();
    return resources.filter((r) => {
      if (category !== 'All' && r.resourceType !== category) return false;
      if (course !== 'All' && r.courseName !== course) return false;
      if (!query) return true;
      return `${r.title} ${r.courseName} ${r.courseCode} ${r.semester} ${r.description} ${r.resourceType}`
        .toLowerCase()
        .includes(query);
    });
  }, [resources, q, category, course]);

  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id) ? bookmarks.filter((x) => x !== id) : [...bookmarks, id];
    setBookmarks(next);
    localStorage.setItem('mmf_resource_bookmarks', JSON.stringify(next));
  };

  const recordRecent = (item) => {
    const entry = {
      id: item._id || item.id,
      title: item.title,
      courseName: item.courseName || 'General',
      resourceType: item.resourceType || 'Resource',
      url: item.resourceUrl || item.url || '',
      description: item.description || '',
      facultyName: item.faculty?.name || item.faculty || 'Faculty',
      viewedAt: new Date().toISOString()
    };
    setRecentViewed((prev) => {
      const next = [entry, ...prev.filter((x) => String(x.id) !== String(entry.id))].slice(0, 20);
      localStorage.setItem('mmf_recent_resources', JSON.stringify(next));
      return next;
    });
  };

  const openMaterial = (item) => {
    recordRecent(item);
    const targetUrl = item.resourceUrl || item.url;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const saveResource = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (editingId) {
        await api.patch(`/resources/${editingId}`, form);
        setNotice('Resource updated successfully.');
      } else {
        await api.post('/resources', form);
        setNotice('Resource published successfully.');
      }
      setForm({
        title: '',
        courseName: '',
        courseCode: '',
        semester: '',
        resourceType: 'Lecture Notes',
        resourceUrl: '',
        description: '',
        isRestricted: false
      });
      setEditingId(null);
      setPublishOpen(false);
      await loadResources();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteResource = async (id) => {
    if (!window.confirm('Delete this learning resource?')) return;
    try {
      await api.delete(`/resources/${id}`);
      setNotice('Resource removed.');
      await loadResources();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleAccessDecision = async (reqId, status) => {
    try {
      await api.patch(`/resource-access-requests/${reqId}`, { status });
      setNotice(`Resource access request ${status}.`);
      await loadResources();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const runSmartCourseHelp = async (e) => {
    e.preventDefault();
    setSmartBusy(true);
    setError('');
    try {
      if (user.role === 'student') {
        const { data } = await api.post('/smart-course/search', {
          query: smartQuery,
          course: smartCourse
        });
        setSmartData(data);
      } else {
        // Fallback local ranking on visible resources for faculty/admin preview since backend endpoint is student-only
        const qWords = smartQuery.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
        const ranked = resources
          .filter((r) => !smartCourse || (r.courseName || '').toLowerCase().includes(smartCourse.toLowerCase()))
          .map((r) => {
            const hay = `${r.title} ${r.description} ${r.courseName} ${r.resourceType}`.toLowerCase();
            const hits = qWords.filter((w) => hay.includes(w));
            return {
              id: r._id,
              title: r.title,
              description: r.description || '',
              courseName: r.courseName || '',
              resourceType: r.resourceType || 'Learning material',
              url: r.resourceUrl,
              source: 'Faculty Resource Hub',
              faculty: r.faculty?.name || 'Faculty',
              score: hits.length * 15
            };
          })
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score);
        setSmartData({
          query: smartQuery,
          course: smartCourse,
          detectedTopics: qWords.slice(0, 5),
          total: ranked.length,
          method: 'Preview search across Faculty Resource Hub materials.',
          recommendations: ranked
        });
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSmartBusy(false);
    }
  };

  const bookmarkedResources = useMemo(
    () => resources.filter((r) => bookmarks.includes(r._id)),
    [resources, bookmarks]
  );

  return (
    <>
      <PageTitle
        eyebrow="LEARNING HUB"
        title="Learning Hub"
        subtitle="Access course materials, lecture notes, recorded lectures, and AI-assisted Smart Course Help."
        action={
          user.role === 'faculty' ? (
            <Button
              onClick={() => {
                setEditingId(null);
                setForm({
                  title: '',
                  courseName: '',
                  courseCode: '',
                  semester: '',
                  resourceType: 'Lecture Notes',
                  resourceUrl: '',
                  description: '',
                  isRestricted: false
                });
                setPublishOpen(true);
              }}
            >
              <Plus size={15} /> Publish Resource
            </Button>
          ) : (
            <span className="smart-ai-badge">
              <Sparkles size={14} /> Smart Course Help
            </span>
          )
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'resources', label: 'All Resources', icon: BookMarked, badge: resources.length },
          { id: 'smart', label: 'Smart Course Help', icon: Sparkles },
          { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, badge: bookmarkedResources.length },
          { id: 'recent', label: 'Recently Viewed', icon: Clock3, badge: recentViewed.length }
        ]}
      />

      {loading && tab === 'resources' ? (
        <Spinner label="Loading learning resources…" />
      ) : (
        <>
          {/* ---------------- TAB 1: ALL RESOURCES ---------------- */}
          {tab === 'resources' && (
            <>
              <Panel
                title="Course materials & study resources"
                subtitle={`${filteredResources.length} resource(s) available`}
              >
                <div className="filter-bar">
                  <Field label="Search materials">
                    <SearchInput
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Title, course code, topic or keyword…"
                    />
                  </Field>
                  <Field label="Category">
                    <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="All">All categories</option>
                      {availableCategories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Course">
                    <Select value={course} onChange={(e) => setCourse(e.target.value)}>
                      <option value="All">All courses</option>
                      {courses.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </Field>
                </div>

                {filteredResources.length ? (
                  <div className="resource-grid mt-md">
                    {filteredResources.map((r) => {
                      const isSaved = bookmarks.includes(r._id);
                      const isOwner =
                        user.role === 'faculty' && String(r.faculty?._id || r.faculty) === String(user.id);
                      return (
                        <article className="resource-card" key={r._id}>
                          <div className="resource-card-head">
                            <div className="row-icon">
                              <FileText size={18} />
                            </div>
                            <div className="resource-badges">
                              <Badge tone="blue">{r.resourceType || 'Resource'}</Badge>
                              {r.isRestricted && (
                                <Badge tone="amber">
                                  <Lock size={11} /> Restricted
                                </Badge>
                              )}
                            </div>
                          </div>

                          <h3>{r.title}</h3>
                          <small className="resource-meta">
                            {r.courseName || 'General'} {r.courseCode ? `(${r.courseCode})` : ''}
                            {r.semester ? ` · ${r.semester}` : ''}
                          </small>
                          <p className="resource-desc">{r.description || 'No description provided.'}</p>

                          <div className="resource-footer">
                            <small>
                              By {r.faculty?.name || 'Faculty'} · {dateOnly(r.createdAt)}
                            </small>
                            <div className="btn-row">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  recordRecent(r);
                                  setPreviewItem(r);
                                }}
                                title="Preview details"
                              >
                                <Eye size={14} /> Preview
                              </Button>
                              <Button
                                size="sm"
                                variant={isSaved ? 'primary' : 'secondary'}
                                onClick={() => toggleBookmark(r._id)}
                              >
                                <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                                {isSaved ? 'Saved' : 'Save'}
                              </Button>
                              <Button size="sm" onClick={() => openMaterial(r)}>
                                <Download size={14} /> Open
                              </Button>
                              {isOwner && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => {
                                      setEditingId(r._id);
                                      setForm({
                                        title: r.title || '',
                                        courseName: r.courseName || '',
                                        courseCode: r.courseCode || '',
                                        semester: r.semester || '',
                                        resourceType: r.resourceType || 'Lecture Notes',
                                        resourceUrl: r.resourceUrl || '',
                                        description: r.description || '',
                                        isRestricted: Boolean(r.isRestricted)
                                      });
                                      setPublishOpen(true);
                                    }}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() => deleteResource(r._id)}
                                    title="Delete resource"
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <Empty
                    title="No resources match your filters"
                    description="Try clearing the course or category filter, or search with another keyword."
                    icon={BookOpen}
                  />
                )}
              </Panel>

              {accessRequests.length > 0 && (
                <Panel
                  title={
                    user.role === 'faculty'
                      ? 'Restricted resource access requests'
                      : 'My restricted resource requests'
                  }
                  subtitle={`${accessRequests.length} request(s)`}
                >
                  <div className="list-stack">
                    {accessRequests.map((req) => (
                      <div className="case-row" key={req._id}>
                        <div className="row-icon">
                          <Lock size={16} />
                        </div>
                        <div className="row-main">
                          <strong>{req.resource?.title || 'Restricted Resource'}</strong>
                          <small>
                            {user.role === 'faculty'
                              ? `Requested by ${req.student?.name || 'Student'} (${req.studentId || req.department || ''})`
                              : `Course: ${req.resource?.courseName || 'General'}`}
                            {' · '}
                            {dateOnly(req.createdAt)}
                          </small>
                        </div>
                        <Status>{req.status}</Status>
                        {user.role === 'faculty' && req.status === 'pending' && (
                          <div className="btn-row">
                            <Button size="sm" onClick={() => handleAccessDecision(req._id, 'approved')}>
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleAccessDecision(req._id, 'rejected')}
                            >
                              Reject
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

          {/* ---------------- TAB 2: SMART COURSE HELP ---------------- */}
          {tab === 'smart' && (
            <>
              <Panel
                title="AI-assisted Smart Course Help"
                subtitle="Ask a question in natural language to find relevant lecture slides, notes, and approved discussions."
                action={
                  <span className="smart-ai-badge">
                    <Sparkles size={14} /> Relevance ranking
                  </span>
                }
              >
                <form className="stack-form" onSubmit={runSmartCourseHelp}>
                  <Field label="What topic or concept are you trying to understand?">
                    <Textarea
                      rows={4}
                      required
                      minLength={3}
                      maxLength={2000}
                      value={smartQuery}
                      onChange={(e) => setSmartQuery(e.target.value)}
                      placeholder="Example: How can I understand recursion?"
                    />
                  </Field>
                  <div className="form-grid">
                    <Field label="Course filter (optional)">
                      <Input
                        value={smartCourse}
                        onChange={(e) => setSmartCourse(e.target.value)}
                        placeholder="e.g. Data Structures"
                        list="hub-course-options"
                      />
                      <datalist id="hub-course-options">
                        {courses.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </Field>
                    <div className="smart-submit-align">
                      <Button type="submit" disabled={smartBusy || smartQuery.trim().length < 3}>
                        <Search size={15} />
                        {smartBusy ? 'Searching materials…' : 'Find learning materials'}
                      </Button>
                    </div>
                  </div>
                </form>

                <div className="smart-examples">
                  <span>Try asking:</span>
                  {SMART_EXAMPLES.map((ex) => (
                    <button key={ex} type="button" onClick={() => setSmartQuery(ex)}>
                      {ex}
                    </button>
                  ))}
                </div>
              </Panel>

              {smartBusy && (
                <Panel>
                  <Spinner label="Ranking relevant learning materials and forum discussions…" />
                </Panel>
              )}

              {smartData && !smartBusy && (
                <Panel
                  title="Recommended learning materials"
                  subtitle={`${smartData.total} relevant result(s) across Faculty Resource Hub & Academic Forum`}
                >
                  {smartData.detectedTopics?.length > 0 && (
                    <div className="smart-detected-topics">
                      <b>Topics identified:</b>
                      {smartData.detectedTopics.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="smart-method-note">
                    <Sparkles size={15} />
                    <span>{smartData.method}</span>
                  </div>

                  {smartData.recommendations?.length ? (
                    <div className="smart-course-results">
                      {smartData.recommendations.map((item) => {
                        const relevance = Math.min(99, Math.max(10, Number(item.score) || 0));
                        const isSaved = bookmarks.includes(item.id);
                        return (
                          <article className="smart-course-card" key={`${item.source}-${item.id}`}>
                            <div className="smart-course-icon">
                              <BookOpen size={20} />
                            </div>
                            <div className="smart-course-copy">
                              <div className="smart-course-meta">
                                <Badge tone={item.source === 'Academic Forum' ? 'violet' : 'blue'}>
                                  {item.source}
                                </Badge>
                                <Badge>{item.resourceType}</Badge>
                                {item.courseName && <Badge tone="green">{item.courseName}</Badge>}
                              </div>
                              <h3>{item.title}</h3>
                              <p>{item.description || 'Recommended based on topic and course relevance.'}</p>
                              <small>
                                Shared by {item.faculty}
                                {item.courseCode ? ` · ${item.courseCode}` : ''}
                              </small>
                              <div className="btn-row mt-sm">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    recordRecent({
                                      _id: item.id,
                                      title: item.title,
                                      courseName: item.courseName,
                                      resourceType: item.resourceType,
                                      resourceUrl: item.url,
                                      description: item.description,
                                      faculty: { name: item.faculty }
                                    });
                                    setPreviewItem({
                                      _id: item.id,
                                      title: item.title,
                                      courseName: item.courseName,
                                      resourceType: item.resourceType,
                                      resourceUrl: item.url,
                                      description: item.description,
                                      faculty: { name: item.faculty },
                                      source: item.source
                                    });
                                  }}
                                >
                                  <Eye size={14} /> Preview
                                </Button>
                                {item.url && (
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      openMaterial({
                                        _id: item.id,
                                        title: item.title,
                                        courseName: item.courseName,
                                        resourceType: item.resourceType,
                                        resourceUrl: item.url,
                                        description: item.description,
                                        faculty: { name: item.faculty }
                                      })
                                    }
                                  >
                                    Open material <ExternalLink size={13} />
                                  </Button>
                                )}
                              </div>
                            </div>
                            <div className="smart-course-actions">
                              <div className="relevance-pill">{relevance}% match</div>
                              {item.source === 'Faculty Resource Hub' && (
                                <button
                                  type="button"
                                  className={`icon-btn fav-btn ${isSaved ? 'active' : ''}`}
                                  title="Bookmark resource"
                                  onClick={() => toggleBookmark(item.id)}
                                >
                                  <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <Empty
                      title="No matching materials found"
                      description="Try different keywords or remove the course filter."
                    />
                  )}
                </Panel>
              )}
            </>
          )}

          {/* ---------------- TAB 3: BOOKMARKS ---------------- */}
          {tab === 'bookmarks' && (
            <Panel
              title="Saved bookmarks"
              subtitle={`${bookmarkedResources.length} bookmarked material(s) in this browser`}
            >
              {bookmarkedResources.length ? (
                <div className="resource-grid">
                  {bookmarkedResources.map((r) => (
                    <article className="resource-card" key={r._id}>
                      <div className="resource-card-head">
                        <div className="row-icon">
                          <Bookmark size={18} />
                        </div>
                        <Badge tone="blue">{r.resourceType || 'Resource'}</Badge>
                      </div>
                      <h3>{r.title}</h3>
                      <small className="resource-meta">
                        {r.courseName || 'General'} {r.courseCode ? `(${r.courseCode})` : ''}
                      </small>
                      <p className="resource-desc">{r.description || 'Bookmarked learning material.'}</p>
                      <div className="resource-footer">
                        <small>By {r.faculty?.name || 'Faculty'}</small>
                        <div className="btn-row">
                          <Button size="sm" variant="secondary" onClick={() => toggleBookmark(r._id)}>
                            Remove
                          </Button>
                          <Button size="sm" onClick={() => openMaterial(r)}>
                            Open <ExternalLink size={13} />
                          </Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty
                  title="No bookmarked resources yet"
                  description="Click Save on any learning resource to collect it here for quick access."
                  icon={Bookmark}
                />
              )}
            </Panel>
          )}

          {/* ---------------- TAB 4: RECENTLY VIEWED ---------------- */}
          {tab === 'recent' && (
            <Panel
              title="Recently viewed materials"
              subtitle="Quick access to resources you opened or previewed"
              action={
                recentViewed.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setRecentViewed([]);
                      localStorage.removeItem('mmf_recent_resources');
                    }}
                  >
                    Clear history
                  </Button>
                )
              }
            >
              {recentViewed.length ? (
                <div className="list-stack">
                  {recentViewed.map((item) => (
                    <div className="case-row" key={`${item.id}-${item.viewedAt}`}>
                      <div className="row-icon">
                        <Clock3 size={17} />
                      </div>
                      <div className="row-main">
                        <strong>{item.title}</strong>
                        <small>
                          {item.courseName} · {item.resourceType} · By {item.facultyName} · Viewed{' '}
                          {new Date(item.viewedAt).toLocaleString()}
                        </small>
                      </div>
                      <div className="btn-row">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setPreviewItem({
                              _id: item.id,
                              title: item.title,
                              courseName: item.courseName,
                              resourceType: item.resourceType,
                              resourceUrl: item.url,
                              description: item.description,
                              faculty: { name: item.facultyName }
                            })
                          }
                        >
                          Details
                        </Button>
                        {item.url && (
                          <Button
                            size="sm"
                            onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
                          >
                            Open <ExternalLink size={13} />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty
                  title="No recently viewed resources"
                  description="Resources you open or preview will appear here automatically."
                  icon={Clock3}
                />
              )}
            </Panel>
          )}
        </>
      )}

      {/* Faculty Publish / Edit Modal */}
      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        eyebrow="FACULTY RESOURCE HUB"
        title={editingId ? 'Edit learning resource' : 'Publish academic resource'}
        subtitle="Share lecture slides, notes, recorded lectures, or assignments."
      >
        <form className="stack-form" onSubmit={saveResource}>
          <div className="form-grid">
            <Field label="Resource title">
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Recursion & Trees Slides"
              />
            </Field>
            <Field label="Course name">
              <Input
                required
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                placeholder="e.g. Data Structures"
              />
            </Field>
            <Field label="Course code">
              <Input
                value={form.courseCode}
                onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                placeholder="e.g. SE-321"
              />
            </Field>
            <Field label="Semester">
              <Input
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                placeholder="e.g. Fall 2026"
              />
            </Field>
            <Field label="Category">
              <Select
                value={form.resourceType}
                onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <Field label="Resource URL">
              <Input
                required
                type="url"
                value={form.resourceUrl}
                onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })}
                placeholder="https://..."
              />
            </Field>
          </div>
          <Field label="Description">
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summarize what students will learn from this resource…"
            />
          </Field>
          <label className="smart-availability-filter">
            <input
              type="checkbox"
              checked={form.isRestricted}
              onChange={(e) => setForm({ ...form, isRestricted: e.target.checked })}
            />
            <span>Restrict access (students must request permission)</span>
          </label>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setPublishOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : editingId ? 'Save changes' : 'Publish resource'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Resource Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        eyebrow={previewItem?.source || 'LEARNING RESOURCE'}
        title={previewItem?.title}
        subtitle={`${previewItem?.courseName || 'General'} · ${previewItem?.resourceType || 'Resource'}`}
      >
        {previewItem && (
          <div className="stack-form">
            <div className="detail-meta">
              <div>
                <small>Course</small>
                <b>{previewItem.courseName || 'General'}</b>
              </div>
              <div>
                <small>Shared by</small>
                <b>{previewItem.faculty?.name || 'Faculty'}</b>
              </div>
              <div>
                <small>Type</small>
                <b>{previewItem.resourceType || 'Material'}</b>
              </div>
            </div>
            <p className="modal-text">
              {previewItem.description || 'No additional description was provided for this resource.'}
            </p>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setPreviewItem(null)}>Close</Button>
              {previewItem.resourceUrl && (
                <Button onClick={() => openMaterial(previewItem)}>
                  Open resource link <ExternalLink size={14} />
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
