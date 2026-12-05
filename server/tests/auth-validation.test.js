const express = require('express');
const request = require('supertest');

jest.mock('../models/User', () => {
  const User = jest.fn(function User(attributes) {
    Object.assign(this, attributes);
    this._id = 'test-user-id';
    this.save = jest.fn().mockResolvedValue(this);
    this.comparePassword = jest.fn();
  });
  User.findOne = jest.fn();
  return User;
});

jest.mock('../utils/securityAuditLogger', () => ({
  logSecurityEvent: jest.fn().mockResolvedValue(undefined),
  detectSuspiciousLogin: jest.fn().mockResolvedValue(undefined),
}));

const User = require('../models/User');
const authRouter = require('../routes/auth');

const app = express();
app.use(express.json(), authRouter);

describe('authentication email validation', () => {
  beforeEach(() => {
    User.findOne.mockReset();
    process.env.JWT_SECRET = 'test-only-secret';
  });

  afterAll(() => {
    delete process.env.JWT_SECRET;
  });

  test('rejects malformed registration email before querying for an account', async () => {
    const response = await request(app).post('/register').send({
      name: 'Test User',
      email: 'user@-example..com',
      password: 'long-test-password',
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email address');
    expect(User.findOne).not.toHaveBeenCalled();
  });

  test('rejects malformed login email before querying for an account', async () => {
    const response = await request(app).post('/login').send({
      email: 'not-an-email',
      password: 'long-test-password',
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid email address');
    expect(User.findOne).not.toHaveBeenCalled();
  });

  test('accepts a valid registration email and continues registration', async () => {
    User.findOne.mockResolvedValue(null);

    const response = await request(app).post('/register').send({
      name: 'Test User',
      email: 'User@example.com',
      password: 'long-test-password',
    });

    expect(response.status).toBe(201);
    expect(User.findOne).toHaveBeenCalledWith({ email: { $eq: 'user@example.com' } });
    expect(response.body.user.email).toBe('user@example.com');
  });
});
