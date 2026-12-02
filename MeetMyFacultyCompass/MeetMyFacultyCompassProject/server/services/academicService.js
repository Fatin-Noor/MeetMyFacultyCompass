// Academic modules: database queries live here, not in route files.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Routine from '../models/Routine.js';
import CounselingSlot from '../models/CounselingSlot.js';
import CounselingRequest from '../models/CounselingRequest.js';
import Announcement from '../models/Announcement.js';
import ForumPost from '../models/ForumPost.js';
import Resource from '../models/Resource.js';
import ResourceAccessRequest from '../models/ResourceAccessRequest.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import SupportRequest from '../models/SupportRequest.js';
import { httpError, isValidId, publicUser } from '../utils/http.js';

const id = (value, label = 'record') => { if (!isValidId(value)) throw httpError(`Invalid ${label} ID.`); };
const token = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
const page = (query) => ({ page: Math.max(1, Number(query.page) || 1), limit: Math.min(100, Math.max(1, Number(query.limit) || 50)) });
const owner = (item, user, field = 'faculty') => user.role === 'admin' || String(item[field]?._id || item[field]) === String(user._id);

// Module 1: identity and profile
export async function signup({ body }) { const { name, email, password, role = 'student' } = body; if (!name || !email || !password) throw httpError('Name, email, and password are required.'); if (String(password).length < 8) throw httpError('Password must be at least 8 characters.'); if (!['student', 'faculty'].includes(role)) throw httpError('Only student and faculty registration is allowed.'); const normalized = email.toLowerCase().trim(); if (await User.findOne({ email: normalized })) throw httpError('An account with this email already exists.', 409); const user = await User.create({ name, email: normalized, password: await bcrypt.hash(password, 12), role, accountStatus: 'pending' }); return { token: token(user), user: publicUser(user), message: 'Registration submitted for administrator approval.' }; }
export async function academicLogin({ body }) { const user = await User.findOne({ email: String(body.email || '').toLowerCase().trim() }).select('+password'); if (!user || !(await bcrypt.compare(body.password || '', user.password))) throw httpError('Invalid email or password.', 401); if (!user.isActive || user.accountStatus !== 'approved') throw httpError('This account is not approved or active.', 403); return { token: token(user), user: publicUser(user), message: 'Login successful.' }; }
export const currentUser = async ({ user }) => ({ user: publicUser(user) });
export async function updateOwnProfile({ body, user }) { const allowed = ['name', 'phone', 'profilePicture', 'department', 'studentId', 'semester', 'registeredCourses', 'weakSubjects', 'preferredMeetingTime', 'learningGoals', 'preferredSupportType', 'designation', 'personalWebpage', 'academicQualifications', 'trainingExperience', 'teachingExperience', 'researchInterests', 'publications', 'awardsAndScholarships', 'previousEmployment', 'coursesTaught', 'technicalSkills', 'supportTopics', 'counselingAvailability', 'preferredProblemCategories', 'expertise', 'availability']; allowed.forEach((key) => { if (body[key] !== undefined) user[key] = body[key]; }); await user.save(); return { user: publicUser(user), message: 'Profile updated.' }; }
export async function listUsers({ query }) { const { page: current, limit } = page(query); const filter = query.role ? { role: query.role } : {}; const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip((current - 1) * limit).limit(limit), User.countDocuments(filter)]); return { users: users.map(publicUser), total, page: current }; }
export async function getUser({ params }) { id(params.id, 'user'); const user = await User.findById(params.id); if (!user) throw httpError('User not found.', 404); return { user: publicUser(user) }; }
export async function updateUser({ params, body }) { id(params.id, 'user'); const user = await User.findById(params.id); if (!user) throw httpError('User not found.', 404); ['name', 'department', 'phone', 'role', 'accountStatus', 'isActive'].forEach((key) => { if (body[key] !== undefined) user[key] = body[key]; }); await user.save(); return { user: publicUser(user), message: 'User updated.' }; }
export async function updateUserStatus({ params, body }) { if (!['pending', 'approved', 'rejected', 'inactive'].includes(body.accountStatus)) throw httpError('Choose a valid account status.'); return updateUser({ params, body: { accountStatus: body.accountStatus, isActive: body.accountStatus === 'approved' } }); }
export async function updateUserRole({ params, body }) { if (!['student', 'faculty', 'admin'].includes(body.role)) throw httpError('Choose a valid role.'); return updateUser({ params, body: { role: body.role } }); }
export async function facultyDirectory({ query }) { const faculty = await User.find({ role: 'faculty', accountStatus: 'approved', isActive: true, ...(query.department ? { department: query.department } : {}) }).select('-password'); return { faculty: faculty.map(publicUser) }; }

// Module 2: routines, appointments, announcements, and forum
export const listRoutines = async ({ query }) => ({ routines: await Routine.find({ ...(query.department ? { department: query.department } : {}), ...(query.semester ? { semester: query.semester } : {}) }).populate('faculty', 'name designation').sort({ day: 1, startTime: 1 }) });
export async function createRoutine({ body }) { for (const key of ['department', 'semester', 'courseCode', 'courseTitle']) if (!body[key]) throw httpError(`${key} is required.`); return { routine: await Routine.create(body), message: 'Routine created.' }; }
export async function updateRoutine({ params, body }) { id(params.id, 'routine'); const routine = await Routine.findByIdAndUpdate(params.id, body, { new: true, runValidators: true }); if (!routine) throw httpError('Routine not found.', 404); return { routine, message: 'Routine updated.' }; }
export async function deleteRoutine({ params }) { id(params.id, 'routine'); if (!await Routine.findByIdAndDelete(params.id)) throw httpError('Routine not found.', 404); return { message: 'Routine deleted.' }; }
export const listSlots = async ({ user }) => ({ slots: await CounselingSlot.find(user.role === 'faculty' ? { faculty: user._id } : { date: { $gte: new Date() } }).populate('faculty', 'name designation').sort({ date: 1, startTime: 1 }) });
export async function createSlot({ body, user }) { if (!body.date || !body.startTime || !body.endTime) throw httpError('Date, start time, and end time are required.'); return { slot: await CounselingSlot.create({ ...body, faculty: user._id }), message: 'Availability slot added.' }; }
export async function updateSlot({ params, body, user }) { id(params.id, 'slot'); const slot = await CounselingSlot.findById(params.id); if (!slot || !owner(slot, user)) throw httpError('Slot not found.', 404); Object.assign(slot, body); await slot.save(); return { slot, message: 'Slot updated.' }; }
export async function deleteSlot({ params, user }) { id(params.id, 'slot'); const slot = await CounselingSlot.findById(params.id); if (!slot || !owner(slot, user)) throw httpError('Slot not found.', 404); await slot.deleteOne(); return { message: 'Slot deleted.' }; }
export async function createCounselingRequest({ body, user }) { id(body.slot, 'slot'); if (!body.reason) throw httpError('A meeting reason is required.'); const slot = await CounselingSlot.findOne({ _id: body.slot, isBooked: false }); if (!slot) throw httpError('This meeting slot is unavailable.', 409); const request = await CounselingRequest.create({ ...body, student: user._id, faculty: slot.faculty }); slot.isBooked = true; await slot.save(); return { request, message: 'Meeting request sent.' }; }
export const myCounselingRequests = async ({ user }) => ({ requests: await CounselingRequest.find({ student: user._id }).populate('faculty', 'name email').populate('slot').sort({ createdAt: -1 }) });
export const facultyCounselingRequests = async ({ user }) => ({ requests: await CounselingRequest.find({ faculty: user._id }).populate('student', 'name email studentId').populate('slot').sort({ createdAt: -1 }) });
export async function updateCounselingRequest({ params, body, user }) { id(params.id, 'request'); const request = await CounselingRequest.findById(params.id); if (!request || !owner(request, user)) throw httpError('Meeting request not found.', 404); if (!['approved', 'rejected', 'alternative_suggested'].includes(body.status)) throw httpError('Choose a valid meeting response.'); request.status = body.status; request.facultyResponse = body.facultyResponse || ''; request.alternativeDate = body.alternativeDate; request.alternativeStartTime = body.alternativeStartTime; request.alternativeEndTime = body.alternativeEndTime; await request.save(); return { request, message: 'Meeting request updated.' }; }
export const listAnnouncements = async () => ({ announcements: await Announcement.find().populate('author', 'name role').sort({ createdAt: -1 }) });
export async function createAnnouncement({ body, user }) { if (!body.title || !body.description) throw httpError('Title and description are required.'); return { announcement: await Announcement.create({ ...body, author: user._id }), message: 'Announcement published.' }; }
export async function deleteAnnouncement({ params, user }) { id(params.id, 'announcement'); const item = await Announcement.findById(params.id); if (!item || !owner(item, user, 'author')) throw httpError('Announcement not found.', 404); await item.deleteOne(); return { message: 'Announcement deleted.' }; }
export const listForumPosts = async () => { const posts = await ForumPost.find().populate('author', 'name role').populate('comments.user', 'name role').sort({ pinned: -1, createdAt: -1 }); return { posts: posts.map(post => { const item = post.toObject(); if (item.anonymous) item.author = { name: 'Anonymous student', role: 'student' }; return item; }) }; };
export async function getForumPost({ params }) { id(params.id, 'post'); const post = await ForumPost.findById(params.id).populate('author', 'name role').populate('comments.user', 'name role'); if (!post) throw httpError('Forum post not found.', 404); const item = post.toObject(); if (item.anonymous) item.author = { name: 'Anonymous student', role: 'student' }; return { post: item }; }
export async function createForumPost({ body, user }) { if (!body.title || !body.description) throw httpError('Title and description are required.'); if (body.category === 'Announcement' && !['faculty', 'admin'].includes(user.role)) throw httpError('Only faculty members can publish announcements.', 403); return { post: await ForumPost.create({ ...body, anonymous: user.role === 'student' && Boolean(body.anonymous), author: user._id }), message: 'Forum post created.' }; }
export async function commentOnForumPost({ params, body, user }) { id(params.id, 'post'); if (!body.content?.trim()) throw httpError('Comment content is required.'); const post = await ForumPost.findById(params.id); if (!post) throw httpError('Forum post not found.', 404); post.comments.push({ user: user._id, content: body.content.trim() }); await post.save(); return { post, message: 'Comment added.' }; }
export async function deleteForumPost({ params, user }) { id(params.id, 'post'); const post = await ForumPost.findById(params.id); if (!post || !owner(post, user, 'author')) throw httpError('Forum post not found.', 404); await post.deleteOne(); return { message: 'Forum post deleted.' }; }

// Module 3: resources, faculty network, and private support
export const listResources = async ({ query, user }) => ({ resources: await Resource.find({ ...(query.semester ? { semester: query.semester } : {}), $or: [{ isRestricted: false }, { faculty: user?._id }] }).populate('faculty', 'name email').sort({ createdAt: -1 }) });
export async function getResource({ params, user }) { id(params.id, 'resource'); const resource = await Resource.findById(params.id).populate('faculty', 'name email'); if (!resource) throw httpError('Resource not found.', 404); if (resource.isRestricted && !owner(resource, user)) throw httpError('Request access to this restricted resource first.', 403); return { resource }; }
export async function createResource({ body, user }) { if (!body.title || !body.resourceUrl) throw httpError('Title and resource URL are required.'); return { resource: await Resource.create({ ...body, faculty: user._id }), message: 'Resource shared.' }; }
export async function updateResource({ params, body, user }) { id(params.id, 'resource'); const resource = await Resource.findById(params.id); if (!resource || !owner(resource, user)) throw httpError('Resource not found.', 404); Object.assign(resource, body); await resource.save(); return { resource, message: 'Resource updated.' }; }
export async function deleteResource({ params, user }) { id(params.id, 'resource'); const resource = await Resource.findById(params.id); if (!resource || !owner(resource, user)) throw httpError('Resource not found.', 404); await resource.deleteOne(); return { message: 'Resource deleted.' }; }
export async function requestResourceAccess({ body, user }) { id(body.resource, 'resource'); const resource = await Resource.findById(body.resource); if (!resource || !resource.isRestricted) throw httpError('Restricted resource not found.', 404); if (await ResourceAccessRequest.findOne({ student: user._id, resource: resource._id, status: 'pending' })) throw httpError('A pending access request already exists.', 409); const request = await ResourceAccessRequest.create({ ...body, student: user._id, resource: resource._id, studentId: user.studentId, department: user.department, semester: user.semester }); return { request, message: 'Resource access request sent.' }; }
export const myResourceRequests = async ({ user }) => ({ requests: await ResourceAccessRequest.find({ student: user._id }).populate('resource').sort({ createdAt: -1 }) });
export const facultyResourceRequests = async ({ user }) => ({ requests: await ResourceAccessRequest.find().populate({ path: 'resource', match: { faculty: user._id } }).populate('student', 'name email studentId').sort({ createdAt: -1 }).then((requests) => requests.filter((request) => request.resource)) });
export async function updateResourceRequest({ params, body, user }) { id(params.id, 'request'); const request = await ResourceAccessRequest.findById(params.id).populate('resource'); if (!request || !request.resource || !owner(request.resource, user)) throw httpError('Resource access request not found.', 404); if (!['approved', 'rejected'].includes(body.status)) throw httpError('Choose approved or rejected.'); request.status = body.status; request.facultyResponse = body.facultyResponse || ''; await request.save(); return { request, message: 'Resource request updated.' }; }
export async function createConnectionRequest({ body, user }) { id(body.faculty, 'faculty'); if (!body.reason) throw httpError('A connection reason is required.'); const faculty = await User.findOne({ _id: body.faculty, role: 'faculty', accountStatus: 'approved' }); if (!faculty) throw httpError('Faculty member not found.', 404); const request = await ConnectionRequest.create({ ...body, student: user._id }); return { request, message: 'Faculty connection request sent.' }; }
export const myConnectionRequests = async ({ user }) => ({ requests: await ConnectionRequest.find({ student: user._id }).populate('faculty', 'name email').sort({ createdAt: -1 }) });
export const facultyConnectionRequests = async ({ user }) => ({ requests: await ConnectionRequest.find({ faculty: user._id }).populate('student', 'name email studentId').sort({ createdAt: -1 }) });
export async function updateConnectionRequest({ params, body, user }) { id(params.id, 'request'); const request = await ConnectionRequest.findOne({ _id: params.id, faculty: user._id }); if (!request) throw httpError('Connection request not found.', 404); if (!['approved', 'rejected', 'recommended'].includes(body.status)) throw httpError('Choose a valid response.'); request.status = body.status; request.facultyResponse = body.facultyResponse || ''; await request.save(); return { request, message: 'Connection request updated.' }; }
export async function createSupportRequest({ body, user }) {
  id(body.faculty, 'faculty');
  for (const key of ['courseName', 'category', 'explanation']) if (!String(body[key] || '').trim()) throw httpError(`${key} is required.`);
  const faculty = await User.findOne({ _id: body.faculty, role: 'faculty', accountStatus: 'approved', isActive: true });
  if (!faculty) throw httpError('Faculty member not found.', 404);
  const request = await SupportRequest.create({ student: user._id, faculty: faculty._id, courseName: body.courseName, category: body.category, urgency: ['low','medium','high','urgent'].includes(body.urgency) ? body.urgency : 'medium', explanation: body.explanation, preferredContact: ['online','in_person','either'].includes(body.preferredContact) ? body.preferredContact : 'either', preferredTime: body.preferredTime || '' });
  return { request, message: 'Private support request sent.' };
}
export const mySupportRequests = async ({ user }) => ({ requests: await SupportRequest.find({ student: user._id }).populate('faculty', 'name email department designation').sort({ lastActivityAt: -1 }) });
export const facultySupportRequests = async ({ user }) => ({ requests: await SupportRequest.find(user.role === 'admin' ? {} : { faculty: user._id }).populate('student', 'name email studentId department semester').populate('faculty', 'name email department').sort({ lastActivityAt: -1 }) });
export async function updateSupportRequest({ params, body, user }) {
  id(params.id, 'request');
  const filter = user.role === 'admin' ? { _id: params.id } : { _id: params.id, faculty: user._id };
  const request = await SupportRequest.findOne(filter);
  if (!request) throw httpError('Support request not found.', 404);
  const allowed = ['under_review', 'accepted', 'rejected', 'more_information_needed', 'in_progress', 'resolved', 'closed'];
  if (!allowed.includes(body.status)) throw httpError('Choose a valid support status.');
  request.status = body.status;
  if (body.facultyResponse !== undefined) request.facultyResponse = String(body.facultyResponse).slice(0, 3000);
  request.lastActivityAt = new Date();
  await request.save();
  return { request, message: 'Support request updated.' };
}
export async function addSupportMessage({ params, body, user }) {
  id(params.id, 'request');
  const request = await SupportRequest.findOne({ _id: params.id, $or: [{ student: user._id }, { faculty: user._id }] });
  if (!request) throw httpError('Support request not found.', 404);
  const text = String(body.text || '').trim();
  if (!text) throw httpError('Message cannot be empty.');
  if (['resolved', 'closed', 'rejected'].includes(request.status)) throw httpError('This support request is closed for replies.', 409);
  request.messages.push({ sender: user._id, senderRole: user.role, text });
  request.lastActivityAt = new Date();
  await request.save();
  return { request, message: 'Private message sent.' };
}
export async function getSupportRequest({ params, user }) {
  id(params.id, 'request');
  const filter = user.role === 'admin' ? { _id: params.id } : { _id: params.id, $or: [{ student: user._id }, { faculty: user._id }] };
  const request = await SupportRequest.findOne(filter).populate('student', 'name email studentId').populate('faculty', 'name email department designation').populate('messages.sender', 'name role');
  if (!request) throw httpError('Support request not found.', 404);
  return { request };
}
