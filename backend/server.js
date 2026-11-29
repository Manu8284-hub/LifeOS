import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';
import { connectDB, isDatabaseConnected } from './config/db.js';
import { registerClient } from './services/sseService.js';
import { protect } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();
import authRoutes from './routes/authRoutes.js';
import logRoutes from './routes/logRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import futureRoutes from './routes/futureRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import studyRoutes from './routes/studyRoutes.js';
import codingRoutes from './routes/codingRoutes.js';
import sleepRoutes from './routes/sleepRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import screenTimeRoutes from './routes/screenTimeRoutes.js';
import fitnessRoutes from './routes/fitnessRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { success: false, message: 'Too many AI requests. Please wait a moment and try again.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { success: false, message: 'Too many authentication attempts. Please wait 15 minutes.' },
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/sleep', sleepRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/screen-time', screenTimeRoutes);
app.use('/api/fitness', fitnessRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/future', futureRoutes);
app.use('/api/achievements', achievementRoutes);
app.get('/api/events', protect, registerClient);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'LifeOS AI backend is running.', demoMode: !isDatabaseConnected(), database: isDatabaseConnected() ? 'connected' : 'demo' });
});

app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  const server = app.listen(port, () => {
    console.log(`LifeOS AI backend running on http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Stop the existing backend process or set a different PORT in backend/.env.`);
    } else {
      console.error('Backend server failed to start:', error.message);
    }
    process.exitCode = 1;
  });
};

startServer().catch((error) => {
  console.error('Backend startup failed:', error.message);
  process.exitCode = 1;
});
