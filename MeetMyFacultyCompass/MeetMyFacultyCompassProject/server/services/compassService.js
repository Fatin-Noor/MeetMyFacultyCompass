import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Concern from '../models/Concern.js';
import SupportCase from '../models/SupportCase.js';
import Meeting from '../models/Meeting.js';
import Routine from '../models/Routine.js';
import Feedback from '../models/Feedback.js';
import { calculateMatch, detectTopics } from '../utils/topicMatcher.js';
import { canReadCase, caseFilterFor, httpError, isValidId, publicUser } from '../utils/http.js';

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const requireId = (id, label = 'record') => { if (!isValidId(id)) throw httpError(`Invalid ${label} ID.`); };
const ownFacultyCase = async (id, user) => {
  requireId(id, 'case');
  const supportCase = await SupportCase.findOne({ _id: id, faculty: user._id });
  if (!supportCase) throw httpError('Case not found.', 404);
  return supportCase;
};

export async function register({ body }) {
  const { name, email, password, role = 'student' } = body;
  if (!name || !email || !password) throw httpError('Name, email, and password are required.');
  if (String(password).length < 8) throw httpError('Password must be at least 8 characters.');
  if (!['student', 'faculty'].includes(role)) throw httpError('Only student and faculty self-registration is allowed.');
  const normalized = String(email).toLowerCase().trim();
  if (await User.findOne({ email: normalized })) throw httpError('An account with this email already exists.', 409);
  const user = await User.create({ name, email: normalized, password: await bcrypt.hash(password, 12), role });
  return { token: tokenFor(user._id), user: publicUser(user) };
}
export async function login({ body }) {
  const user = await User.findOne({ email: String(body.email || '').toLowerCase().trim() }).select('+password');
  if (!user || !user.isActive || !(await bcrypt.compare(body.password || '', user.password))) throw httpError('Invalid email or password.', 401);
  return { token: tokenFor(user._id), user: publicUser(user) };
}
export const me = async ({ user }) => ({ user: publicUser(user) });
export async function updateProfile({ body, user }) {
  const common = ['name', 'department', 'semester', 'courses', 'supportPreference', 'goals', 'phone', 'profilePicture', 'preferredMeetingTime', 'academicQualifications', 'awardsAndScholarships', 'publications'];
  const roleFields = user.role === 'faculty'
    ? ['designation', 'personalWebpage', 'teachingExperience', 'researchInterests', 'expertise', 'coursesTaught', 'supportTopics', 'availability', 'activeCaseLimit']
    : ['studentId', 'weakSubjects'];
  [...common, ...roleFields].forEach((field) => { if (body[field] !== undefined) user[field] = body[field]; });
  await user.save(); return { user: publicUser(user), message: 'Profile updated.' };
}
export async function createConcern({ body, user }) {
  const { course, category, urgency, description, confirmedTopics, type = 'support' } = body;
  if (!course || !category || !description) throw httpError('Course, category, and description are required.');
  const detectedTopics = detectTopics(description);
  const concern = await Concern.create({ student: user._id, type: type === 'anonymous' ? 'anonymous' : 'support', course, category, urgency: ['Low', 'Normal', 'High'].includes(urgency) ? urgency : 'Normal', description, detectedTopics, confirmedTopics: Array.isArray(confirmedTopics) ? confirmedTopics : detectedTopics, anonymousAlias: 'Anonymous student' });
  return { concern, message: 'Academic concern submitted.' };
}
export const myConcerns = async ({ user }) => ({ concerns: await Concern.find({ student: user._id }).sort({ createdAt: -1 }) });
export async function anonymousConcerns() { const concerns = await Concern.find({ type: 'anonymous', status: { $in: ['Submitted', 'Matched'] } }).sort({ createdAt: -1 }).lean(); return { concerns: concerns.map(({ student, ...item }) => item) }; }
export async function answerConcern({ params, body, user }) { requireId(params.id, 'question'); if (!body.response?.trim()) throw httpError('A response is required.'); const concern = await Concern.findOne({ _id: params.id, type: 'anonymous' }); if (!concern) throw httpError('Anonymous question not found.', 404); concern.facultyResponse = body.response.trim(); concern.respondedBy = user._id; concern.respondedAt = new Date(); concern.status = 'Matched'; await concern.save(); return { message: 'Academic response submitted.', concern: { id: concern._id, facultyResponse: concern.facultyResponse, respondedAt: concern.respondedAt } }; }
export async function convertConcern({ params, user }) { requireId(params.id, 'concern'); const concern = await Concern.findOne({ _id: params.id, student: user._id }); if (!concern) throw httpError('Concern not found.', 404); concern.type = 'support'; concern.status = 'Submitted'; await concern.save(); return { concern, message: 'Question converted to a private support concern.' }; }
export async function recommendations({ params, user }) { requireId(params.concernId, 'concern'); const concern = await Concern.findOne({ _id: params.concernId, student: user._id }); if (!concern) throw httpError('Concern not found.', 404); const faculty = await User.find({ role: 'faculty', isActive: true }); const workloadRows = await SupportCase.aggregate([{ $match: { status: { $in: ['Submitted', 'Under Review', 'Accepted', 'In Progress'] } } }, { $group: { _id: '$faculty', count: { $sum: 1 } } }]); const workload = new Map(workloadRows.map((row) => [String(row._id), row.count])); const results = faculty.map((person) => { person._activeCases = workload.get(String(person._id)) || 0; return { faculty: publicUser(person), ...calculateMatch(person, concern) }; }).sort((a, b) => b.score - a.score); return { recommendations: results, concern: { id: concern._id, course: concern.course, topics: concern.confirmedTopics } }; }
export async function createCase({ body, user }) { const { concernId, facultyId } = body; requireId(concernId, 'concern'); requireId(facultyId, 'faculty'); const concern = await Concern.findOne({ _id: concernId, student: user._id }); const faculty = await User.findOne({ _id: facultyId, role: 'faculty', isActive: true }); if (!concern || !faculty) throw httpError('Concern or faculty member not found.', 404); const supportCase = await SupportCase.create({ student: user._id, faculty: faculty._id, concern: concern._id, course: concern.course, topic: (concern.confirmedTopics || []).join(', '), events: [{ action: 'Case created', detail: `Support request sent to ${faculty.name}.`, actor: user._id }] }); concern.status = 'Matched'; await concern.save(); return { supportCase, message: `Support case ${supportCase.caseCode} created.` }; }
export async function listCases({ user }) { return { cases: await SupportCase.find(caseFilterFor(user)).populate('student', 'name email department semester').populate('faculty', 'name email department expertise').populate('concern', 'course category urgency description confirmedTopics type').sort({ updatedAt: -1 }) }; }
export async function getCase({ params, user }) { requireId(params.id, 'case'); const supportCase = await SupportCase.findById(params.id).populate('student', 'name email department semester').populate('faculty', 'name email department expertise').populate('concern'); if (!supportCase || !canReadCase(supportCase, user)) throw httpError('Case not found.', 404); const data = supportCase.toObject(); if (user.role === 'student') data.privateNotes = []; return { supportCase: data }; }
export async function changeCaseStatus({ params, body, user }) { if (!['Under Review', 'Accepted', 'In Progress', 'Resolved', 'Reopened', 'Declined'].includes(body.status)) throw httpError('Unsupported case status.'); requireId(params.id, 'case'); const supportCase = await SupportCase.findById(params.id); if (!supportCase || (user.role === 'faculty' && String(supportCase.faculty) !== String(user._id))) throw httpError('Case not found.', 404); supportCase.status = body.status; supportCase.events.push({ action: 'Status changed', detail: `Case status changed to ${body.status}.`, actor: user._id }); if (user.role === 'faculty') supportCase.lastFacultyResponseAt = new Date(); await supportCase.save(); return { supportCase, message: 'Case status updated.' }; }
export async function addNote({ params, body, user }) { const supportCase = await ownFacultyCase(params.id, user); if (!body.text?.trim()) throw httpError('Note text is required.'); supportCase.privateNotes.push({ text: body.text.trim(), faculty: user._id }); supportCase.events.push({ action: 'Private note added', detail: 'Faculty added a private note.', actor: user._id }); supportCase.lastFacultyResponseAt = new Date(); await supportCase.save(); return { message: 'Private note saved.' }; }
export async function saveSummary({ params, body, user }) { const supportCase = await ownFacultyCase(params.id, user); if (!body.text?.trim()) throw httpError('Summary text is required.'); supportCase.sessionSummary = { text: body.text.trim(), approved: true, approvedAt: new Date() }; supportCase.events.push({ action: 'Session summary approved', detail: 'Faculty approved the session summary.', actor: user._id }); supportCase.lastFacultyResponseAt = new Date(); await supportCase.save(); return { message: 'Session summary saved and approved.', sessionSummary: supportCase.sessionSummary }; }
export async function escalateCase({ params, body, user }) { requireId(params.id, 'case'); const supportCase = await SupportCase.findById(params.id); if (!supportCase) throw httpError('Case not found.', 404); supportCase.escalatedAt = new Date(); supportCase.events.push({ action: 'Case escalated', detail: body.reason || 'Case escalated by administrator.', actor: user._id }); await supportCase.save(); return { message: 'Case escalated.', supportCase }; }
export async function reassignCase({ params, body, user }) { requireId(params.id, 'case'); requireId(body.facultyId, 'faculty'); const [faculty, supportCase] = await Promise.all([User.findOne({ _id: body.facultyId, role: 'faculty', isActive: true }), SupportCase.findById(params.id)]); if (!faculty || !supportCase) throw httpError('Faculty member or case not found.', 404); const previousFaculty = supportCase.faculty; supportCase.faculty = faculty._id; supportCase.events.push({ action: 'Case reassigned', detail: `Case reassigned from ${previousFaculty} to ${faculty.name}.`, actor: user._id }); await supportCase.save(); return { message: `Case reassigned to ${faculty.name}.`, supportCase }; }
export async function addTask({ params, body, user }) { const supportCase = await ownFacultyCase(params.id, user); if (!body.title?.trim()) throw httpError('Task title is required.'); supportCase.tasks.push({ title: body.title.trim(), description: body.description || '', dueDate: body.dueDate || undefined }); supportCase.events.push({ action: 'Recovery task added', detail: `Task added: ${body.title.trim()}`, actor: user._id }); await supportCase.save(); return { tasks: supportCase.tasks, message: 'Recovery task added.' }; }
export async function updateTask({ params, body, user }) { requireId(params.id, 'case'); const supportCase = await SupportCase.findById(params.id); if (!supportCase || !canReadCase(supportCase, user)) throw httpError('Case not found.', 404); const task = supportCase.tasks.id(params.taskId); if (!task) throw httpError('Task not found.', 404); if (!['Not Started', 'In Progress', 'Completed'].includes(body.status)) throw httpError('Invalid task status.'); task.status = body.status; supportCase.events.push({ action: 'Task updated', detail: `Task ${task.title}: ${task.status}`, actor: user._id }); await supportCase.save(); return { tasks: supportCase.tasks, message: 'Task updated.' }; }
export async function addResource({ params, body, user }) { const supportCase = await ownFacultyCase(params.id, user); if (!body.title?.trim() || !body.url?.trim()) throw httpError('Resource title and URL are required.'); supportCase.resources.push({ title: body.title.trim(), url: body.url.trim(), type: body.type || 'Link' }); await supportCase.save(); return { resources: supportCase.resources, message: 'Resource added.' }; }
export async function listMeetings({ user }) { return { meetings: await Meeting.find(caseFilterFor(user)).populate('student', 'name').populate('faculty', 'name').populate('supportCase', 'caseCode course').sort({ startsAt: 1 }) }; }
export async function createMeeting({ body, user }) {
  const { caseId, startsAt, meetingType, locationOrLink } = body;
  requireId(caseId, 'case');
  const start = new Date(startsAt);
  const durationMinutes = Math.min(180, Math.max(15, Number(body.durationMinutes) || 30));
  if (!startsAt || Number.isNaN(start.getTime()) || start <= new Date()) throw httpError('Choose a valid case and a future meeting time.');
  const supportCase = await SupportCase.findOne({ _id: caseId, student: user._id });
  if (!supportCase) throw httpError('Support case not found.', 404);
  const end = new Date(start.getTime() + durationMinutes * 60000);
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(start);
  const get = (type) => parts.find(part => part.type === type)?.value;
  const minuteOfDay = Number(get('hour')) * 60 + Number(get('minute'));
  const endParts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(end);
  const endMinute = Number(endParts.find(part => part.type === 'hour')?.value) * 60 + Number(endParts.find(part => part.type === 'minute')?.value);
  if (minuteOfDay < 510 || endMinute > 1050) throw httpError('Faculty consultation requests must be within the typical working day (8:30 AM–5:30 PM).');
  const facultyRoutines = await Routine.find({ faculty: supportCase.faculty, day: new RegExp(`^${get('weekday')}$`, 'i') });
  const toMinutes = value => { const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i); if (!match) return NaN; let hour = Number(match[1]); const minute = Number(match[2]); const meridiem = match[3]?.toUpperCase(); if (meridiem === 'PM' && hour < 12) hour += 12; if (meridiem === 'AM' && hour === 12) hour = 0; return hour * 60 + minute; };
  const classConflict = facultyRoutines.some(r => { const classStart = toMinutes(r.startTime); const classEnd = toMinutes(r.endTime); return Number.isFinite(classStart) && Number.isFinite(classEnd) && minuteOfDay < classEnd && endMinute > classStart; });
  if (classConflict) throw httpError('The selected time overlaps a faculty class in the published routine. Choose another time.', 409);
  const existing = await Meeting.find({ faculty: supportCase.faculty, status: { $in: ['Requested', 'Confirmed'] } });
  const overlap = existing.some(m => { const mStart = new Date(m.startsAt).getTime(); const mEnd = mStart + (m.durationMinutes || 30) * 60000; return start.getTime() < mEnd && end.getTime() > mStart; });
  if (overlap) throw httpError('This faculty member already has a meeting at that time. Choose another slot.', 409);
  const meeting = await Meeting.create({ student: user._id, faculty: supportCase.faculty, supportCase: supportCase._id, startsAt: start, durationMinutes, meetingType, locationOrLink });
  supportCase.events.push({ action: 'Meeting requested', detail: `Meeting requested for ${start.toLocaleString()}.`, actor: user._id });
  await supportCase.save();
  return { meeting, message: 'Meeting request sent.' };
}
export async function updateMeeting({ params, body, user }) { requireId(params.id, 'meeting'); if (!['Confirmed', 'Completed', 'Cancelled'].includes(body.status)) throw httpError('Invalid meeting status.'); const meeting = await Meeting.findById(params.id); if (!meeting) throw httpError('Meeting not found.', 404); const participant = String(meeting.student) === String(user._id) || String(meeting.faculty) === String(user._id); if (user.role !== 'admin' && !participant) throw httpError('Not allowed.', 403); if (user.role === 'student' && body.status !== 'Cancelled') throw httpError('Students can only cancel their own meeting requests.', 403); if (user.role === 'faculty' && String(meeting.faculty) !== String(user._id)) throw httpError('Only the assigned faculty member can update this meeting.', 403); meeting.status = body.status; await meeting.save(); return { meeting, message: 'Meeting updated.' }; }
export async function progress({ user }) { const cases = await SupportCase.find(caseFilterFor(user)).populate('student', 'name').populate('faculty', 'name'); const tasks = cases.flatMap((item) => item.tasks.map((task) => ({ ...task.toObject(), caseCode: item.caseCode, course: item.course }))); const completedTasks = tasks.filter((task) => task.status === 'Completed').length; const overdueTasks = tasks.filter((task) => task.status !== 'Completed' && task.dueDate && new Date(task.dueDate) < new Date()).length; const topics = {}; cases.forEach((item) => (item.topic || '').split(',').map((x) => x.trim()).filter(Boolean).forEach((topic) => { topics[topic] = (topics[topic] || 0) + 1; })); const repeatedTopics = Object.entries(topics).filter(([, count]) => count >= 2).map(([topic, count]) => ({ topic, count })); const alerts = []; if (overdueTasks >= 2) alerts.push({ level: 'warning', title: 'Several tasks are overdue', detail: 'Review your recovery plan or contact the assigned faculty member.' }); if (repeatedTopics.length) alerts.push({ level: 'info', title: 'Repeated learning topics detected', detail: `Review repeated topics: ${repeatedTopics.map((item) => item.topic).join(', ')}.` }); return { summary: { totalCases: cases.length, openCases: cases.filter((item) => !['Resolved', 'Declined'].includes(item.status)).length, completedTasks, totalTasks: tasks.length, overdueTasks }, tasks, repeatedTopics, alerts }; }
export async function submitFeedback({ body, user }) { const { caseId, rating, clarity = rating, comment = '' } = body; requireId(caseId, 'case'); if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) throw httpError('Choose a valid resolved case and rating from 1 to 5.'); const supportCase = await SupportCase.findOne({ _id: caseId, student: user._id, status: 'Resolved' }); if (!supportCase) throw httpError('Feedback is available after a case is resolved.'); if (await Feedback.findOne({ supportCase: caseId })) throw httpError('Feedback has already been submitted for this case.', 409); const feedback = await Feedback.create({ student: user._id, faculty: supportCase.faculty, supportCase: supportCase._id, rating: Number(rating), clarity: Number(clarity), comment }); return { feedback, message: 'Thank you for your feedback.' }; }
export async function listFeedback({ user }) { const feedback = await Feedback.find(user.role === 'admin' ? {} : { faculty: user._id }).populate('student', 'name').populate('supportCase', 'caseCode course').sort({ createdAt: -1 }); const average = feedback.length ? feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length : 0; return { feedback, averageRating: Number(average.toFixed(1)) }; }
export async function dashboard({ user }) { const filter = caseFilterFor(user); const [recentCases, totalCases, openCases, upcomingMeetings, concerns] = await Promise.all([SupportCase.find(filter).sort({ updatedAt: -1 }).limit(6).populate('student', 'name').populate('faculty', 'name'), SupportCase.countDocuments(filter), SupportCase.countDocuments({ ...filter, status: { $nin: ['Resolved', 'Declined'] } }), Meeting.find({ ...filter, startsAt: { $gte: new Date() }, status: { $in: ['Requested', 'Confirmed'] } }).populate('student', 'name').populate('faculty', 'name').limit(5).sort({ startsAt: 1 }), user.role === 'student' ? Concern.countDocuments({ student: user._id }) : 0]); return { user: publicUser(user), stats: { totalCases, openCases, concerns }, recentCases, upcomingMeetings }; }
export async function adminFaculty() { const faculty = await User.find({ role: 'faculty', isActive: true }); return { faculty: faculty.map(publicUser) }; }
