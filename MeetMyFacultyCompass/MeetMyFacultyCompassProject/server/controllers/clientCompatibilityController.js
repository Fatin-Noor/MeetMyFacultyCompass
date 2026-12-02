// Compatibility adapters keep the supplied Compass UI unchanged while the
// database uses the clearer route/controller/service/model structure.
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import ForumPost from '../models/ForumPost.js';
import { httpError, isValidId, publicUser } from '../utils/http.js';

const connectionView = (request) => ({
  _id: request._id,
  studentId: request.student?._id || request.student,
  facultyId: request.faculty?._id || request.faculty,
  student: request.student ? publicUser(request.student) : undefined,
  faculty: request.faculty ? publicUser(request.faculty) : undefined,
  status: request.status[0].toUpperCase() + request.status.slice(1),
  createdAt: request.createdAt
});

// Module 2 - Function 5: Course and Faculty Network | Owner: Fatin
export async function networkFaculty(req, res, next) {
  try {
    const faculty = await User.find({ role: 'faculty', accountStatus: 'approved', isActive: true });
    res.json({ success: true, faculty: faculty.map(publicUser) });
  } catch (error) { next(error); }
}

export async function networkRequests(req, res, next) {
  try {
    const filter = req.user.role === 'student' ? { student: req.user._id } : req.user.role === 'faculty' ? { faculty: req.user._id } : {};
    const requests = await ConnectionRequest.find(filter).populate('student').populate('faculty').sort({ createdAt: -1 });
    res.json({ success: true, requests: requests.map(connectionView) });
  } catch (error) { next(error); }
}

export async function createNetworkRequest(req, res, next) {
  try {
    if (!isValidId(req.body.facultyId)) throw httpError('Choose a valid faculty member.');
    const faculty = await User.findOne({ _id: req.body.facultyId, role: 'faculty', isActive: true });
    if (!faculty) throw httpError('Faculty member not found.', 404);
    if (await ConnectionRequest.findOne({ student: req.user._id, faculty: faculty._id, status: 'pending' })) throw httpError('A connection request is already pending.', 409);
    const request = await ConnectionRequest.create({ student: req.user._id, faculty: faculty._id, courseName: req.body.courseName || '', reason: req.body.reason || 'Academic support connection request.' });
    await request.populate(['student', 'faculty']);
    res.status(201).json({ success: true, request: connectionView(request) });
  } catch (error) { next(error); }
}

export async function updateNetworkRequest(req, res, next) {
  try {
    if (!isValidId(req.params.id)) throw httpError('Invalid request ID.');
    const request = await ConnectionRequest.findOne({ _id: req.params.id, faculty: req.user._id });
    if (!request) throw httpError('Connection request not found.', 404);
    const value = String(req.body.status || '').toLowerCase();
    if (!['approved', 'rejected', 'recommended'].includes(value)) throw httpError('Choose Approved, Rejected, or Recommended.');
    request.status = value;
    request.facultyResponse = req.body.facultyResponse || '';
    await request.save(); await request.populate(['student', 'faculty']);
    res.json({ success: true, request: connectionView(request) });
  } catch (error) { next(error); }
}

// Module 1 - Function 4: Teacher and Student Public Forum | Owner: Fatin
const forumView = (post) => ({ ...post.toObject(), content: post.description });
export async function forumList(req, res, next) {
  try { const posts = await ForumPost.find().populate('author', 'name role').populate('comments.user', 'name role').sort({ createdAt: -1 }); res.json({ success: true, posts: posts.map(forumView) }); } catch (error) { next(error); }
}
export async function forumCreate(req, res, next) {
  try {
    if (!req.body.title?.trim() || !(req.body.content || req.body.description)?.trim()) throw httpError('Title and content are required.');
    const post = await ForumPost.create({ title: req.body.title.trim(), description: (req.body.content || req.body.description).trim(), category: req.body.category || 'Discussion', author: req.user._id });
    await post.populate('author', 'name role'); res.status(201).json({ success: true, post: forumView(post) });
  } catch (error) { next(error); }
}
export async function forumComment(req, res, next) {
  try {
    if (!isValidId(req.params.id) || !req.body.content?.trim()) throw httpError('A valid post and comment are required.');
    const post = await ForumPost.findById(req.params.id); if (!post) throw httpError('Post not found.', 404);
    post.comments.push({ user: req.user._id, content: req.body.content.trim() }); await post.save();
    await post.populate(['author', 'comments.user']); res.json({ success: true, post: forumView(post) });
  } catch (error) { next(error); }
}
