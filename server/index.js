import 'dotenv/config';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { mongoStore } from './store.js';
import User from './models/User.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET === 'replace_this_with_a_long_random_secret') {
  console.error('Set MONGODB_URI and a private JWT_SECRET of at least 32 characters in .env.');
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  // Wait for the unique email index before taking registrations.
  await User.init();
  const staticDir = fileURLToPath(new URL('../client/dist', import.meta.url));
  const app = createApp({ store: mongoStore, jwtSecret: JWT_SECRET, staticDir });
  const server = app.listen(Number(PORT), '0.0.0.0', () => console.log('Campus Feed running at http://localhost:' + PORT));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  });
} catch (error) {
  console.error('Unable to start the application:', error.message);
  process.exit(1);
}
