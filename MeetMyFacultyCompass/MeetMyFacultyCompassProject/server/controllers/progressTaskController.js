// Module 2 - Function 8: Academic Progress Tracker
// Owner: Makib
import * as progressTasks from '../services/progressTaskService.js';

const respond = (operation, status = 200) => async (req, res, next) => {
  try {
    const data = await progressTasks[operation]({ params: req.params, body: req.body, user: req.user });
    res.status(status).json({ success: true, ...data });
  } catch (error) { next(error); }
};

export const listProgressTasks = respond('list');
export const createProgressTask = respond('create', 201);
export const updateProgressTask = respond('update');
