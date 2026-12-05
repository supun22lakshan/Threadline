import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db';
import { User } from '../models/User';

async function seedAdmin(): Promise<void> {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword || adminPassword.length < 12) {
      throw new Error(
        'Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) in backend/.env'
      );
    }

    await connectDatabase();

    const existingUser = await User.findOne({ email: adminEmail }).select('_id role');
    if (existingUser) {
      if (existingUser.role !== 'admin') {
        throw new Error('ADMIN_EMAIL is already used by a non-admin account. Choose a dedicated admin email.');
      }
      console.log('Admin account already exists; credentials were not changed.');
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    await User.create({
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      firstName: 'Store',
      lastName: 'Administrator',
    });
    console.log('Admin account created successfully.');
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedAdmin();
