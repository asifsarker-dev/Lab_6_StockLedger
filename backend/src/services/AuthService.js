const ALLOWED_ROLES = ['Admin', 'Manager', 'Cashier'];

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

class AuthService {
  constructor({ userRepo, bcrypt, jwt, jwtSecret, jwtExpiresIn = '1d' }) {
    this.userRepo = userRepo;
    this.bcrypt = bcrypt;
    this.jwt = jwt;
    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn;
  }

  async register({ name, email, password, role = 'Cashier' }) {
    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 400);
    }
    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }
    if (!ALLOWED_ROLES.includes(role)) {
      throw new AppError('Invalid role specified', 400);
    }

    const existingUser = await this.userRepo.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email is already registered', 409);
    }

    const passwordHash = await this.bcrypt.hash(password, 10);
    const created = await this.userRepo.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role
    });

    return this._buildAuthResponse(created);
  }

  async login({ email, password }) {
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await this.bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    return this._buildAuthResponse(user);
  }

  _buildAuthResponse(user) {
    const payload = {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    };

    const token = this.jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });

    return {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }
}

module.exports = AuthService;
