// Module 1 - Function 1: Secure Login, Role-Based Access, and Dashboard
// Owner: Fatin Noor Hoque
export default function ProtectedRoute({ user, roles, children }) { return user && (!roles || roles.includes(user.role)) ? children : null; }
