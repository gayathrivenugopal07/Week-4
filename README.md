# WEEK 4 ASSIGNMENT - FULL STACK WEB DEVELOPMENT (MERN)

## Campus Feed | Option 2: Social Media Feed Application

**Student name:** Gayathri V  
**Roll / Register number:** ____________________  
**Department / Class:** B.E. CSE (Cybersecurity), pursuing 2025-2029  
**Submitted to:** ____________________  
**Date of submission:** ____________________

### 1. Aim

To design and develop a social media feed using the MERN stack, with user registration, login, text posts, likes and comments. This is the Week 4 capstone project for Full Stack Web Development.

### 2. About the project

Campus Feed is a small community platform. A user can register or log in, read posts shared by other users, create a post, like or unlike a post, and add a comment. React updates the feed after every successful API request. Express handles requests and validation; MongoDB stores the users and posts.

### 3. Technologies used

- MongoDB and Mongoose - database and models
- Express and Node.js - REST API
- React and Vite - frontend
- bcryptjs - password hashing
- JSON Web Token (JWT) - authentication
- Node test runner - automated API tests

### 4. Folder structure

```text
Week_4_MERN_Assignment/
  Assignment_Report.pdf     Assignment write-up
  README.md                  Aim, setup, testing and deployment
  package.json               Dependencies and commands
  package-lock.json          Locked dependency versions
  .env.example               Sample environment variables
  .gitignore
  render.yaml                Render deployment configuration
  client/
    index.html               HTML entry point
    vite.config.js           Vite server and API proxy
    src/
      main.jsx               React entry
      App.jsx                Login, registration, feed and posts
      api.js                 Fetch wrapper
      style.css              Responsive layout
  server/
    index.js                 MongoDB connection and server startup
    app.js                   Express middleware and API routes
    store.js                 MongoDB operations
    validation.js            Input checks
    models/
      User.js
      Post.js
    test/
      api.test.js            Automated API tests
      memoryStore.js         Temporary data store for tests only
      demo.js                Optional local preview with temporary data
  docs/
    test-results.txt
    build-results.txt
    deployment.md
    browser-check.txt
    screenshots/             Actual local demo screenshots
```

### 5. Steps to run the project locally

**Requirements:** Node.js 22.12 or newer, npm, and MongoDB (local Community Server or Atlas cluster).

1. Extract the ZIP and open the Week_4_MERN_Assignment folder in VS Code.
2. Open the terminal in the project folder.
3. Run `npm ci`.
4. Copy the .env.example file to .env. On Windows PowerShell: `Copy-Item .env.example .env`. On macOS/Linux: `cp .env.example .env`.
5. Generate a random secret with:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
   Set the generated value as JWT_SECRET in .env. Leave MONGODB_URI as the local value if MongoDB is running locally, or replace it with the connection string from your MongoDB Atlas cluster.
6. Start the development server:

   ```bash
   npm run dev
   ```
   Open http://localhost:5173. The backend runs on port 5000.
7. Register a new account and create a post. You can register another account to test likes and comments.

To create and serve the production build, use:

```bash
npm run build
npm start
```

Open http://localhost:5000. Stop the development server before starting the production server.

**Optional quick preview (without MongoDB):** run `npm ci`, `npm run build`, then `npm run demo` and visit http://localhost:5000. This is a test-only local demo; all data is temporarily held in memory and disappears on exit. Do not deploy it.

### 6. REST API

| Method | Path | Purpose | Login required |
|---|---|---|---|
| GET | /api/health | Health check | No |
| POST | /api/auth/register | Register a user | No |
| POST | /api/auth/login | Log in | No |
| GET | /api/auth/me | Restore session | Yes |
| GET | /api/posts | Get latest 100 posts | Yes |
| POST | /api/posts | Create a post | Yes |
| PUT | /api/posts/:id/like | Set like state | Yes |
| POST | /api/posts/:id/comments | Add a comment | Yes |

Example post body: `{"text":"Hello everyone!"}`. Example like body: `{"liked":true}`. Example comment body: `{"text":"Nice post!"}`.

Authenticated requests include the header `Authorization: Bearer <token>`.

### 7. Testing and debugging

Run `npm test`. This exercises real HTTP requests with both the original in-memory test store and a temporary real MongoDB instance. It does not use your configured production database. The first MongoDB test run downloads a MongoDB binary. See docs/REVIEW.md for the current verification results; the original captured logs remain in docs/ as the initial snapshot. Screenshots have been refreshed using the MongoDB demo.

Manual MongoDB test checklist (run after configuring your database):

- Register two test users, then log in with each account.
- Create a post as the first user and confirm the second user can see it.
- Like it, unlike it, then add a comment as the second user.
- Stop and restart the production server; verify the post and comment remain.
- Try an empty post and incorrect password; verify an error message appears.

### 8. Deployment

See docs/deployment.md. A Render configuration is included for the combined React/Express app and the database can be hosted on MongoDB Atlas. A live deployed URL is not included because a cloud account/database connection has not been provided.

### 9. Result

Campus Feed implements the required features for Option 2. The production build and automated API tests were checked successfully. The local MongoDB integration and reconnect persistence were verified during review. Your Atlas connection and public deployment still require your own environment configuration. Optional WebSockets are not implemented; the feed can be updated by pressing Reload.

### 10. Future scope

Real-time notifications, image uploads, user profiles and additional moderation controls could be implemented in future. The current version intentionally focuses on the basic features in the Week 4 assignment.

**Reference:** Week 4 - Capstone Project & Deployment, Full Stack Web Development (MERN), provided assignment handout.

## Review update

See `docs/REVIEW.md` for the current verification results. The test suite now includes a temporary real MongoDB instance as well as the original memory-store tests. The original report pages retain the initial test snapshot; the appended review addendum records the later checks.

Helmet response headers and per-process rate limits were added. Browser login works even if localStorage is blocked. Database readiness is checked by `/api/health`. The app still needs your own MongoDB URI and a hosting account for public deployment. No live deployment was performed.

For a local demo with a real temporary MongoDB process, run `npm run build` followed by `npm run demo:mongo`. Visit http://localhost:5000. It downloads a MongoDB binary on first use and discards demo data on shutdown.
