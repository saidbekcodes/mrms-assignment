import request from 'supertest';
import app from '../app';
import prisma from '../config/db';

describe('Authentication API Endpoints', () => {
  // We know these default users are seeded in the DB
  const adminCredentials = {
    email: 'admin@caretrack.com',
    password: 'AdminPass123!',
  };

  describe('POST /api/auth/login', () => {
    it('should successfully log in with valid credentials and return a JWT', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(adminCredentials);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe(adminCredentials.email);
      expect(response.body.user.role).toBe('ADMIN');
    });

    it('should reject login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: adminCredentials.email,
          password: 'WrongPassword!',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.token).toBeUndefined();
    });

    it('should return 400 for invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'not-an-email',
          password: 'Password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile when authenticated', async () => {
      // First log in to get token
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send(adminCredentials);

      const token = loginRes.body.token;

      const profileRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.success).toBe(true);
      expect(profileRes.body.user).toBeDefined();
      expect(profileRes.body.user.email).toBe(adminCredentials.email);
      expect(profileRes.body.user.role).toBe('ADMIN');
    });

    it('should reject access with 401 when no token is provided', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should reject access with 401 for an invalid token format', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-string');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
