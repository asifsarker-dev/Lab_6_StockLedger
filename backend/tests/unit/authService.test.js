const AuthService = require('../../src/services/AuthService');

describe('AuthService Unit Tests (Mocked Repository & Crypto)', () => {
  let mockUserRepo;
  let mockBcrypt;
  let mockJwt;
  let authService;

  beforeEach(() => {
    mockUserRepo = {
      findByEmail: jest.fn(),
      create: jest.fn()
    };
    mockBcrypt = {
      hash: jest.fn(),
      compare: jest.fn()
    };
    mockJwt = {
      sign: jest.fn(),
      verify: jest.fn()
    };

    authService = new AuthService({
      userRepo: mockUserRepo,
      bcrypt: mockBcrypt,
      jwt: mockJwt,
      jwtSecret: 'test-secret'
    });
  });

  describe('register()', () => {
    test('registers a new user with hashed password and returns JWT', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockBcrypt.hash.mockResolvedValue('hashed_pw_123');
      mockUserRepo.create.mockResolvedValue({
        _id: 'user-1',
        name: 'Asif Sarker',
        email: 'asif@stockledger.local',
        role: 'Manager'
      });
      mockJwt.sign.mockReturnValue('signed.jwt.token');

      const result = await authService.register({
        name: 'Asif Sarker',
        email: 'asif@stockledger.local',
        password: 'password123',
        role: 'Manager'
      });

      expect(mockUserRepo.findByEmail).toHaveBeenCalledWith('asif@stockledger.local');
      expect(mockBcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockUserRepo.create).toHaveBeenCalledWith({
        name: 'Asif Sarker',
        email: 'asif@stockledger.local',
        passwordHash: 'hashed_pw_123',
        role: 'Manager'
      });
      expect(result).toEqual({
        token: 'signed.jwt.token',
        user: {
          id: 'user-1',
          name: 'Asif Sarker',
          email: 'asif@stockledger.local',
          role: 'Manager'
        }
      });
    });

    test('throws 409 conflict error when email is already registered', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({ _id: 'existing-1' });

      await expect(
        authService.register({
          name: 'Duplicate',
          email: 'dup@stockledger.local',
          password: 'password123'
        })
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'Email is already registered'
      });

      expect(mockUserRepo.create).not.toHaveBeenCalled();
    });

    test('throws 400 validation error when password is shorter than 6 characters', async () => {
      await expect(
        authService.register({
          name: 'Short PW',
          email: 'short@stockledger.local',
          password: '12345'
        })
      ).rejects.toMatchObject({
        statusCode: 400
      });
    });

    test('throws 400 validation error for unsupported role', async () => {
      await expect(
        authService.register({
          name: 'Bad Role',
          email: 'badrole@stockledger.local',
          password: 'password123',
          role: 'SuperHacker'
        })
      ).rejects.toMatchObject({
        statusCode: 400,
        message: 'Invalid role specified'
      });
    });
  });

  describe('login()', () => {
    test('returns JWT and user info for valid credentials', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({
        _id: 'user-2',
        name: 'Cashier One',
        email: 'cashier@stockledger.local',
        passwordHash: 'hashed_pw',
        role: 'Cashier'
      });
      mockBcrypt.compare.mockResolvedValue(true);
      mockJwt.sign.mockReturnValue('valid.jwt.token');

      const result = await authService.login({
        email: 'cashier@stockledger.local',
        password: 'password123'
      });

      expect(mockBcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_pw');
      expect(result.token).toBe('valid.jwt.token');
      expect(result.user.role).toBe('Cashier');
    });

    test('throws 401 unauthorized when user is not found', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'missing@stockledger.local',
          password: 'password123'
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });

    test('throws 401 unauthorized when password does not match', async () => {
      mockUserRepo.findByEmail.mockResolvedValue({
        _id: 'user-2',
        email: 'cashier@stockledger.local',
        passwordHash: 'hashed_pw',
        role: 'Cashier'
      });
      mockBcrypt.compare.mockResolvedValue(false);

      await expect(
        authService.login({
          email: 'cashier@stockledger.local',
          password: 'wrong-password'
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: 'Invalid email or password'
      });
    });
  });
});
