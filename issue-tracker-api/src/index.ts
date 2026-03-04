import 'dotenv/config';
import app from './app';
import prisma from './config/db';

const PORT = process.env.PORT || 5000;

const start = async () => {
  await prisma.$connect();
  console.log('Database connected');

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});