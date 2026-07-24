/**
 * Seeds the database with demo users covering all three roles.
 * More seed data (posts, drafts, scheduled posts) is added here as those
 * features are built.
 *
 * Usage:
 *   npm run seed            # insert/refresh demo data
 *   npm run seed:destroy    # wipe seeded collections
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const demoUsers = [
  {
    name: 'Ava Admin',
    email: 'admin@postcomposer.dev',
    password: 'Password123!',
    role: 'admin',
  },
  {
    name: 'Ethan Editor',
    email: 'editor@postcomposer.dev',
    password: 'Password123!',
    role: 'editor',
  },
  {
    name: 'Vera Viewer',
    email: 'viewer@postcomposer.dev',
    password: 'Password123!',
    role: 'viewer',
  },
];

const destroy = process.argv.includes('--destroy');

const run = async () => {
  await connectDB();

  if (destroy) {
    await User.deleteMany({ email: { $in: demoUsers.map((u) => u.email) } });
    console.log('[seed] Demo users removed.');
    await mongoose.connection.close();
    process.exit(0);
  }

  for (const userData of demoUsers) {
    // eslint-disable-next-line no-await-in-loop
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      console.log(`[seed] Skipping existing user: ${userData.email}`);
      // eslint-disable-next-line no-continue
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await User.create(userData);
    console.log(`[seed] Created ${userData.role}: ${userData.email}`);
  }

  console.log('\n[seed] Done. Demo credentials (password for all: Password123!):');
  demoUsers.forEach((u) => console.log(`  - ${u.role.padEnd(7)} ${u.email}`));

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
