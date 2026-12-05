import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { env } from '../config/env';

interface AuthRequestBody {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
  };
}

function createAuthResponse(user: {
  _id: unknown;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}): AuthResponse {
  const token = jwt.sign(
    {
      userId: String(user._id),
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: '2h' }
  );

  return {
    token,
    user: {
      id: String(user._id),
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  };
}

export async function register(
  req: Request<{}, {}, AuthRequestBody>,
  res: Response
): Promise<void> {
  try {
    const input = req.body ?? {};
    const firstName = typeof input.firstName === 'string' ? input.firstName.trim() : '';
    const lastName = typeof input.lastName === 'string' ? input.lastName.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!firstName || !lastName || !email || !password) {
      res.status(400).json({ message: 'First name, last name, email and password are required' });
      return;
    }
    if (firstName.length > 60 || lastName.length > 60 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ message: 'Please provide valid registration details' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ message: 'Password must be between 8 and 128 characters' });
      return;
    }

    const existingUser = await User.findOne({ email }).select('_id');
    if (existingUser) {
      res.status(409).json({ message: 'An account with this email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'user',
    });

    res.status(201).json(createAuthResponse(user));
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      res.status(409).json({ message: 'An account with this email already exists' });
      return;
    }
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Unable to create account right now' });
  }
}

export async function login(
  req: Request<{}, {}, AuthRequestBody>,
  res: Response
): Promise<void> {
  try {
    const input = req.body ?? {};
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    res.json(createAuthResponse(user));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
