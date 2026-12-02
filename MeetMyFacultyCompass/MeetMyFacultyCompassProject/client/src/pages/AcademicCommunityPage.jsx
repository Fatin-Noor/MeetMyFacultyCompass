import {
  useEffect,
  useMemo,
  useState,
  ArrowRight,
  Avatar,
  Badge,
  Bell,
  Bookmark,
  Button,
  CheckCircle2,
  Empty,
  ExternalLink,
  Field,
  Input,
  MessageCircle,
  MessagesSquare,
  Modal,
  Notice,
  PageTitle,
  Panel,
  Pin,
  Plus,
  SearchInput,
  Select,
  Send,
  Share2,
  Spinner,
  Status,
  TabBar,
  Textarea,
  Trash2,
  api,
  dateLabel,
  dateOnly,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const FORUM_CATEGORIES = [
  'Question',
  'Discussion',
  'Announcement',
  'Course Help',
  'Project Discussion',
  'Exam Preparation'
];

export default function AcademicCommunityPage({ initialTab }) {
  const { user } = useAuth();
  const [tab, setTab] = useState(initialTab || 'discussions');
  const [posts, setPosts] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [anonQuestions, setAnonQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Forum state
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mmf_forum_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [composerOpen, setComposerOpen] = useState(false);
  const [postForm, setPostForm] = useState({
    title: '',
    description: '',
    course: '',
    category: 'Question',
    anonymous: false
  });
  const [replyText, setReplyText] = useState({});
  const [busy, setBusy] = useState(false);

  // Announcements state
  const [annOpen, setAnnOpen] = useState(false);
  const [annForm, setAnnForm] = useState({
    title: '',
    description: '',
    category: 'Academic',
    attachmentUrl: ''
  });

  // Anonymous Q&A state
  const [anonForm, setAnonForm] = useState({
    course: '',
    category: 'General academic question',
    urgency: 'Normal',
    description: ''
  });
  const [anonAnswer, setAnonAnswer] = useState({});

  useEffect(() => {
    if (initialTab && ['discussions', 'announcements', 'anonymous'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const anonEndpoint = user.role === 'student' ? '/concerns/mine' : '/concerns/anonymous';
      const [forumRes, annRes, anonRes] = await Promise.all([
        api.get('/forum/posts'),
        api.get('/announcements').catch(() => ({ data: { announcements: [] } })),
        api.get(anonEndpoint).catch(() => ({ data: { concerns: [] } }))
      ]);
      setPosts(forumRes.data.posts || []);
      setAnnouncements(annRes.data.announcements || []);
      setAnonQuestions((anonRes.data.concerns || []).filter((c) => c.type === 'anonymous'));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [user.role]);

  const visiblePosts = useMemo(() => {
    const query = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (onlyBookmarked && !bookmarks.includes(p._id)) return false;
      if (!query) return true;
      return `${p.title} ${p.description} ${p.course || ''} ${p.category || ''}`
        .toLowerCase()
        .includes(query);
    });
  }, [posts, q, categoryFilter, onlyBookmarked, bookmarks]);

  const createPost = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/forum/posts', postForm);
      setPostForm({ title: '', description: '', course: '', category: 'Question', anonymous: false });
      setComposerOpen(false);
      setNotice('Discussion post published.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const addComment = async (postId) => {
    const text = (replyText[postId] || '').trim();
    if (!text) return;
    setError('');
    try {
      await api.post(`/forum/posts/${postId}/comments`, { content: text });
      setReplyText((prev) => ({ ...prev, [postId]: '' }));
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const deletePost = async (postId) => {
    if (!window.confirm('Delete this discussion post?')) return;
    try {
      await api.delete(`/forum/posts/${postId}`);
      setNotice('Discussion post deleted.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const toggleBookmark = (postId) => {
    const next = bookmarks.includes(postId)
      ? bookmarks.filter((x) => x !== postId)
      : [...bookmarks, postId];
    setBookmarks(next);
    localStorage.setItem('mmf_forum_bookmarks', JSON.stringify(next));
  };

  const sharePost = async (post) => {
    const snippet = `${post.title}\n${post.description}`;
    try {
      await navigator.clipboard.writeText(snippet);
      setNotice('Discussion summary copied to clipboard.');
    } catch {
      setNotice(`Ready to share: "${post.title}"`);
    }
  };

  const createAnnouncement = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/announcements', annForm);
      setAnnForm({ title: '', description: '', category: 'Academic', attachmentUrl: '' });
      setAnnOpen(false);
      setNotice('Announcement published.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      setNotice('Announcement deleted.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const submitAnonymousQuestion = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/concerns', { ...anonForm, type: 'anonymous' });
      setAnonForm({ course: '', category: 'General academic question', urgency: 'Normal', description: '' });
      setNotice('Your anonymous question has been submitted.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const answerAnonymous = async (id) => {
    try {
      await api.post(`/concerns/${id}/answer`, { response: anonAnswer[id] || '' });
      setAnonAnswer((prev) => ({ ...prev, [id]: '' }));
      setNotice('Academic response submitted.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const convertToCase = async (id) => {
    try {
      await api.post(`/concerns/${id}/convert`);
      setNotice('Question converted to a private support concern.');
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="ACADEMIC COMMUNITY"
        title="Academic Community"
        subtitle="Collaborate with peers and faculty through public discussions, announcements, and anonymous Q&A."
        action={
          <div className="btn-row">
            {['faculty', 'admin'].includes(user.role) && tab === 'announcements' && (
              <Button onClick={() => setAnnOpen(true)}>
                <Plus size={15} /> New Announcement
              </Button>
            )}
            {tab === 'discussions' && (
              <Button onClick={() => setComposerOpen(true)}>
                <Plus size={15} /> New Discussion
              </Button>
            )}
          </div>
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'discussions', label: 'Discussion Feed', icon: MessagesSquare, badge: posts.length },
          { id: 'announcements', label: 'Faculty Announcements', icon: Bell, badge: announcements.length },
          { id: 'anonymous', label: 'Anonymous Q&A', icon: MessageCircle, badge: anonQuestions.length }
        ]}
      />

      {loading ? (
        <Spinner label="Loading community discussions…" />
      ) : (
        <>
          {/* ---------------- TAB 1: PUBLIC FORUM ---------------- */}
          {tab === 'discussions' && (
            <Panel
              title="Community discussions"
              subtitle={`${visiblePosts.length} post(s) shown`}
              action={
                <Button
                  size="sm"
                  variant={onlyBookmarked ? 'primary' : 'secondary'}
                  onClick={() => setOnlyBookmarked((v) => !v)}
                >
                  <Bookmark size={14} fill={onlyBookmarked ? 'currentColor' : 'none'} /> Bookmarked ({bookmarks.length})
                </Button>
              }
            >
              <div className="filter-bar">
                <Field label="Search discussions">
                  <SearchInput
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search title, content, or course…"
                  />
                </Field>
                <Field label="Category">
                  <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="All">All categories</option>
                    {FORUM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
              </div>

              {visiblePosts.length ? (
                <div className="forum-feed mt-md">
                  {visiblePosts.map((p) => {
                    const isSaved = bookmarks.includes(p._id);
                    const authorId = p.author?._id || p.author?.id || p.author;
                    const canDelete = user.role === 'admin' || String(authorId) === String(user.id);
                    return (
                      <article className="forum-card" key={p._id}>
                        <div className="forum-card-head">
                          <div className="forum-author">
                            <Avatar
                              name={p.anonymous ? 'Anonymous' : p.author?.name || 'User'}
                              size="sm"
                            />
                            <div>
                              <b>{p.anonymous ? 'Anonymous student' : p.author?.name || 'Community member'}</b>
                              <small>
                                {p.author?.role || 'community'} · {dateLabel(p.createdAt)}
                              </small>
                            </div>
                          </div>
                          <div className="btn-row">
                            {p.pinned && (
                              <Badge tone="amber">
                                <Pin size={11} /> Pinned
                              </Badge>
                            )}
                            <Badge tone={p.category === 'Announcement' ? 'violet' : 'blue'}>
                              {p.category || 'Discussion'}
                            </Badge>
                            {p.course && <Badge>{p.course}</Badge>}
                          </div>
                        </div>

                        <h3 className="forum-title">{p.title}</h3>
                        <p className="forum-body">{p.description}</p>

                        <div className="forum-toolbar">
                          <span className="muted-note">
                            {(p.comments || []).length} {(p.comments || []).length === 1 ? 'reply' : 'replies'}
                          </span>
                          <div className="btn-row">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => toggleBookmark(p._id)}
                              title="Bookmark post"
                            >
                              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                              {isSaved ? 'Saved' : 'Save'}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => sharePost(p)}>
                              <Share2 size={14} /> Share
                            </Button>
                            {canDelete && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="danger-text"
                                onClick={() => deletePost(p._id)}
                                title="Delete post"
                              >
                                <Trash2 size={14} /> Delete
                              </Button>
                            )}
                          </div>
                        </div>

                        {(p.comments || []).length > 0 && (
                          <div className="forum-comments">
                            {p.comments.map((c, idx) => (
                              <div className="forum-comment" key={c._id || idx}>
                                <b>{c.user?.name || 'Member'}</b>
                                <span className="comment-role">({c.user?.role || 'user'})</span>
                                <p>{c.content}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="inline-form">
                          <Field>
                            <Input
                              value={replyText[p._id] || ''}
                              onChange={(e) => setReplyText({ ...replyText, [p._id]: e.target.value })}
                              placeholder="Write a helpful reply or comment…"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  addComment(p._id);
                                }
                              }}
                            />
                          </Field>
                          <Button
                            size="sm"
                            onClick={() => addComment(p._id)}
                            disabled={!replyText[p._id]?.trim()}
                          >
                            <Send size={14} /> Reply
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <Empty
                  title="No discussions found"
                  description="Try adjusting your category filter or start the first academic conversation."
                  icon={MessagesSquare}
                />
              )}
            </Panel>
          )}

          {/* ---------------- TAB 2: ANNOUNCEMENTS ---------------- */}
          {tab === 'announcements' && (
            <Panel
              title="Faculty & administrative announcements"
              subtitle="Official notices, consultation updates, and academic deadlines"
              action={
                ['faculty', 'admin'].includes(user.role) && (
                  <Button size="sm" onClick={() => setAnnOpen(true)}>
                    <Plus size={14} /> Publish Announcement
                  </Button>
                )
              }
            >
              {announcements.length ? (
                <div className="list-stack">
                  {announcements.map((a) => {
                    const authorId = a.author?._id || a.author?.id || a.author;
                    const canDelete = user.role === 'admin' || String(authorId) === String(user.id);
                    return (
                      <article className="forum-card" key={a._id}>
                        <div className="forum-card-head">
                          <div className="forum-author">
                            <div className="row-icon">
                              <Bell size={17} />
                            </div>
                            <div>
                              <b>{a.title}</b>
                              <small>
                                {a.author?.name || 'Faculty / Admin'} ({a.author?.role || 'staff'}) ·{' '}
                                {dateLabel(a.createdAt)}
                              </small>
                            </div>
                          </div>
                          <div className="btn-row">
                            <Badge tone="violet">{a.category || 'General'}</Badge>
                            {canDelete && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteAnnouncement(a._id)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            )}
                          </div>
                        </div>
                        <p className="forum-body">{a.description}</p>
                        {a.attachmentUrl && (
                          <a className="text-link" href={a.attachmentUrl} target="_blank" rel="noreferrer">
                            View attachment <ExternalLink size={13} />
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <Empty
                  title="No announcements yet"
                  description="Official faculty and admin announcements will appear here."
                  icon={Bell}
                />
              )}
            </Panel>
          )}

          {/* ---------------- TAB 3: ANONYMOUS Q&A ---------------- */}
          {tab === 'anonymous' && (
            <>
              {user.role === 'student' && (
                <Panel
                  title="Ask an academic question anonymously"
                  subtitle="Your identity is hidden in the faculty inbox. You can later convert a question into a private support case."
                >
                  <form className="stack-form" onSubmit={submitAnonymousQuestion}>
                    <div className="form-grid">
                      <Field label="Course / subject">
                        <Input
                          required
                          value={anonForm.course}
                          onChange={(e) => setAnonForm({ ...anonForm, course: e.target.value })}
                          placeholder="e.g. C Programming"
                        />
                      </Field>
                      <Field label="Topic category">
                        <Input
                          required
                          value={anonForm.category}
                          onChange={(e) => setAnonForm({ ...anonForm, category: e.target.value })}
                        />
                      </Field>
                    </div>
                    <Field label="Your question">
                      <Textarea
                        rows={4}
                        required
                        value={anonForm.description}
                        onChange={(e) => setAnonForm({ ...anonForm, description: e.target.value })}
                        placeholder="Ask your question without pressure…"
                      />
                    </Field>
                    <Button type="submit" disabled={busy}>
                      <Send size={14} /> {busy ? 'Submitting…' : 'Submit anonymously'}
                    </Button>
                  </form>
                </Panel>
              )}

              <Panel
                title={user.role === 'student' ? 'Your anonymous questions' : 'Anonymous question inbox'}
                subtitle={
                  user.role === 'student'
                    ? 'View faculty responses or convert a question into a private support case.'
                    : 'Student identities are concealed in this inbox.'
                }
              >
                {anonQuestions.length ? (
                  <div className="list-stack">
                    {anonQuestions.map((qItem) => (
                      <div className="question-card" key={qItem._id}>
                        <div className="concern-card-top">
                          <strong>{qItem.course}</strong>
                          <div className="btn-row">
                            <small>{dateOnly(qItem.createdAt)}</small>
                            <Status>{qItem.status}</Status>
                          </div>
                        </div>
                        <p>{qItem.description}</p>
                        {(qItem.detectedTopics || []).length > 0 && (
                          <div className="topic-list">
                            {qItem.detectedTopics.map((t) => (
                              <span key={t}>{t}</span>
                            ))}
                          </div>
                        )}
                        {qItem.facultyResponse ? (
                          <div className="summary-approved">
                            <div className="approved-mark">
                              <CheckCircle2 size={15} /> Faculty response
                            </div>
                            <p>{qItem.facultyResponse}</p>
                            {qItem.respondedAt && <small>{dateLabel(qItem.respondedAt)}</small>}
                          </div>
                        ) : (
                          user.role !== 'student' && (
                            <div className="stack-form mt-sm">
                              <Field label="Write academic response">
                                <Textarea
                                  rows={3}
                                  value={anonAnswer[qItem._id] || ''}
                                  onChange={(e) =>
                                    setAnonAnswer((old) => ({ ...old, [qItem._id]: e.target.value }))
                                  }
                                  placeholder="Provide a clear, supportive answer…"
                                />
                              </Field>
                              <Button size="sm" onClick={() => answerAnonymous(qItem._id)}>
                                <Send size={13} /> Send response
                              </Button>
                            </div>
                          )
                        )}
                        {user.role === 'student' && qItem.type === 'anonymous' && (
                          <div className="mt-sm">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => convertToCase(qItem._id)}
                            >
                              Convert to private concern <ArrowRight size={14} />
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty
                    title="No anonymous questions"
                    description="Anonymous pre-consultation questions will appear here."
                    icon={MessageCircle}
                  />
                )}
              </Panel>
            </>
          )}
        </>
      )}

      {/* New Forum Post Modal */}
      <Modal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        eyebrow="ACADEMIC FORUM"
        title={user.role === 'faculty' ? 'Publish discussion or announcement' : 'Start an academic discussion'}
        subtitle="Share questions, exam prep tips, or course discussions with the community."
      >
        <form className="stack-form" onSubmit={createPost}>
          <Field label="Title">
            <Input
              required
              value={postForm.title}
              onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
              placeholder="Clear, descriptive title"
            />
          </Field>
          <div className="form-grid">
            <Field label="Course / subject">
              <Input
                value={postForm.course}
                onChange={(e) => setPostForm({ ...postForm, course: e.target.value })}
                placeholder="e.g. Data Structures"
              />
            </Field>
            <Field label="Category">
              <Select
                value={postForm.category}
                onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
              >
                {FORUM_CATEGORIES.filter(
                  (c) => c !== 'Announcement' || ['faculty', 'admin'].includes(user.role)
                ).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Content">
            <Textarea
              required
              rows={4}
              value={postForm.description}
              onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
              placeholder="Write your question or discussion topic…"
            />
          </Field>
          {user.role === 'student' && (
            <label className="smart-availability-filter">
              <input
                type="checkbox"
                checked={postForm.anonymous}
                onChange={(e) => setPostForm({ ...postForm, anonymous: e.target.checked })}
              />
              <span>Publish anonymously (hide my name from other members)</span>
            </label>
          )}
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setComposerOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Publishing…' : 'Publish post'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* New Announcement Modal */}
      <Modal
        open={annOpen}
        onClose={() => setAnnOpen(false)}
        eyebrow="OFFICIAL NOTICE"
        title="Publish announcement"
        subtitle="Post an official academic or administrative notice."
      >
        <form className="stack-form" onSubmit={createAnnouncement}>
          <Field label="Title">
            <Input
              required
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              placeholder="Announcement headline"
            />
          </Field>
          <div className="form-grid">
            <Field label="Category">
              <Input
                value={annForm.category}
                onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                placeholder="e.g. Academic, Exam, Consultation"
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
          <Field label="Details">
            <Textarea
              required
              rows={4}
              value={annForm.description}
              onChange={(e) => setAnnForm({ ...annForm, description: e.target.value })}
              placeholder="Write the announcement details…"
            />
          </Field>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setAnnOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Publishing…' : 'Publish announcement'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
