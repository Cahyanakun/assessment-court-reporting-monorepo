import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import * as jobController from '../controllers/job.controller';

const router = Router();

// Apply authentication middleware to all routes in this router
router.use(authenticate);

router.post('/', jobController.createJob);
router.get('/', jobController.getAllJobs);
router.get('/:id', jobController.getJobById);
router.patch('/:id/assign-reporter', jobController.assignReporter);
router.patch('/:id/assign-editor', jobController.assignEditor);
router.patch('/:id/status', jobController.updateStatus);

export default router;
