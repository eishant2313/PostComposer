import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

/**
 * Thin runtime entry point: connect to the real database, then start
 * listening. Kept separate from app.js so tests can import the Express
 * app directly (via Supertest) without triggering a real DB connection
 * or binding a port. See server/tests/README.md for the testing setup.
 */
connectDB();

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(
    `[server] PostComposer API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
  );
});

// Gracefully handle unhandled promise rejections instead of crashing silently.
process.on('unhandledRejection', (err) => {
  console.error(`[server] Unhandled rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

export default app;
