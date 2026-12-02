import { useEffect, useMemo, useState, Activity, AlertTriangle, CalendarDays, CheckCircle2, ClipboardList, Users, Plus, FileText, Clock3, errorMessage, Button, Field, Input, Select, Textarea, PageTitle, Panel, Notice, Status, StatCard, Empty, Spinner, api, useAuth } from '../components/PageDependencies.js';

const blank = { title: '', course: '', description: '', deadline: '', priority: 'medium', studentIds: [], subtasksText: '' };
const pct = (n) => `${Math.max(0, Math.min(100, Number(n) || 0))}%`;

export default function AcademicTrackerPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]); const [students, setStudents] = useState([]); const [summary, setSummary] = useState({}); const [alerts, setAlerts] = useState({});
  const [form, setForm] = useState(blank); const [notes, setNotes] = useState({}); const [progressDraft, setProgressDraft] = useState({}); const [submissions, setSubmissions] = useState({}); const [feedback, setFeedback] = useState({});
  const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false);
  const load = async () => { try { const { data } = await api.get('/academic-tasks'); setTasks(data.tasks || []); setStudents(data.students || []); setSummary(data.summary || {}); setAlerts(data.alerts || {}); } catch (e) { setError(errorMessage(e)); } };
  useEffect(() => { load(); }, []);
  const create = async (e) => { e.preventDefault(); setBusy(true); setError(''); setNotice(''); try { const subtasks = form.subtasksText.split('\n').map(title => title.trim()).filter(Boolean).map(title => ({ title })); const { data } = await api.post('/academic-tasks', { ...form, subtasks }); setNotice(data.message || 'Academic task assigned.'); setForm(blank); await load(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); } };
  const patch = async (task, payload) => { setError(''); setNotice(''); try { const { data } = await api.patch(`/academic-tasks/${task._id}`, payload); setNotice(data.message || 'Task updated.'); await load(); } catch (e) { setError(errorMessage(e)); } };
  const studentTasks = useMemo(() => tasks, [tasks]);
  if (!tasks && !error) return <Spinner/>;
  return <>
    <PageTitle eyebrow="MODULE 2 · FUNCTION 8" title="Academic Progress Tracker" subtitle="Faculty assign academic work, students update progress, and both sides can review task history and submissions."/>
    <Notice tone="success">{notice}</Notice><Notice tone="error">{error}</Notice>
    <div className="stats-grid">
      <StatCard label="Assigned tasks" value={summary.totalTasks ?? tasks.length} caption="Tasks in your workspace" icon={ClipboardList}/>
      <StatCard label="Completed" value={summary.completed ?? tasks.filter(t => t.progress === 100).length} caption="100% progress" icon={CheckCircle2} color="green"/>
      <StatCard label="Average progress" value={`${summary.averageProgress ?? 0}%`} caption="Across visible tasks" icon={Activity}/>
      <StatCard label="Overdue" value={summary.overdue ?? 0} caption="Incomplete past-deadline tasks" icon={AlertTriangle} color="orange"/>
    </div>
    {user.role === 'faculty' && <Panel title="Assign academic task" subtitle="Assign one task to selected students, or leave the selection empty to assign it to all active students.">
      <form className="stack-form" onSubmit={create}>
        <div className="form-grid">
          <Field label="Task title"><Input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Data Structures assignment"/></Field>
          <Field label="Course / subject"><Input value={form.course} onChange={e=>setForm({...form,course:e.target.value})} placeholder="e.g. CSE 221"/></Field>
          <Field label="Deadline"><Input type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})}/></Field>
          <Field label="Priority"><Select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></Select></Field>
        </div>
        <Field label="Instructions"><Textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Explain requirements, expected output and submission instructions."/></Field>
        <Field label="Assign to students"><Select multiple value={form.studentIds} onChange={e=>setForm({...form,studentIds:[...e.target.selectedOptions].map(o=>o.value)})} hint="Use Ctrl (Windows) to select multiple students. Leave empty to assign to all active students.">{students.map(s=><option key={s.id} value={s.id}>{s.name} · {s.studentId || s.email}</option>)}</Select></Field>
        <Field label="Subtasks / milestones (optional)"><Textarea rows={3} value={form.subtasksText} onChange={e=>setForm({...form,subtasksText:e.target.value})} placeholder={'Create outline\nComplete implementation\nTest and prepare submission'} hint="Enter one milestone per line. Students can tick them off; progress is calculated from these milestones."/></Field>
        <div className="form-footer"><span className="muted-note">Each selected student receives an individual progress record.</span><Button type="submit" disabled={busy}>{busy?'Assigning…':'Assign task'} <Plus size={15}/></Button></div>
      </form>
    </Panel>}
    {user.role === 'faculty' && <Panel title="Students needing attention" subtitle="These are advisory flags based on overdue work or no recent task update.">
      <div className="stats-grid"><StatCard label="Overdue tasks" value={alerts.overdue ?? 0} caption="Incomplete after deadline" icon={AlertTriangle} color="orange"/><StatCard label="Stale progress" value={alerts.stale ?? 0} caption="No update for more than 5 days" icon={Clock3}/></div>
    </Panel>}
    <Panel title={user.role === 'faculty' ? 'Student progress monitor' : user.role === 'admin' ? 'Academic task overview' : 'My assigned academic tasks'} subtitle={user.role === 'faculty' ? 'Review each student separately, including their progress notes, milestones and submissions.' : 'Update your completion percentage, record progress notes and submit your work.'}>
      {studentTasks.length ? <div className="list-stack">{studentTasks.map(t => {
        const overdue = t.deadline && new Date(`${t.deadline}T23:59:59`) < new Date() && t.progress < 100;
        return <article className="feedback-card" key={t._id}>
          <div className="concern-card-top"><div><strong>{t.title}</strong><small>{t.course || 'General academic support'} · {user.role === 'student' ? 'Assigned by faculty' : (t.student?.name || 'Student')}</small></div><Status>{t.status}</Status></div>
          <div className="faculty-tags"><span>{(t.priority || 'medium').toUpperCase()} PRIORITY</span>{t.deadline && <span>{overdue ? 'OVERDUE · ' : 'DUE · '}{t.deadline}</span>}</div>
          {t.description && <p>{t.description}</p>}
          <div className="concern-card-top"><b>{t.progress}% complete</b><span className="muted-note">{t.subtasks?.length ? `${t.subtasks.filter(s=>s.completed).length}/${t.subtasks.length} milestones` : 'Manual progress update'}</span></div>
          <div className="progress-bar"><span style={{width:pct(t.progress)}}/></div>
          {t.subtasks?.length > 0 && <div className="list-stack">{t.subtasks.map(s=><label className="case-row" key={s._id}><input type="checkbox" checked={Boolean(s.completed)} disabled={user.role!=='student'} onChange={e=>patch(t,{subtasks:[{id:s._id,completed:e.target.checked}]})}/><span>{s.title}</span></label>)}</div>}
          {user.role === 'student' && <div className="stack-form">
            <Field label="Completion percentage"><Input type="range" min="0" max="100" value={progressDraft[t._id] ?? t.progress ?? 0} onChange={e=>setProgressDraft({...progressDraft,[t._id]:Number(e.target.value)})}/></Field>
            <Field label="Progress note"><Textarea rows={2} value={notes[t._id] ?? t.note ?? ''} onChange={e=>setNotes({...notes,[t._id]:e.target.value})} placeholder="What have you completed? What is blocking you?"/></Field>
            <Button variant="secondary" size="sm" onClick={()=>patch(t,{progress:Number(progressDraft[t._id] ?? t.progress),note:notes[t._id] ?? t.note})}>Save progress update</Button>
            <Field label="Submission link (optional)"><Input value={submissions[t._id] ?? t.submission?.url ?? ''} onChange={e=>setSubmissions({...submissions,[t._id]:e.target.value})} placeholder="Google Drive / OneDrive share link"/></Field>
            <Field label="Submission description"><Textarea rows={2} value={notes[`${t._id}-submission`] ?? t.submission?.description ?? ''} onChange={e=>setNotes({...notes,[`${t._id}-submission`]:e.target.value})}/></Field>
            <Button size="sm" onClick={()=>patch(t,{submission:{url:submissions[t._id] ?? t.submission?.url,description:notes[`${t._id}-submission`] ?? t.submission?.description}})}>Submit work for review</Button>
          </div>}
          {user.role !== 'student' && <div className="stack-form"><small>Submission: {t.submission?.reviewStatus || 'not_submitted'} {t.submission?.url && <a href={t.submission.url} target="_blank" rel="noreferrer">Open submission</a>}</small><Field label="Faculty feedback"><Textarea rows={2} value={feedback[t._id] ?? t.submission?.facultyFeedback ?? ''} onChange={e=>setFeedback({...feedback,[t._id]:e.target.value})}/></Field><div className="form-footer"><Button size="sm" variant="secondary" onClick={()=>patch(t,{facultyFeedback:feedback[t._id] ?? t.submission?.facultyFeedback,reviewStatus:'revision_requested'})}>Request revision</Button><Button size="sm" onClick={()=>patch(t,{facultyFeedback:feedback[t._id] ?? t.submission?.facultyFeedback,reviewStatus:'accepted'})}>Accept submission</Button></div></div>}
          {t.progressHistory?.length > 0 && <details><summary>Progress history ({t.progressHistory.length})</summary><div className="list-stack">{[...t.progressHistory].reverse().slice(0,8).map(h=><small key={h._id}>{new Date(h.createdAt).toLocaleString()} · {h.percentage}% · {h.note}</small>)}</div></details>}
          {t.submission?.facultyFeedback && <Notice tone="info">Faculty feedback: {t.submission.facultyFeedback}</Notice>}
        </article>;
      })}</div> : <Empty title="No academic tasks yet" description={user.role==='faculty'?'Assign a task to start monitoring student progress.':'Tasks assigned by your faculty members will appear here.'}/>}
    </Panel>
  </>;
}
