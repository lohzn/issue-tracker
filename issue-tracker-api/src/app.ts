import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import issueRoutes from './routes/issueRoutes';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);

export default app;