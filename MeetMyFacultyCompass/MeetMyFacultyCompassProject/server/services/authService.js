// Module 1 - Function 1: Secure Login, Role-Based Access, and Dashboard
// Owner: Fatin Noor Hoque
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError, publicUser } from '../utils/http.js';
const createToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
export async function signup({ body }) { const { name, email, password, role = 'student' } = body; if (!name || !email || !password) throw httpError('Name, email, and password are required.'); if (String(password).length < 8) throw httpError('Password must be at least 8 characters.'); if (!['student', 'faculty'].includes(role)) throw httpError('Only student and faculty registration is allowed.'); const normalized = email.toLowerCase().trim(); if (await User.findOne({ email: normalized })) throw httpError('An account with this email already exists.', 409); const user = await User.create({ name, email: normalized, password: await bcrypt.hash(password, 12), role, accountStatus: 'pending' }); return { token: createToken(user), user: publicUser(user), message: 'Registration submitted for administrator approval.' }; }
export async function academicLogin({ body }) { const user = await User.findOne({ email: String(body.email || '').toLowerCase().trim() }).select('+password'); if (!user || !(await bcrypt.compare(body.password || '', user.password))) throw httpError('Invalid email or password.', 401); if (!user.isActive || user.accountStatus !== 'approved') throw httpError('This account is not approved or active.', 403); return { token: createToken(user), user: publicUser(user), message: 'Login successful.' }; }
export const currentUser = async ({ user }) => ({ user: publicUser(user) });
