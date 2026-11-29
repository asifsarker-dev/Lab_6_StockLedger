const request = require('supertest');
const createApp = require('../../src/app');

describe('Auth API Routes Integration Tests (Mocked Service)', () => {
  let mockAuthService;
  let app;

  beforeEach(() => {
    mockAuthService = {
      register: jest.fn(),
      login: jest.fn()
    };
    app = createApp({ authService: mockAuthService });
  });

  test('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/register returns 201 and user payload', async () => {
    mockAuthService.register.mockResolvedValue({
      token: 'jwt-123',
      user: { id: '1', name: 'Asif', email: 'asif@test.com', role: 'Admin' }
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asif', email: 'asif@test.com', password: 'password123', role: 'Admin' });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBe('jwt-123');
  });

  test('POST /api/auth/login returns 401 when AuthService rejects credentials', async () => {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    mockAuthService.login.mockRejectedValue(err);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asif@test.com', password: 'wrong' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});
