import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const token = (req.headers.authorization || '').startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Please sign in to continue.' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Account not found or inactive.' });
    req.user = user; next();
  } catch { return res.status(401).json({ success: false, message: 'Session is invalid or expired.' }); }
}
export const allowRoles = (...roles) => (req, res, next) => !req.user || !roles.includes(req.user.role) ? res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' }) : next();
