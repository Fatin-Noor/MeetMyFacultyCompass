import { Router } from 'express';
import { handle } from '../controllers/academicController.js';
import { allowRoles, protect } from '../middlewares/authMiddleware.js';

const router = Router();

// Function 9: Smart Faculty Search — keep these routes before /:id.
router.post('/smart-search', protect, allowRoles('student'), handle('smartFacultySearch', 200));
router.get('/smart-search/history', protect, allowRoles('student'), handle('getFacultySearchHistory'));
router.patch('/smart-search/history/:id/feedback', protect, allowRoles('student'), handle('rateFacultySearch'));

router.get('/', handle('facultyDirectory'));
router.get('/:id', handle('getUser'));

export default router;
