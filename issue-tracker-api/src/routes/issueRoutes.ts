import { Router } from 'express';
import { createIssue, getIssueById, getIssueStats, listIssues } from '../controllers/issueController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listIssues);
router.post('/', requireAuth, createIssue);
router.get('/stats', requireAuth, getIssueStats);
router.get('/:id', requireAuth, getIssueById);

export default router;