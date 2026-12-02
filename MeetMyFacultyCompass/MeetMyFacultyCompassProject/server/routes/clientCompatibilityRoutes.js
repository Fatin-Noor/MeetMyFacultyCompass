import { Router } from 'express';
import { protect, allowRoles } from '../middlewares/authMiddleware.js';
import { networkFaculty, networkRequests, createNetworkRequest, updateNetworkRequest, forumList, forumCreate, forumComment } from '../controllers/clientCompatibilityController.js';

const router = Router();
router.get('/network/faculty', protect, networkFaculty);
router.get('/network/requests', protect, networkRequests);
router.post('/network/requests', protect, allowRoles('student'), createNetworkRequest);
router.patch('/network/requests/:id', protect, allowRoles('faculty'), updateNetworkRequest);
router.get('/forum', protect, forumList);
router.post('/forum', protect, forumCreate);
router.post('/forum/:id/comments', protect, forumComment);
export default router;
