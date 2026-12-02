// Module 2 - Function 8: Academic Progress Tracker (Owner: Makib)
import AcademicTask from '../models/AcademicTask.js';
import User from '../models/User.js';
import { httpError, isValidId, publicUser } from '../utils/http.js';

const normalizeStatus = (percentage) => percentage >= 100 ? 'completed' : percentage > 0 ? 'in_progress' : 'pending';
const toClientTask = (task) => ({
  _id: task._id, title: task.title, description: task.description, course: task.course,
  deadline: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : '',
  priority: task.priority || 'medium', progress: task.completionPercentage,
  note: task.progressNote || '', status: task.status === 'completed' ? 'Completed' : task.status === 'in_progress' ? 'In Progress' : 'Not Started',
  studentId: task.student?._id || task.student, facultyId: task.faculty?._id || task.faculty,
  student: task.student && task.student.name ? publicUser(task.student) : undefined,
  subtasks: task.subtasks || [], progressHistory: task.progressHistory || [], submission: task.submission || {}
});
const scopedFilter = (user) => user.role === 'admin' ? {} : user.role === 'faculty' ? { faculty: user._id } : { student: user._id };

export async function list({ user }) {
  const [tasks, students] = await Promise.all([
    AcademicTask.find(scopedFilter(user)).populate('student').sort({ dueDate: 1, createdAt: -1 }),
    user.role === 'faculty' ? User.find({ role: 'student', isActive: true, accountStatus: 'approved' }).sort({ name: 1 }) : []
  ]);
  const mapped = tasks.map(toClientTask);
  const now = new Date();
  const overdue = mapped.filter(t => t.deadline && new Date(`${t.deadline}T23:59:59`) < now && t.progress < 100).length;
  const stale = tasks.filter(t => t.completionPercentage < 100 && (now - new Date(t.updatedAt)) > 5 * 86400000).length;
  const summary = { totalTasks: mapped.length, completed: mapped.filter(t => t.progress === 100).length, inProgress: mapped.filter(t => t.progress > 0 && t.progress < 100).length, notStarted: mapped.filter(t => t.progress === 0).length, overdue, averageProgress: mapped.length ? Math.round(mapped.reduce((sum, t) => sum + t.progress, 0) / mapped.length) : 0 };
  return { tasks: mapped, students: students.map(publicUser), summary, alerts: { overdue, stale } };
}

export async function create({ body, user }) {
  if (!body.title?.trim()) throw httpError('A task title is required.');
  const studentIds = Array.isArray(body.studentIds) && body.studentIds.length ? [...new Set(body.studentIds.map(String))] : (await User.find({ role: 'student', isActive: true, accountStatus: 'approved' }).select('_id')).map(s => String(s._id));
  if (!studentIds.length || studentIds.some(id => !isValidId(id))) throw httpError('Choose at least one valid student.');
  const validCount = await User.countDocuments({ _id: { $in: studentIds }, role: 'student', isActive: true, accountStatus: 'approved' });
  if (validCount !== studentIds.length) throw httpError('One or more selected students are unavailable.');
  const priority = ['low', 'medium', 'high', 'urgent'].includes(body.priority) ? body.priority : 'medium';
  const subtasks = Array.isArray(body.subtasks) ? body.subtasks.filter(s => s.title?.trim()).map(s => ({ title: s.title.trim() })) : [];
  const tasks = await AcademicTask.insertMany(studentIds.map(student => ({ title: body.title.trim(), course: body.course?.trim() || 'General academic support', description: body.description || '', dueDate: body.deadline || undefined, priority, subtasks, student, faculty: user._id })));
  return { tasks: tasks.map(toClientTask), message: `Task assigned to ${tasks.length} student(s).` };
}

async function getOwnedTask(id, user) {
  if (!isValidId(id)) throw httpError('Invalid task ID.');
  const task = await AcademicTask.findById(id);
  if (!task) throw httpError('Task not found.', 404);
  if (user.role === 'student' && String(task.student) !== String(user._id)) throw httpError('You can only access your own tasks.', 403);
  if (user.role === 'faculty' && String(task.faculty) !== String(user._id)) throw httpError('Task not found.', 404);
  return task;
}

export async function update({ params, body, user }) {
  const task = await getOwnedTask(params.id, user);
  if (user.role === 'student') {
    if (body.progress !== undefined) {
      const progress = Number(body.progress);
      if (!Number.isFinite(progress) || progress < 0 || progress > 100) throw httpError('Progress must be between 0 and 100.');
      task.completionPercentage = progress; task.status = normalizeStatus(progress);
      task.progressHistory.push({ percentage: progress, note: body.note === undefined ? task.progressNote : String(body.note).slice(0, 2000), updatedBy: user._id });
    }
    if (body.note !== undefined) task.progressNote = String(body.note).slice(0, 2000);
    if (body.subtasks !== undefined) {
      const allowed = new Set(task.subtasks.map(s => String(s._id)));
      for (const update of body.subtasks) if (allowed.has(String(update.id))) { const sub = task.subtasks.id(update.id); sub.completed = Boolean(update.completed); }
      if (task.subtasks.length) {
        const computed = Math.round(task.subtasks.filter(s => s.completed).length / task.subtasks.length * 100);
        task.completionPercentage = computed; task.status = normalizeStatus(computed);
        task.progressHistory.push({ percentage: computed, note: 'Progress recalculated from completed subtasks.', updatedBy: user._id });
      }
    }
    if (body.submission !== undefined) {
      task.submission = { ...(task.submission?.toObject?.() || task.submission || {}), url: String(body.submission.url || ''), description: String(body.submission.description || '').slice(0, 2000), submittedAt: new Date(), reviewStatus: 'submitted' };
    }
  } else if (user.role === 'faculty' || user.role === 'admin') {
    if (body.facultyFeedback !== undefined) { task.submission.facultyFeedback = String(body.facultyFeedback).slice(0, 3000); task.submission.reviewedAt = new Date(); }
    if (body.reviewStatus && ['accepted', 'revision_requested'].includes(body.reviewStatus)) { task.submission.reviewStatus = body.reviewStatus; task.submission.reviewedAt = new Date(); }
    if (body.title !== undefined) task.title = String(body.title).trim();
    if (body.description !== undefined) task.description = String(body.description);
    if (body.deadline !== undefined) task.dueDate = body.deadline || undefined;
    if (body.priority && ['low', 'medium', 'high', 'urgent'].includes(body.priority)) task.priority = body.priority;
  }
  await task.save(); await task.populate('student');
  return { task: toClientTask(task), message: 'Task updated successfully.' };
}
