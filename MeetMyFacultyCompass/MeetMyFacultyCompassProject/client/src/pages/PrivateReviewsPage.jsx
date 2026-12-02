import {
  useEffect,
  useMemo,
  useState,
  Avatar,
  Badge,
  Button,
  Edit3,
  Empty,
  Field,
  Input,
  Lock,
  Notice,
  PageTitle,
  Panel,
  Plus,
  SearchInput,
  Select,
  ShieldCheck,
  Spinner,
  Star,
  Textarea,
  api,
  errorMessage,
  useAuth
} from '../components/PageDependencies.js';

const BLANK_REVIEW = {
  studentId: '',
  courseName: '',
  academicPerformance: '',
  participation: '',
  communication: '',
  workExperience: '',
  achievements: '',
  notes: ''
};

export default function PrivateReviewsPage() {
  const { user } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Student rating form (NO comments allowed per privacy specification)
  const [ratingForm, setRatingForm] = useState({ facultyId: '', courseName: '', rating: 5 });

  // Faculty private student review form
  const [reviewForm, setReviewForm] = useState(BLANK_REVIEW);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      if (user.role === 'student') {
        const [rRes, fRes] = await Promise.all([
          api.get('/reviews/faculty-ratings'),
          api.get('/faculty')
        ]);
        setRatings(rRes.data.ratings || []);
        setFaculty(fRes.data.faculty || []);
      } else if (user.role === 'faculty') {
        const [revRes, stuRes] = await Promise.all([
          api.get('/reviews/student-reviews'),
          api.get('/reviews/students')
        ]);
        setReviews(revRes.data.reviews || []);
        setStudents(stuRes.data.students || []);
      } else {
        const revRes = await api.get('/reviews/student-reviews');
        setReviews(revRes.data.reviews || []);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user.role]);

  const submitRating = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/reviews/faculty-ratings', ratingForm);
      setNotice('Your private 5-star rating has been saved. Faculty members cannot view ratings.');
      setRatingForm({ facultyId: '', courseName: '', rating: 5 });
      await load();
    } catch (x) {
      setError(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  const submitStudentReview = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post('/reviews/student-reviews', reviewForm);
      setNotice(
        editingReviewId
          ? 'Private student review updated.'
          : 'Private student review saved. Students cannot view faculty evaluations.'
      );
      setReviewForm(BLANK_REVIEW);
      setEditingReviewId(null);
      await load();
    } catch (x) {
      setError(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  const loadReviewForEdit = (rev) => {
    setEditingReviewId(rev._id);
    setReviewForm({
      studentId: rev.student?._id || rev.student || '',
      courseName: rev.courseName || '',
      academicPerformance: rev.academicPerformance || '',
      participation: rev.participation || '',
      communication: rev.communication || '',
      workExperience: rev.workExperience || '',
      achievements: rev.achievements || '',
      notes: rev.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter((r) =>
      `${r.student?.name || ''} ${r.student?.studentId || ''} ${r.courseName || ''} ${r.achievements || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [reviews, searchQuery]);

  if (loading) return <Spinner label="Loading private reviews…" />;

  // ---------------- STUDENT VIEW: FACULTY RATINGS ONLY ----------------
  if (user.role === 'student') {
    return (
      <>
        <PageTitle
          eyebrow="PRIVATE REVIEW SYSTEM"
          title="Faculty Ratings"
          subtitle="Submit confidential 5-star course-based faculty ratings. Written comments are disabled to protect privacy."
          action={
            <Badge tone="green">
              <Lock size={12} /> Student-only privacy
            </Badge>
          }
        />

        <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
        <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

        <div className="content-grid">
          <Panel
            title="Rate a faculty member"
            subtitle="Select a faculty member, course, and 1–5 star score. No written comments are collected."
          >
            <form className="stack-form" onSubmit={submitRating}>
              <Field label="Faculty member">
                <Select
                  required
                  value={ratingForm.facultyId}
                  onChange={(e) => setRatingForm({ ...ratingForm, facultyId: e.target.value })}
                >
                  <option value="">Select faculty</option>
                  {faculty.map((f) => (
                    <option key={f.id || f._id} value={f.id || f._id}>
                      {f.name} · {f.department}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Course">
                <Input
                  required
                  value={ratingForm.courseName}
                  onChange={(e) => setRatingForm({ ...ratingForm, courseName: e.target.value })}
                  placeholder="e.g. Data Structures"
                />
              </Field>

              <Field label="Your rating (1 to 5 stars)">
                <div className="star-picker">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setRatingForm({ ...ratingForm, rating: n })}
                      aria-label={`${n} stars`}
                      className={n <= ratingForm.rating ? 'active' : ''}
                    >
                      <Star size={24} fill={n <= ratingForm.rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                  <b>{ratingForm.rating} / 5</b>
                </div>
              </Field>

              <div className="helper-box">
                <ShieldCheck size={16} />
                <span>
                  Faculty members cannot see individual or aggregate student-to-faculty ratings. Submitting a
                  new rating for the same faculty and course updates your existing score.
                </span>
              </div>

              <Button type="submit" disabled={busy}>
                <Star size={15} /> {busy ? 'Saving…' : 'Submit private rating'}
              </Button>
            </form>
          </Panel>

          <Panel
            title="Average faculty ratings"
            subtitle="Aggregated student ratings across courses (visible to students only)"
          >
            {ratings.length ? (
              <div className="private-rating-grid">
                {ratings.map((r) => (
                  <div className="private-rating-card" key={r._id}>
                    <div className="rating-card-head">
                      <Avatar name={r.faculty?.name || 'Faculty'} size="sm" />
                      <div>
                        <b>{r.faculty?.name || 'Faculty'}</b>
                        <small>{r.faculty?.department || 'Department'}</small>
                      </div>
                    </div>
                    <div className="rating-average">
                      <Star fill="currentColor" size={16} />
                      <span>{Number(r.average || 0).toFixed(1)} / 5.0</span>
                      <small>({r.count} rating{r.count === 1 ? '' : 's'})</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                title="No faculty ratings yet"
                description="Aggregate faculty ratings will appear here once ratings are submitted."
                icon={Star}
              />
            )}
          </Panel>
        </div>
      </>
    );
  }

  // ---------------- FACULTY & ADMIN VIEW: PRIVATE STUDENT REVIEWS ONLY ----------------
  return (
    <>
      <PageTitle
        eyebrow="PRIVATE REVIEW SYSTEM"
        title="Private Student Reviews"
        subtitle="Confidential faculty-only student evaluations covering academic performance, participation, behavior, and achievements."
        action={
          <Badge tone="violet">
            <Lock size={12} /> Hidden from students
          </Badge>
        }
      />

      <Notice tone="success" onClose={() => setNotice('')}>{notice}</Notice>
      <Notice tone="error" onClose={() => setError('')}>{error}</Notice>

      {user.role === 'faculty' && (
        <Panel
          title={editingReviewId ? 'Update private student review' : 'Create private student review'}
          subtitle="Visible only to you and authorized administrators. Students cannot access these evaluations."
          action={
            editingReviewId && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditingReviewId(null);
                  setReviewForm(BLANK_REVIEW);
                }}
              >
                Cancel edit
              </Button>
            )
          }
        >
          <form className="stack-form" onSubmit={submitStudentReview}>
            <div className="form-grid">
              <Field label="Student">
                <Select
                  required
                  value={reviewForm.studentId}
                  onChange={(e) => setReviewForm({ ...reviewForm, studentId: e.target.value })}
                >
                  <option value="">Select student</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} {s.studentId ? `· ${s.studentId}` : ''}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Course (optional)">
                <Input
                  value={reviewForm.courseName}
                  onChange={(e) => setReviewForm({ ...reviewForm, courseName: e.target.value })}
                  placeholder="e.g. Software Engineering"
                />
              </Field>
            </div>

            <div className="form-grid">
              <Field label="Academic performance evaluation">
                <Textarea
                  rows={2}
                  value={reviewForm.academicPerformance}
                  onChange={(e) => setReviewForm({ ...reviewForm, academicPerformance: e.target.value })}
                  placeholder="Conceptual understanding, problem solving, assessment consistency…"
                />
              </Field>
              <Field label="Classroom participation">
                <Textarea
                  rows={2}
                  value={reviewForm.participation}
                  onChange={(e) => setReviewForm({ ...reviewForm, participation: e.target.value })}
                  placeholder="Engagement in lectures, discussions, and lab sessions…"
                />
              </Field>
              <Field label="Communication & behavior">
                <Textarea
                  rows={2}
                  value={reviewForm.communication}
                  onChange={(e) => setReviewForm({ ...reviewForm, communication: e.target.value })}
                  placeholder="Teamwork, responsiveness, professionalism…"
                />
              </Field>
              <Field label="Work experience">
                <Textarea
                  rows={2}
                  value={reviewForm.workExperience}
                  onChange={(e) => setReviewForm({ ...reviewForm, workExperience: e.target.value })}
                  placeholder="Project roles, internships, or lab assistant experience…"
                />
              </Field>
            </div>

            <div className="form-grid">
              <Field label="Student achievements">
                <Textarea
                  rows={2}
                  value={reviewForm.achievements}
                  onChange={(e) => setReviewForm({ ...reviewForm, achievements: e.target.value })}
                  placeholder="Competitions, standout projects, awards…"
                />
              </Field>
              <Field label="Private faculty notes">
                <Textarea
                  rows={2}
                  value={reviewForm.notes}
                  onChange={(e) => setReviewForm({ ...reviewForm, notes: e.target.value })}
                  placeholder="Additional confidential notes for future reference…"
                />
              </Field>
            </div>

            <div className="form-footer">
              <span className="muted-note">
                Submitting for the same student and course updates the existing review record.
              </span>
              <Button type="submit" disabled={busy}>
                <Plus size={15} /> {busy ? 'Saving…' : editingReviewId ? 'Update review' : 'Save private review'}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      <Panel
        title={user.role === 'admin' ? 'All private student reviews (Admin oversight)' : 'Private student review history'}
        subtitle={`${filteredReviews.length} review(s)`}
        action={
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student or course…"
          />
        }
      >
        {filteredReviews.length ? (
          <div className="private-review-list">
            {filteredReviews.map((r) => (
              <article key={r._id} className="private-review-card">
                <div className="concern-card-top">
                  <div>
                    <b>
                      {r.student?.name || 'Student'}
                      {r.student?.studentId ? ` (${r.student.studentId})` : ''}
                    </b>
                    <small>
                      {r.courseName ? `${r.courseName} · ` : ''}
                      Updated {new Date(r.updatedAt).toLocaleDateString()}
                    </small>
                  </div>
                  {user.role === 'faculty' && (
                    <Button size="sm" variant="secondary" onClick={() => loadReviewForEdit(r)}>
                      <Edit3 size={13} /> Edit
                    </Button>
                  )}
                </div>

                <div className="review-fields-grid mt-sm">
                  <div>
                    <small>Academic performance</small>
                    <p>{r.academicPerformance || '—'}</p>
                  </div>
                  <div>
                    <small>Participation</small>
                    <p>{r.participation || '—'}</p>
                  </div>
                  <div>
                    <small>Communication & behavior</small>
                    <p>{r.communication || '—'}</p>
                  </div>
                  <div>
                    <small>Work experience</small>
                    <p>{r.workExperience || '—'}</p>
                  </div>
                  <div>
                    <small>Achievements</small>
                    <p>{r.achievements || '—'}</p>
                  </div>
                  <div>
                    <small>Private notes</small>
                    <p>{r.notes || '—'}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty
            title="No private reviews recorded"
            description="Private student evaluations you create will appear here."
            icon={ShieldCheck}
          />
        )}
      </Panel>
    </>
  );
}
