import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const normalizeEmail = (email = '') => email.trim().toLowerCase();

const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

const buildAuthResponse = (user) => ({
  _id: user._id,
  id: user._id,
  username: user.username,
  name: user.username,
  email: user.email,
  role: user.role,
});

export const registerUser = async (req, res) => {
  try {
    const rawUsername = req.body.username || req.body.name || '';
    const username = rawUsername.trim();
    const email = normalizeEmail(req.body.email);
    const password = req.body.password || '';

    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Username, email, and password are required.',
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: buildAuthResponse(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to register user.',
      error: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: buildAuthResponse(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to log in.',
      error: error.message,
    });
  }
};
