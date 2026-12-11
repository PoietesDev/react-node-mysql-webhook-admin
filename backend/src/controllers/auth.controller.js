const bcrypt = require('bcryptjs');
const { User, RefreshToken } = require('../models');
const { sha256 } = require('../utils/crypto');
const {
  signAccessToken,
  generateRefreshTokenValue,
  getRefreshTokenExpiry
} = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');

async function issueTokenPair(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = generateRefreshTokenValue();
  await RefreshToken.create({
    userId: user.id,
    tokenHash: sha256(refreshToken),
    expiresAt: getRefreshTokenExpiry(),
    revokedAt: null
  });
  return { accessToken, refreshToken };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || String(password).length < 6) {
      return sendError(res, {
        statusCode: 400,
        message: 'Name, valid email, and password (min 6 chars) are required.'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      return sendError(res, {
        statusCode: 409,
        message: 'Email is already registered.'
      });
    }

    const allowedRoles = ['admin', 'staff', 'user'];
    const safeRole = allowedRoles.includes(role) ? role : 'user';
    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: safeRole
    });

    const tokens = await issueTokenPair(user);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registered successfully.',
      extra: {
        ...tokens,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, {
        statusCode: 400,
        message: 'Email and password are required.'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalizedEmail } });
    if (!user) {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid email or password.'
      });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return sendError(res, {
        statusCode: 401,
        message: 'Invalid email or password.'
      });
    }

    const tokens = await issueTokenPair(user);

    return sendSuccess(res, {
      message: 'Login successful.',
      extra: {
        ...tokens,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return sendError(res, {
        statusCode: 400,
        message: 'refreshToken is required.'
      });
    }

    const tokenRecord = await RefreshToken.findOne({
      where: { tokenHash: sha256(refreshToken) },
      include: [{ model: User, as: 'user' }]
    });

    if (!tokenRecord || tokenRecord.revokedAt || new Date() > new Date(tokenRecord.expiresAt)) {
      return sendError(res, {
        statusCode: 401,
        message: 'Refresh token invalid, expired, or revoked.'
      });
    }

    tokenRecord.revokedAt = new Date();
    await tokenRecord.save();

    const user = tokenRecord.user;
    const tokens = await issueTokenPair(user);

    return sendSuccess(res, {
      message: 'Token rotated successfully.',
      extra: {
        ...tokens,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      const record = await RefreshToken.findOne({ where: { tokenHash: sha256(refreshToken) } });
      if (record && !record.revokedAt) {
        record.revokedAt = new Date();
        await record.save();
      }
    }
    return sendSuccess(res, { message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return sendSuccess(res, {
    message: 'Authenticated user profile.',
    extra: { user: req.user }
  });
}

async function adminCheck(req, res) {
  return sendSuccess(res, {
    message: 'Admin RBAC check passed.',
    extra: { user: req.user }
  });
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  adminCheck
};