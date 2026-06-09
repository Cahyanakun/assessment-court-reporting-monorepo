import * as dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import { AppDataSource } from './config/database';

const app = express();
app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;

AppDataSource.initialize()
  .then(() => {
    console.log('Database connected successfully.');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error during Data Source initialization:', error);
    process.exit(1);
  });
