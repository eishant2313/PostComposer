import { Router } from 'express';
import { getAnalyticsSummary } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Analytics are read-only data derived from posts — every authenticated
// role (including viewer) can see them; there's nothing to write here.
router.get('/summary', protect, getAnalyticsSummary);

export default router;
