import * as academic from '../services/academicService.js';
import * as auth from '../services/authService.js';
import * as users from '../services/userService.js';
import * as faculty from '../services/facultyService.js';
import * as facultySearch from '../services/facultySearchService.js';
// Generic controller adapter: each named route delegates to a readable service function.
export const handle = (operation, status = 200) => async (req, res, next) => {
  try { const service = auth[operation] || users[operation] || faculty[operation] || facultySearch[operation] || academic[operation]; const data = await service({ body: req.body, params: req.params, query: req.query, user: req.user }); res.status(status).json({ success: true, message: data.message, data, ...data }); } catch (error) { next(error); }
};
