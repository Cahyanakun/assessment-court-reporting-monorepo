import { AppDataSource } from '../config/database';
import { Job, JobStatus, LocationType } from '../entities/Job.entity';
import { User, UserRole } from '../entities/User.entity';

export async function createJob(data: {
  case_name: string;
  duration: number;
  location_type: LocationType;
  location?: string;
}): Promise<Job> {
  const jobRepository = AppDataSource.getRepository(Job);
  const job = jobRepository.create({
    case_name: data.case_name,
    duration: data.duration,
    location_type: data.location_type,
    location: data.location,
    status: JobStatus.NEW,
  });
  return await jobRepository.save(job);
}

export async function getAllJobs(userId: string, role: string): Promise<Job[]> {
  const jobRepository = AppDataSource.getRepository(Job);
  if (role === 'admin') {
    return await jobRepository.find({
      relations: {
        reporter: true,
        editor: true,
      },
    });
  } else if (role === 'reporter') {
    return await jobRepository.find({
      where: { reporter: { id: userId } },
      relations: {
        reporter: true,
        editor: true,
      },
    });
  } else if (role === 'editor') {
    return await jobRepository.find({
      where: { editor: { id: userId } },
      relations: {
        reporter: true,
        editor: true,
      },
    });
  }
  return [];
}

export async function getJobById(id: string): Promise<Job> {
  const jobRepository = AppDataSource.getRepository(Job);
  const job = await jobRepository.findOne({
    where: { id },
    relations: {
      reporter: true,
      editor: true,
    },
  });
  if (!job) {
    throw new Error('Job not found');
  }
  return job;
}

export async function assignReporter(
  jobId: string,
  reporterId: string
): Promise<Job> {
  const jobRepository = AppDataSource.getRepository(Job);
  const userRepository = AppDataSource.getRepository(User);

  const job = await jobRepository.findOne({ where: { id: jobId } });
  if (!job) {
    throw new Error('Job not found');
  }

  const reporter = await userRepository.findOne({ where: { id: reporterId } });
  if (!reporter) {
    throw new Error('Reporter not found');
  }
  if (reporter.role !== UserRole.REPORTER) {
    throw new Error('User is not a reporter');
  }

  job.reporter = reporter;
  job.status = JobStatus.ASSIGNED;

  return await jobRepository.save(job);
}

export async function assignEditor(
  jobId: string,
  editorId: string
): Promise<Job> {
  const jobRepository = AppDataSource.getRepository(Job);
  const userRepository = AppDataSource.getRepository(User);

  const job = await jobRepository.findOne({ where: { id: jobId } });
  if (!job) {
    throw new Error('Job not found');
  }

  const editor = await userRepository.findOne({ where: { id: editorId } });
  if (!editor) {
    throw new Error('Editor not found');
  }
  if (editor.role !== UserRole.EDITOR) {
    throw new Error('User is not an editor');
  }

  job.editor = editor;

  return await jobRepository.save(job);
}

export async function updateStatus(
  jobId: string,
  status: JobStatus
): Promise<Job> {
  const jobRepository = AppDataSource.getRepository(Job);

  const job = await jobRepository.findOne({ where: { id: jobId } });
  if (!job) {
    throw new Error('Job not found');
  }

  job.status = status;

  return await jobRepository.save(job);
}
