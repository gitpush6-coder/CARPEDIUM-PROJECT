import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import User from '../src/models/User.js';

dotenv.config();

async function createAdmin() {
  const [name, email, password] = process.argv.slice(2);
  if (!name || !email || !password) {
    console.error('Usage: node scripts/create-admin.mjs "<Name>" "<email>" "<password>"');
    process.exit(1);
  }

  const db = await connectDatabase();
  if (!db.connected) {
    console.error('Failed to connect to MongoDB:', db.reason);
    process.exit(1);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await User.hashPassword(password);
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    existing.name = name.trim();
    existing.passwordHash = passwordHash;
    existing.role = 'admin';
    existing.isActive = true;
    existing.isEmailVerified = true;
    await existing.save();
    console.log(`Admin account updated: ${existing.email} (${existing._id})`);
  } else {
    const admin = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
    });
    console.log(`Admin account created: ${admin.email} (${admin._id})`);
  }

  await disconnectDatabase();
}

createAdmin().catch(async (err) => {
  console.error(err);
  await disconnectDatabase();
  process.exit(1);
});
