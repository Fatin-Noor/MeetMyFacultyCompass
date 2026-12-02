import * as compassService from '../services/compassService.js';

// Controllers keep HTTP concerns here; database queries remain in compassService.
export const handle = (operation, status = 200) => async (req, res, next) => {
  try {
    const data = await compassService[operation]({ body: req.body, params: req.params, user: req.user });
    res.status(status).json({ success: true, message: data.message, data, ...data });
  } catch (error) { next(error); }
};
export const health = (req, res) => res.json({ success: true, message: 'MeetMyFaculty Compass API is running', data: { status: 'ok', service: 'MeetMyFaculty Compass API', time: new Date().toISOString() } });
