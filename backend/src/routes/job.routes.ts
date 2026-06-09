import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import * as jobController from '../controllers/job.controller';

const router = Router();

// Apply authentication middleware to all routes in this router
router.use(authenticate);

/**
 * @swagger
 * components:
 *   schemas:
 *     Job:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         case_name:
 *           type: string
 *         duration:
 *           type: integer
 *         location_type:
 *           type: string
 *           enum: [physical, remote]
 *         status:
 *           type: string
 *           enum: [NEW, ASSIGNED, TRANSCRIBED, REVIEWED, COMPLETED]
 *         reporter:
 *           type: object
 *           nullable: true
 *         editor:
 *           type: object
 *           nullable: true
 *         createdAt:
 *           type: string
 *         updatedAt:
 *           type: string
 */

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - case_name
 *               - duration
 *               - location_type
 *             properties:
 *               case_name:
 *                 type: string
 *               duration:
 *                 type: integer
 *               location_type:
 *                 type: string
 *                 enum: [physical, remote]
 *     responses:
 *       201:
 *         description: Job created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 */
router.post('/', jobController.createJob);

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     summary: Get all jobs
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all jobs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Job'
 */
router.get('/', jobController.getAllJobs);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get a job by ID
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID
 *     responses:
 *       200:
 *         description: Job details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       404:
 *         description: Job not found
 */
router.get('/:id', jobController.getJobById);

/**
 * @swagger
 * /api/jobs/{id}/assign-reporter:
 *   patch:
 *     summary: Assign a reporter to a job
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reporterId
 *             properties:
 *               reporterId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reporter assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       400:
 *         description: Bad request or validation error
 */
router.patch('/:id/assign-reporter', jobController.assignReporter);

/**
 * @swagger
 * /api/jobs/{id}/assign-editor:
 *   patch:
 *     summary: Assign an editor to a job
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - editorId
 *             properties:
 *               editorId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Editor assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       400:
 *         description: Bad request or validation error
 */
router.patch('/:id/assign-editor', jobController.assignEditor);

/**
 * @swagger
 * /api/jobs/{id}/status:
 *   patch:
 *     summary: Update job status
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [NEW, ASSIGNED, TRANSCRIBED, REVIEWED, COMPLETED]
 *     responses:
 *       200:
 *         description: Job status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       400:
 *         description: Bad request or validation error
 */
router.patch('/:id/status', jobController.updateStatus);

export default router;
