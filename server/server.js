import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import expensesRouter from './routes/expenses.js';
import peopleRouter from './routes/people.js';

dotenv.config({ override: true });

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '..', 'client', 'dist');
const clientIndex = path.join(clientDist, 'index.html');

if (!MONGO_URI) {
  console.error('MONGO_URI is missing. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.');
  process.exit(1);
}

const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json());

app.use('/api/people', peopleRouter);
app.use('/api/expenses', expensesRouter);

app.use('/api', (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

if (fs.existsSync(clientIndex)) {
  app.use(express.static(clientDist));
  app.get(/.*/, (req, res) => {
    res.sendFile(clientIndex);
  });
}

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Send a valid JSON body.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`SplitEasy API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

start();
