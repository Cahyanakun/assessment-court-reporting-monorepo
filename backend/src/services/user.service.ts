import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User.entity';
import { Job } from '../entities/Job.entity';

export async function suggestReporters(jobId: string) {
  const userRepository = AppDataSource.getRepository(User);
  const jobRepository = AppDataSource.getRepository(Job);

  const job = await jobRepository.findOne({ where: { id: jobId } });
  if (!job) {
    throw new Error('Job not found');
  }

  const reporters = await userRepository.find({
    where: { role: UserRole.REPORTER },
  });

  if (job.location_type === 'physical') {
    const jobLoc = (job.location || '').trim().toLowerCase();
    const suggested = reporters.filter((r) => {
      const repLoc = (r.location || '').trim().toLowerCase();
      return r.availability === true && repLoc === jobLoc && jobLoc !== '';
    });
    const others = reporters.filter((r) => {
      const repLoc = (r.location || '').trim().toLowerCase();
      return r.availability === true && (repLoc !== jobLoc || jobLoc === '');
    });
    return { suggested, others };
  } else {
    const suggested = reporters.filter((r) => r.availability === true);
    const others: User[] = [];
    return { suggested, others };
  }
}
