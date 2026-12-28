# Deployment procedure

The application is prepared for deployment as one web service. Express serves the built React frontend and the API from the same origin.

## Step 1 - MongoDB Atlas

1. Create a cluster in your own MongoDB Atlas account.
2. Create a database user with access limited to the campus_feed database.
3. Configure Network Access to permit the deployment service's outbound IP addresses; do not expose your database credentials.
4. Copy the connection string and set the database name to campus_feed, for example:
   mongodb+srv://<user>:<password>@<cluster-host>/campus_feed?retryWrites=true&w=majority
5. URL-encode special characters in the database username and password if needed. Keep the connection string private.

## Step 2 - Git repository

Extract the submitted ZIP. Create your own Git repository for the contents of the project folder. Commit all source code and package-lock.json. Do not commit .env or node_modules.

## Step 3 - Render

1. Create a web service connected to that repository or use the included render.yaml as a Blueprint.
2. Set the build command to: npm ci --include=dev && npm run build
3. Set the start command to: npm start
4. Choose Node.js 22 or later (at least 22.12).
5. Set the private environment variables:
   - MONGODB_URI: your Atlas connection string.
   - JWT_SECRET: a random value of at least 32 characters, or use the generated secret from the Blueprint.
   - PORT: omit unless required; Render supplies the port.
6. Deploy. Examine build and runtime logs for errors.
7. Open your assigned HTTPS website URL and visit /api/health. Expected JSON: {"status":"ok"}.
8. Register a test account and verify creating posts, liking, unliking, adding comments and persistence after a restart.

## Step 4 - Submission

Add the actual deployed URL here only after verifying the deployment:

Live website: ______________________________________
Repository URL: https://github.com/gayathrivenugopal07/Week-4

Deployment has not been carried out from this workspace. The configuration is supplied for the student's own hosting account.

## Troubleshooting

- MongoDB authentication error: review username, password, role and connection string.
- Connection timeout: check cluster availability and network access settings.
- App does not start: verify JWT_SECRET, MONGODB_URI and runtime logs.
- Build error: use the supported Node version and install dev dependencies during the build.
- Port in use locally: stop other servers using port 5000 or update both backend and Vite proxy port consistently.

This is an academic capstone. Before using it for a wider public audience, review the included per-process rate limits, add abuse/moderation controls, consider secure cookie-based authentication or suitable token-storage controls, and configure database/infrastructure monitoring.
