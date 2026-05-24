import request from 'supertest';
import app from '../app';
import prisma from '../config/db';

describe('Doctors API Endpoints', () => {
  let adminToken: string;
  let clinicianToken: string;
  let receptionistToken: string;
  let testDoctorId: string;

  beforeAll(async () => {
    // Authenticate and fetch tokens for roles
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@caretrack.com',
      password: 'AdminPass123!',
    });
    adminToken = adminLogin.body.token;

    const clinicianLogin = await request(app).post('/api/auth/login').send({
      email: 'clinician@caretrack.com',
      password: 'ClinicianPass123!',
    });
    clinicianToken = clinicianLogin.body.token;

    const receptionistLogin = await request(app).post('/api/auth/login').send({
      email: 'receptionist@caretrack.com',
      password: 'ReceptionistPass123!',
    });
    receptionistToken = receptionistLogin.body.token;
  });

  describe('POST /api/doctors', () => {
    const newDoctor = {
      fullName: 'Dr. John Watson',
      specialization: 'Military Medicine',
      department: 'Traumatology',
      contactInfo: '221B Baker St',
      email: 'watson@caretrack.com',
      phone: '555-2210',
    };

    it('should allow ADMIN to create a doctor', async () => {
      const response = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newDoctor);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.fullName).toBe(newDoctor.fullName);
      testDoctorId = response.body.data.id;
    });

    it('should deny CLINICIAN from creating a doctor', async () => {
      const response = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send(newDoctor);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should deny RECEPTIONIST from creating a doctor', async () => {
      const response = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${receptionistToken}`)
        .send(newDoctor);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/doctors', () => {
    it('should allow any role to retrieve doctor list', async () => {
      const response = await request(app)
        .get('/api/doctors')
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/doctors/:id', () => {
    it('should allow any role to retrieve doctor details', async () => {
      const response = await request(app)
        .get(`/api/doctors/${testDoctorId}`)
        .set('Authorization', `Bearer ${clinicianToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testDoctorId);
    });
  });

  describe('PUT /api/doctors/:id', () => {
    it('should allow ADMIN to update doctor details', async () => {
      const response = await request(app)
        .put(`/api/doctors/${testDoctorId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          contactInfo: '221B Baker St, London',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.contactInfo).toBe('221B Baker St, London');
    });

    it('should deny CLINICIAN from updating doctor details', async () => {
      const response = await request(app)
        .put(`/api/doctors/${testDoctorId}`)
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send({
          contactInfo: 'New address',
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/doctors/:id', () => {
    it('should deny CLINICIAN from deleting doctor', async () => {
      const response = await request(app)
        .delete(`/api/doctors/${testDoctorId}`)
        .set('Authorization', `Bearer ${clinicianToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should allow ADMIN to delete doctor without assigned patients', async () => {
      const response = await request(app)
        .delete(`/api/doctors/${testDoctorId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should deny ADMIN from deleting a doctor with assigned patients', async () => {
      // Find a doctor that has patients from seeds
      const seedDoctor = await prisma.doctor.findFirst({
        where: { patients: { some: {} } },
      });

      if (seedDoctor) {
        const response = await request(app)
          .delete(`/api/doctors/${seedDoctor.id}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toContain('assigned patients');
      }
    });
  });
});
