import { Router, Request, Response } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User.entity';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const users = await userRepository.find();
    res.status(200).json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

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
