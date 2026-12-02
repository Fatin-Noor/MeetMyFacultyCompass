import { useEffect, useState } from 'react';
import { Search, Sparkles, GraduationCap, FlaskConical, MessageCircle, ArrowRight, Clock3, ThumbsUp, ThumbsDown, History, X } from 'lucide-react';
import { api, Button, Field, Input, Select, Textarea, PageTitle, Panel, Notice, Empty, Spinner } from '../components/PageDependencies.js';

const EXAMPLE_SEARCHES = [
  'I am struggling with recursion, linked lists, trees and C++ programming.',
  'I need help with SQL joins, database normalization and MongoDB.',
  'I want to understand React components, JavaScript and frontend development.'
];

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

function FacultyMatchCard({ item, onRequest }) {
  const faculty = item.faculty || {};
  const expertise = [...(faculty.expertise || []), ...(faculty.supportTopics || [])];
  return (
    <article className="smart-match-card">
      <div className="smart-match-head">
        <div className="smart-avatar">{initials(faculty.name)}</div>
        <div className="smart-match-score"><strong>{item.score}%</strong><span>match</span></div>
      </div>
      <div className="smart-faculty-name">{faculty.name}</div>
      <div className="smart-faculty-role">{faculty.designation || 'Faculty member'} · {faculty.department || 'Department not listed'}</div>
      <div className="smart-tags">
        {expertise.slice(0, 6).map(tag => <span key={tag}>{tag}</span>)}
      </div>
      <div className="smart-match-section">
        <b><GraduationCap size={14}/> Courses taught</b>
        <p>{(faculty.coursesTaught || []).join(', ') || 'No courses listed yet.'}</p>
      </div>
      <div className="smart-match-section">
        <b><FlaskConical size={14}/> Research interests</b>
        <p>{(faculty.researchInterests || []).join(', ') || 'No research interests listed yet.'}</p>
      </div>
      <div className="smart-reasons">
        <b>Why this faculty member?</b>
        {(item.reasons || []).map(reason => <div key={reason}><span>✓</span>{reason}</div>)}
      </div>
      {item.matchingTopics?.length > 0 && <div className="smart-topic-match">Matched topics: {item.matchingTopics.join(' · ')}</div>}
      <div className="smart-card-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onRequest(item)}>Request academic support <ArrowRight size={14}/></button>
      </div>
    </article>
  );
}

export default function SmartFacultySearchPage() {
  const [form, setForm] = useState({ searchText: '', course: '', department: '', expertiseFilter: '', researchFilter: '', availabilityOnly: false });
  const [departments, setDepartments] = useState([]);
  const [expertiseOptions, setExpertiseOptions] = useState([]);
  const [researchOptions, setResearchOptions] = useState([]);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [requestForm, setRequestForm] = useState({ category: 'Concept difficulty', urgency: 'medium', preferredContact: 'either', preferredTime: '' });
  const [requestBusy, setRequestBusy] = useState(false);

  const loadHistory = async () => {
    try {
      const { data } = await api.get('/faculty/smart-search/history');
      setHistory(data.history || []);
    } catch (err) {
      // History is optional; a failed history request should not block searching.
    } finally { setHistoryLoading(false); }
  };

  useEffect(() => {
    loadHistory();
    api.get('/faculty').then(({ data }) => {
      const people = data.faculty || data.users || [];
      setDepartments([...new Set(people.map(person => person.department).filter(Boolean))].sort());
      setExpertiseOptions([...new Set(people.flatMap(person => person.expertise || []).filter(Boolean))].sort());
      setResearchOptions([...new Set(people.flatMap(person => person.researchInterests || []).filter(Boolean))].sort());
    }).catch(() => {});
  }, []);

  const search = async (event) => {
    event?.preventDefault();
    setError(''); setNotice(''); setLoading(true); setSelectedFaculty(null);
    try {
      const { data } = await api.post('/faculty/smart-search', form);
      setResult(data);
      await loadHistory();
    } catch (err) { setError(err.message || 'Could not search faculty.'); }
    finally { setLoading(false); }
  };

  const openRequest = (item) => {
    setSelectedFaculty(item);
    setRequestForm({ category: 'Concept difficulty', urgency: 'medium', preferredContact: 'either', preferredTime: '' });
     };

  const sendRequest = async (event) => {
    event.preventDefault();
    if (!selectedFaculty) return;
    setRequestBusy(true); setError('');
    try {
      const matchedCourse = form.course || selectedFaculty.faculty.coursesTaught?.[0] || 'General Academic Support';
      await api.post('/support/requests', {
        faculty: selectedFaculty.faculty.id,
        courseName: matchedCourse,
        category: requestForm.category,
        urgency: requestForm.urgency,
        explanation: `Smart Faculty Search request. Student's description: ${form.searchText}\nRecommended match: ${selectedFaculty.score}%. Matching topics: ${(selectedFaculty.matchingTopics || []).join(', ')}.`,
        preferredContact: requestForm.preferredContact,
        preferredTime: requestForm.preferredTime
      });
      setNotice(`Academic support request sent to ${selectedFaculty.faculty.name}.`);
      setSelectedFaculty(null);
    } catch (err) { setError(err.message || 'Could not send the support request.'); }
    finally { setRequestBusy(false); }
  };

  const rate = async (searchId, feedback) => {
    try {
      await api.patch(`/faculty/smart-search/history/${searchId}/feedback`, { feedback });
      setHistory(items => items.map(item => String(item._id) === String(searchId) ? { ...item, feedback } : item));
      setNotice('Thank you. Your recommendation feedback was saved.');
    } catch (err) { setError(err.message || 'Could not save feedback.'); }
  };

  const replaySearch = (item) => {
    setForm({ searchText: item.searchText, course: item.course || '', department: item.department || '', expertiseFilter: item.expertiseFilter || '', researchFilter: item.researchFilter || '', availabilityOnly: Boolean(item.availabilityOnly) });
    setError(''); setNotice('Previous search loaded. Press Find faculty to refresh the recommendations.');
    setResult(null);
  };

  return <>
    <PageTitle eyebrow="MODULE 3 · FUNCTION 9" title="Smart Faculty Search" subtitle="Describe what you are struggling with. Compass compares your needs with faculty expertise and explains the best matches." action={<span className="smart-ai-badge"><Sparkles size={14}/> AI-assisted matching</span>}/>
    <Notice tone="success">{notice}</Notice>
    <Notice tone="error">{error}</Notice>

    <Panel title="Describe your academic need" subtitle="Use your own words. Mention topics, programming languages, courses or the problem you are facing.">
      <form className="smart-search-form" onSubmit={search}>
        <Field label="What do you need help with?">
          <Textarea rows={4} maxLength={3000} required minLength={8} value={form.searchText} onChange={e => setForm({ ...form, searchText: e.target.value })} placeholder="Example: I am struggling with recursion, linked lists, trees and C++ programming. I need someone who can explain these topics with practical examples."/>
        </Field>
        <div className="smart-filter-grid">
          <Field label="Course filter"><Input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} placeholder="e.g. Data Structures"/></Field>
          <Field label="Department"><Select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}><option value="">All departments</option>{departments.map(department => <option key={department} value={department}>{department}</option>)}</Select></Field>
          <Field label="Expertise filter"><Select value={form.expertiseFilter} onChange={e => setForm({ ...form, expertiseFilter: e.target.value })}><option value="">Any expertise</option>{expertiseOptions.map(item => <option key={item} value={item}>{item}</option>)}</Select></Field>
          <Field label="Research area"><Select value={form.researchFilter} onChange={e => setForm({ ...form, researchFilter: e.target.value })}><option value="">Any research area</option>{researchOptions.map(item => <option key={item} value={item}>{item}</option>)}</Select></Field>
        </div>
        <label className="smart-availability-filter"><input type="checkbox" checked={form.availabilityOnly} onChange={e => setForm({ ...form, availabilityOnly: e.target.checked })}/> Only show faculty with consultation availability listed</label>
        <div className="smart-form-bottom"><span>{form.searchText.length}/3000 characters</span><Button type="submit" disabled={loading || form.searchText.trim().length < 8}><Search size={15}/>{loading ? 'Finding matches…' : 'Find matching faculty'}</Button></div>
      </form>
      <div className="smart-examples"><span>Try an example:</span>{EXAMPLE_SEARCHES.map(example => <button key={example} type="button" onClick={() => setForm({ ...form, searchText: example })}>{example}</button>)}</div>
    </Panel>

    {loading && <Panel><div className="smart-loading"><Spinner/> Comparing your request with faculty profiles…</div></Panel>}

    {result && !loading && <Panel title="Recommended faculty" subtitle={`${result.total} faculty match(es), ranked by profile relevance.`} action={<span className="smart-result-label">Sorted by match score</span>}>
      {result.detectedTopics?.length > 0 && <div className="smart-detected-topics"><b>Topics identified:</b>{result.detectedTopics.map(topic => <span key={topic}>{topic}</span>)}</div>}
      <div className="smart-method-note"><Sparkles size={14}/>{result.matchingMethod}</div>
      {result.recommendations?.length ? <div className="smart-results-grid">{result.recommendations.map(item => <FacultyMatchCard key={item.faculty.id} item={item} onRequest={openRequest}/>)}</div> : <Empty title="No close matches found" description="Try including the course name, a programming language, or more specific academic topics. You can also remove the department filter."/>}
      {result.searchId && <div className="smart-result-feedback"><span>Were these recommendations useful?</span><button type="button" onClick={() => rate(result.searchId, 'helpful')}><ThumbsUp size={14}/> Helpful</button><button type="button" onClick={() => rate(result.searchId, 'not_helpful')}><ThumbsDown size={14}/> Not helpful</button></div>}
    </Panel>}

    {selectedFaculty && <div className="smart-modal-backdrop" role="presentation" onClick={() => setSelectedFaculty(null)}><section className="smart-request-modal" role="dialog" aria-modal="true" aria-labelledby="smart-request-title" onClick={e => e.stopPropagation()}>
      <div className="smart-modal-heading"><div><span>ACADEMIC SUPPORT</span><h2 id="smart-request-title">Request help from {selectedFaculty.faculty.name}</h2><p>{selectedFaculty.score}% match for your search</p></div><button type="button" className="icon-btn" onClick={() => setSelectedFaculty(null)} aria-label="Close"><X size={18}/></button></div>
      <form className="stack-form" onSubmit={sendRequest}>
        <Field label="Support category"><Select value={requestForm.category} onChange={e => setRequestForm({ ...requestForm, category: e.target.value })}><option>Concept difficulty</option><option>Programming help</option><option>Assignment support</option><option>Project guidance</option><option>Exam preparation</option></Select></Field>
        <div className="form-grid"><Field label="Urgency"><Select value={requestForm.urgency} onChange={e => setRequestForm({ ...requestForm, urgency: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></Select></Field><Field label="Preferred contact"><Select value={requestForm.preferredContact} onChange={e => setRequestForm({ ...requestForm, preferredContact: e.target.value })}><option value="either">Either</option><option value="online">Online</option><option value="in_person">In person</option></Select></Field></div>
        <Field label="Preferred meeting time (optional)"><Input value={requestForm.preferredTime} onChange={e => setRequestForm({ ...requestForm, preferredTime: e.target.value })} placeholder="e.g. Sunday after 10 AM"/></Field>
        <div className="smart-request-context"><b>Your search description will be attached:</b><p>{form.searchText}</p></div>
        <div className="smart-modal-actions"><Button variant="secondary" onClick={() => setSelectedFaculty(null)}>Cancel</Button><Button type="submit" disabled={requestBusy}>{requestBusy ? 'Sending…' : 'Send support request'} <ArrowRight size={14}/></Button></div>
      </form>
    </section></div>}

    <Panel title="Recent searches" subtitle="Revisit a previous academic search and refresh its recommendations." action={<span className="smart-history-count"><History size={14}/>{history.length} saved</span>}>
      {historyLoading ? <div className="smart-history-loading"><Spinner/></div> : history.length ? <div className="smart-history-list">{history.map(item => <div className="smart-history-row" key={item._id}><div className="smart-history-copy"><b>{item.searchText}</b><small><Clock3 size={12}/>{new Date(item.createdAt).toLocaleString()} · {(item.detectedTopics || []).join(', ') || 'General search'}</small></div><div className="smart-history-actions">{item.feedback && <span className="smart-feedback-state">{item.feedback === 'helpful' ? 'Helpful' : 'Not helpful'}</span>}<Button size="sm" variant="secondary" onClick={() => replaySearch(item)}>Use search again</Button></div></div>)}</div> : <Empty title="No previous searches" description="Your searches will appear here after you find matching faculty."/>}
    </Panel>

    <div className="smart-privacy-note"><MessageCircle size={15}/><span>Search descriptions are saved to your student search history so you can revisit them. They are not displayed publicly on the forum.</span></div>
  </>;
}