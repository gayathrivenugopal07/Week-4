import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { cleanText, cleanEmail, validEmail, registrationError } from './validation.js';

export function createApp({ store, jwtSecret, staticDir, rateLimits = true }) {
  const app = express();
  if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) throw new Error('JWT secret must contain at least 32 bytes.');
  app.disable('x-powered-by');
  app.use(helmet());
  if (rateLimits) {
    app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many requests. Try again later.' } }));
    app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many authentication requests. Try again later.' } }));
  }
  app.use(express.json({ limit: '32kb' }));

  const safeUser = user => ({ id: user.id, name: user.name, email: user.email });
  const session = user => ({
    user: safeUser(user),
    token: jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: '1d', algorithm: 'HS256' })
  });

  async function authenticate(req, res, next) {
    const match = (req.get('Authorization') || '').match(/^Bearer ([^ ]+)$/);
    const token = match?.[1];
    if (!token) {
      return res.status(401).json({ message: 'Please log in first.' });
    }
    let payload;
    try {
      payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    } catch {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    const user = await store.findUserById(payload.sub);
    if (!user) return res.status(401).json({ message: 'Account not found.' });
    req.user = safeUser(user);
    next();
  }

  app.get('/api/health', (_req, res) => { const ready = store.isReady ? store.isReady() : true; res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' }); });

  app.post('/api/auth/register', async (req, res) => {
    const { password } = req.body || {};
    const name = cleanText(req.body?.name);
    const email = cleanEmail(req.body?.email);
    const error = registrationError({ name, email, password });
    if (error) return res.status(400).json({ message: error });
    if (await store.findUserByEmail(email)) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }
    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await store.createUser({ name, email, passwordHash });
      res.status(201).json(session(user));
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered.' });
      throw error;
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const email = cleanEmail(req.body?.email);
    const password = req.body?.password;
    if (!validEmail(email) || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ message: 'Enter a valid email and password.' });
    }
    const user = await store.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    res.json(session(user));
  });

  app.get('/api/auth/me', authenticate, (req, res) => res.json(req.user));
  app.get('/api/posts', authenticate, async (_req, res) => res.json(await store.listPosts()));

  app.post('/api/posts', authenticate, async (req, res) => {
    const text = cleanText(req.body?.text);
    if (!text || text.length > 500) return res.status(400).json({ message: 'Post must contain 1 to 500 characters.' });
    res.status(201).json(await store.createPost(req.user.id, text));
  });

  app.put('/api/posts/:id/like', authenticate, async (req, res) => {
    if (typeof req.body?.liked !== 'boolean') return res.status(400).json({ message: 'liked must be true or false.' });
    const post = await store.setLike(req.params.id, req.user.id, req.body.liked);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json(post);
  });

  app.post('/api/posts/:id/comments', authenticate, async (req, res) => {
    const text = cleanText(req.body?.text);
    if (!text || text.length > 300) return res.status(400).json({ message: 'Comment must contain 1 to 300 characters.' });
    const post = await store.addComment(req.params.id, req.user.id, text);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.status(201).json(post);
  });

  app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));
  if (staticDir) app.use(express.static(staticDir));

  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (error.status === 413) return res.status(413).json({ message: 'Request is too large.' });
    console.error(error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });

  return app;
}
