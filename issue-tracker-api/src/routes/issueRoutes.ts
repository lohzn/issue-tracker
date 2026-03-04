import { Router } from 'express';
import { createIssue, getIssueById, getIssueStats, listIssues, updateIssue, deleteIssue } from '../controllers/issueController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listIssues);
router.post('/', requireAuth, createIssue);
router.get('/stats', requireAuth, getIssueStats);
router.get('/:id', requireAuth, getIssueById);
router.put('/:id', requireAuth, updateIssue);
router.delete('/:id', requireAuth, deleteIssue);
export default router;