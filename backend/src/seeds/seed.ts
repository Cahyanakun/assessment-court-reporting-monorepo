import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User.entity';
import { Job, JobStatus, LocationType } from '../entities/Job.entity';
import { Payment, PaymentRoleType, PaymentStatus } from '../entities/Payment.entity';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    console.log('Initializing database connection for seeding...');
    await AppDataSource.initialize();
    console.log('Database connected.');

    console.log('Truncating tables: payments, jobs, users...');
    await AppDataSource.query('TRUNCATE TABLE payments CASCADE;');
    await AppDataSource.query('TRUNCATE TABLE jobs CASCADE;');
    await AppDataSource.query('TRUNCATE TABLE users CASCADE;');
    console.log('Tables truncated successfully.');

    const userRepository = AppDataSource.getRepository(User);
    const jobRepository = AppDataSource.getRepository(Job);
    const paymentRepository = AppDataSource.getRepository(Payment);

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Seed Users
    console.log('Seeding users...');
    const usersData = [
      {
        name: 'Admin User',
        email: 'admin@court.com',
        role: UserRole.ADMIN,
        location: 'Jakarta',
        rate: 0,
        availability: true,
        password: hashedPassword,
      },
      {
        name: 'John Reporter',
        email: 'reporter@court.com',
        role: UserRole.REPORTER,
        location: 'Jakarta',
        rate: 2000,
        availability: true,
        password: hashedPassword,
      },
      {
        name: 'Budi Santoso',
        email: 'budi@court.com',
        role: UserRole.REPORTER,
        location: 'Bandung',
        rate: 2000,
        availability: true,
        password: hashedPassword,
      },
      {
        name: 'Sari Wijaya',
        email: 'sari@court.com',
        role: UserRole.REPORTER,
        location: 'Jakarta',
        rate: 2000,
        availability: true,
        password: hashedPassword,
      },
      {
        name: 'Jane Editor',
        email: 'editor@court.com',
        role: UserRole.EDITOR,
        location: 'Jakarta',
        rate: 50000,
        availability: true,
        password: hashedPassword,
      },
      {
        name: 'Rina Putri',
        email: 'rina@court.com',
        role: UserRole.EDITOR,
        location: 'Jakarta',
        rate: 50000,
        availability: true,
        password: hashedPassword,
      },
    ];

    const seededUsers: { [email: string]: User } = {};
    for (const uData of usersData) {
      const user = userRepository.create(uData);
      const savedUser = await userRepository.save(user);
      seededUsers[savedUser.email] = savedUser;
      console.log(`Seeded user: ${savedUser.name} (${savedUser.email})`);
    }

    // 2. Seed Jobs
    console.log('Seeding jobs...');
    const jobsToCreate = [
      {
        case_name: 'Mr. Whiskers vs Captain Woofington - Backyard Dispute',
        duration: 90,
        location_type: LocationType.PHYSICAL,
        location: 'Jakarta',
        status: JobStatus.NEW,
        reporter: null,
        editor: null,
      },
      {
        case_name: 'The Great Hamster Heist',
        duration: 45,
        location_type: LocationType.REMOTE,
        location: null,
        status: JobStatus.ASSIGNED,
        reporter: seededUsers['reporter@court.com'],
        editor: null,
      },
      {
        case_name: 'Penguin Family Inheritance Case',
        duration: 60,
        location_type: LocationType.PHYSICAL,
        location: 'Bandung',
        status: JobStatus.TRANSCRIBED,
        reporter: seededUsers['budi@court.com'],
        editor: null,
      },
      {
        case_name: 'Koala vs Panda - Bamboo Territory Arbitration',
        duration: 120,
        location_type: LocationType.PHYSICAL,
        location: 'Jakarta',
        status: JobStatus.COMPLETED,
        reporter: seededUsers['sari@court.com'],
        editor: seededUsers['editor@court.com'],
      },
    ];

    const createdJobs: Job[] = [];
    for (const jData of jobsToCreate) {
      const job = jobRepository.create(jData);
      const savedJob = await jobRepository.save(job);
      createdJobs.push(savedJob);
      console.log(`Seeded job: ${savedJob.case_name} (Status: ${savedJob.status})`);
    }

    // 3. Seed Payments for Job #4
    console.log('Seeding payments...');
    const completedJob = createdJobs.find(
      (j) => j.case_name === 'Koala vs Panda - Bamboo Territory Arbitration'
    );

    if (completedJob) {
      const sariWijaya = seededUsers['sari@court.com'];
      const janeEditor = seededUsers['editor@court.com'];

      // Payment for Reporter
      const reporterPayment = paymentRepository.create({
        job: completedJob,
        user: sariWijaya,
        role_type: PaymentRoleType.REPORTER,
        amount: completedJob.duration * Number(sariWijaya.rate),
        status: PaymentStatus.PENDING,
      });
      await paymentRepository.save(reporterPayment);
      console.log(`Seeded payment for Reporter: ${sariWijaya.name} (${reporterPayment.amount})`);

      // Payment for Editor
      const editorPayment = paymentRepository.create({
        job: completedJob,
        user: janeEditor,
        role_type: PaymentRoleType.EDITOR,
        amount: Number(janeEditor.rate),
        status: PaymentStatus.PENDING,
      });
      await paymentRepository.save(editorPayment);
      console.log(`Seeded payment for Editor: ${janeEditor.name} (${editorPayment.amount})`);
    }

    console.log('\n--- Seeding Summary ---');
    console.log('Seeded Users:');
    const allUsers = await userRepository.find();
    allUsers.forEach((u) => console.log(`- ${u.name} [${u.role}] (${u.email})`));

    console.log('\nSeeded Jobs:');
    const allJobs = await jobRepository.find({ relations: { reporter: true, editor: true } });
    allJobs.forEach((j) => {
      const repName = j.reporter ? j.reporter.name : 'None';
      const edName = j.editor ? j.editor.name : 'None';
      console.log(`- ${j.case_name} [Status: ${j.status}, Reporter: ${repName}, Editor: ${edName}]`);
    });

    console.log('----------------------\n');
    console.log('Seeding completed successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed.');
    }
  }
}

seed();
