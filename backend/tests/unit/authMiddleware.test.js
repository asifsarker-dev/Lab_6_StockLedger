const { createAuthMiddleware, authorizeRoles } = require('../../src/middleware/authMiddleware');

describe('Auth Middleware Unit Tests', () => {
  let mockJwt;
  let req;
  let res;
  let next;

  beforeEach(() => {
    mockJwt = { verify: jest.fn() };
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  test('returns 401 when Authorization header is missing', () => {
    const protect = createAuthMiddleware(mockJwt, 'secret');
    protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Authorization token required' });
    expect(next).not.toHaveBeenCalled();
  });

  test('attaches decoded user and calls next() for valid Bearer token', () => {
    const protect = createAuthMiddleware(mockJwt, 'secret');
    req.headers.authorization = 'Bearer valid.token';
    mockJwt.verify.mockReturnValue({ id: 'u1', role: 'Admin' });

    protect(req, res, next);

    expect(mockJwt.verify).toHaveBeenCalledWith('valid.token', 'secret');
    expect(req.user).toEqual({ id: 'u1', role: 'Admin' });
    expect(next).toHaveBeenCalled();
  });

  test('returns 401 when token verification fails', () => {
    const protect = createAuthMiddleware(mockJwt, 'secret');
    req.headers.authorization = 'Bearer expired.token';
    mockJwt.verify.mockImplementation(() => {
      throw new Error('jwt expired');
    });

    protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('authorizeRoles allows permitted role and blocks unauthorized role with 403', () => {
    const guard = authorizeRoles('Admin', 'Manager');

    req.user = { id: 'u1', role: 'Cashier' };
    guard(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();

    req.user = { id: 'u2', role: 'Manager' };
    guard(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});
