import { Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User';
import { AuthRequest } from '../middlewares/authMiddleware';

const createToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, { expiresIn: '7d' });
};

const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const USERNAME_REGEX = /^[a-zA-Z0-9._]{3,30}$/;

export const checkUsername = async (req: AuthRequest, res: Response) => {
  try {
    const username = String(req.query.username || '').trim().toLowerCase();

    if (!username) {
      return res.status(400).json({ message: 'Enter a username' });
    }

    if (!USERNAME_REGEX.test(username)) {
      return res.json({ available: false, message: 'Use 3-30 letters, numbers, dots or underscores' });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.json({ available: false, message: 'This username is already taken.' });
    }

    res.json({ available: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = req.body.password;
    const fullName = String(req.body.fullName || '').trim();

    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ message: 'Fill in all fields' });
    }

    if (!GMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Use a Gmail address (example@gmail.com)' });
    }

    if (!USERNAME_REGEX.test(username)) {
      return res.status(400).json({ message: 'Username must be 3-30 characters: letters, numbers, dots or underscores' });
    }

    const emailTaken = await User.findOne({ email });
    if (emailTaken) {
      return res.status(400).json({ message: 'This email is already registered' });
    }

    const usernameTaken = await User.findOne({ username });
    if (usernameTaken) {
      return res.status(400).json({ message: 'This username is already taken.' });
    }

    const user = await User.create({ username, email, password, fullName });
    const token = createToken(user._id.toString());

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (err: any) {
    if (err?.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      if (field === 'email') {
        return res.status(400).json({ message: 'This email is already registered' });
      }
      if (field === 'username') {
        return res.status(400).json({ message: 'This username is already taken.' });
      }
    }
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Enter email/username and password' });
    }

    const user = await User.findOne({
      $or: [{ email }, { username: email }],
    });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid username, email or password' });
    }

    const token = createToken(user._id.toString());

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const quickResetPassword = async (req: AuthRequest, res: Response) => {
  try {
    const login = String(req.body.login || '').trim();
    const password = req.body.password;

    if (!login || !password) {
      return res.status(400).json({ message: 'Enter username/email and new password' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      $or: [{ email: login.toLowerCase() }, { username: login.toLowerCase() }],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    const token = createToken(user._id.toString());

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const resetPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');

    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Токен недійсний або прострочений' });
    }

    user.password = password;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ message: 'Пароль оновлено' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Помилка сервера' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Не знайдено' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
};
