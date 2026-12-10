import jwt from 'jsonwebtoken';
import { User, Branch } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'booknest-api-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

export function signToken(user) {
  return jwt.sign(
    { sub: user.UserID, role: user.Role, email: user.Email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function publicUser(user) {
  return {
    UserID: user.UserID,
    FullName: user.FullName,
    Email: user.Email,
    Role: user.Role,
    Phone: user.Phone,
    BranchID: user.BranchID,
    LibrarianBranch: user.LibrarianBranch
      ? { BranchID: user.LibrarianBranch.BranchID, Name: user.LibrarianBranch.Name, City: user.LibrarianBranch.City }
      : null
  };
}

async function userFromToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;

  const token = header.slice(7).trim();
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return await User.findByPk(payload.sub, {
      include: [{ model: Branch, as: 'LibrarianBranch' }]
    });
  } catch {
    return null;
  }
}

export async function optionalApiAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header) {
    const user = await userFromToken(req);
    if (user) req.user = user;
  }
  next();
}

export async function authenticateApi(req, res, next) {
  try {
    const user = await userFromToken(req);
    if (!user) {
      return res.status(401).json({
        error: 'Потрібна авторизація',
        hint: 'Додайте заголовок Authorization: Bearer <token>'
      });
    }
    req.user = user;
    return next();
  } catch (error) {
    next(error);
  }
}

export function apiRequireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Потрібна авторизація' });
    }
    if (!roles.includes(req.user.Role)) {
      return res.status(403).json({ error: 'Недостатньо прав для цієї операції' });
    }
    return next();
  };
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function getPagination(req) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  return { page, limit, offset: (page - 1) * limit };
}

export function sendValidationError(res, details) {
  return res.status(422).json({
    error: 'Помилка валідації даних',
    details
  });
}
