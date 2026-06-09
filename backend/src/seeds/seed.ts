import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User.entity';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    console.log('Initializing database connection for seeding...');
    await AppDataSource.initialize();
    console.log('Database connected.');

    const userRepository = AppDataSource.getRepository(User);

    const usersToSeed = [
      {
        name: 'Admin User',
        email: 'admin@court.com',
        role: UserRole.ADMIN,
        location: 'Jakarta',
        rate: 0,
        availability: true,
      },
      {
        name: 'John Reporter',
        email: 'reporter@court.com',
        role: UserRole.REPORTER,
        location: 'Jakarta',
        rate: 2000,
        availability: true,
      },
      {
        name: 'Jane Editor',
        email: 'editor@court.com',
        role: UserRole.EDITOR,
        location: 'Jakarta',
        rate: 50000,
        availability: true,
      },
    ];

    const hashedPassword = await bcrypt.hash('password123', 10);

    for (const userData of usersToSeed) {
      const existingUser = await userRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const user = userRepository.create({
          ...userData,
          password: hashedPassword,
        });
        await userRepository.save(user);
        console.log(`Seeded user: ${userData.email}`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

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
