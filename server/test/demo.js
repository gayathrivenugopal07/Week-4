// Local demonstration only: the data disappears when the process stops.
// Use npm start with MongoDB for the real application.
import { fileURLToPath } from 'node:url';
import { createApp } from '../app.js';
import { createMemoryStore } from './memoryStore.js';

const app = createApp({
  store: createMemoryStore(),
  jwtSecret: 'local-demo-secret-not-for-production',
  staticDir: fileURLToPath(new URL('../../client/dist', import.meta.url))
});
app.listen(5000, '127.0.0.1', () => {
  console.log('Temporary in-memory demo: http://localhost:5000');
});
