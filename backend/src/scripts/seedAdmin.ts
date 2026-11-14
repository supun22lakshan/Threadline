
import dns from 'dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db';
import { User } from '../models/User';

// Fix DNS resolution for MongoDB Atlas SRV connection
dns.setServers(['8.8.8.8', '8.8.4.4']);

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

    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('Admin account updated successfully.');
    } else {
      await User.create({
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        firstName: 'System',
        lastName: 'Admin',
      });
      console.log('Admin account created successfully.');
    }

    console.log(`Admin email: ${adminEmail}`);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedAdmin();
