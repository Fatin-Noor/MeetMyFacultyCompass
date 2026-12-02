// Module 1 - Function 2: Student Academic Profile
// Owner: Redoan Hasan Rafin
import User from '../models/User.js';
import { httpError, isValidId, publicUser } from '../utils/http.js';
export async function updateOwnProfile({ body, user }) { const fields = ['name', 'studentId', 'department', 'semester', 'registeredCourses', 'weakSubjects', 'learningGoals', 'preferredSupportType', 'preferredMeetingTime', 'phone', 'profilePicture']; fields.forEach((field) => { if (body[field] !== undefined) user[field] = body[field]; }); await user.save(); return { user: publicUser(user), message: 'Profile updated.' }; }
export async function listUsers() { const users = await User.find().sort({ createdAt: -1 }); return { users: users.map(publicUser) }; }
export async function getUser({ params }) { if (!isValidId(params.id)) throw httpError('Invalid user ID.'); const user = await User.findById(params.id); if (!user) throw httpError('User not found.', 404); return { user: publicUser(user) }; }
export async function updateUser({ params, body }) { const result = await getUser({ params }); const user = await User.findById(result.user.id); ['name', 'department', 'phone', 'role', 'accountStatus', 'isActive'].forEach((field) => { if (body[field] !== undefined) user[field] = body[field]; }); await user.save(); return { user: publicUser(user), message: 'User updated.' }; }
export const updateUserStatus = ({ params, body }) => updateUser({ params, body: { accountStatus: body.accountStatus, isActive: body.accountStatus === 'approved' } });
export const updateUserRole = ({ params, body }) => updateUser({ params, body: { role: body.role } });
