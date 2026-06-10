import { AppDataSource } from './config/database';
import { User } from './entities/User.entity';

async function main() {
  await AppDataSource.initialize();
  const repo = AppDataSource.getRepository(User);
  const users = await repo.find();
  console.log("USERS IN DATABASE:");
  users.forEach(u => {
    console.log(`Name: ${u.name}, Email: ${u.email}, Rate: ${u.rate} (Type: ${typeof u.rate})`);
  });
  await AppDataSource.destroy();
}

main();
