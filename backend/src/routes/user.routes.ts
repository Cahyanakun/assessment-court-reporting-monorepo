import { Router, Request, Response } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User.entity';
import * as userService from '../services/user.service';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * /api/users/reporters/suggest:
 *   get:
 *     summary: Suggest reporters for a job
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: job_id
 *         required: true
 *         schema:
 *           type: string
 *         description: The Job ID to suggest reporters for
 *     responses:
 *       200:
 *         description: List of suggested and other reporters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 suggested:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 others:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request or validation error
 */
router.get('/reporters/suggest', async (req: Request, res: Response): Promise<void> => {
  try {
    const jobId = req.query.job_id as string;
    if (!jobId) {
      res.status(400).json({ message: 'job_id is required' });
      return;
    }
    const result = await userService.suggestReporters(jobId);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, reporter, editor]
 *         location:
 *           type: string
 *           nullable: true
 *         availability:
 *           type: boolean
 *         rate:
 *           type: number
 *         createdAt:
 *           type: string
 *         updatedAt:
 *           type: string
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       500:
 *         description: Server error
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const users = await userRepository.find();
    res.status(200).json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/users/reporters:
 *   get:
 *     summary: Get all reporters
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of reporters
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       500:
 *         description: Server error
 */
router.get('/reporters', async (req: Request, res: Response): Promise<void> => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const reporters = await userRepository.find({
      where: { role: UserRole.REPORTER },
    });
    res.status(200).json(reporters);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/users/editors:
 *   get:
 *     summary: Get all editors
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of editors
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       500:
 *         description: Server error
 */
router.get('/editors', async (req: Request, res: Response): Promise<void> => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const editors = await userRepository.find({
      where: { role: UserRole.EDITOR },
    });
    res.status(200).json(editors);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
