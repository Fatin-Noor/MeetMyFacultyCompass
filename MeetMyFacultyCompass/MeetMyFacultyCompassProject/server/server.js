
import 'dotenv/config';
import 'express-async-errors';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;

async function start() {
  console.log('Starting MeetMyFaculty Compass backend...');
  console.log('Connecting to MongoDB Atlas...');

  await connectDB();

  console.log('MongoDB connection established successfully!');

  app.listen(port, () => {
    console.log(
      `MeetMyFaculty Compass API running at http://localhost:${port}`
    );
  });
}

start().catch((error) => {
  console.error('\n========== SERVER STARTUP ERROR ==========');
  console.error('Full error:', error);
  console.error('Error name:', error.name);
  console.error('Error message:', error.message);
  console.error('Error code:', error.code);
  console.error('Error cause:', error.cause);
  console.error('===========================================\n');

  process.exit(1);
});
