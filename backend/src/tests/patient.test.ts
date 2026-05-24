import request from 'supertest';
import app from '../app';
import prisma from '../config/db';

describe('Patients API Endpoints', () => {
  let adminToken: string;
  let clinicianToken: string;
  let receptionistToken: string;
  let testPatientId: string;
  let doctorId: string;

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

    // Retrieve a valid doctor ID from the seeds
    const doctor = await prisma.doctor.findFirst();
    if (doctor) {
      doctorId = doctor.id;
    }
  });

  describe('POST /api/patients', () => {
    it('should allow RECEPTIONIST to register a patient', async () => {
      const response = await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${receptionistToken}`)
        .send({
          fullName: 'Bruce Banner',
          dateOfBirth: '1969-12-18',
          gender: 'Male',
          email: 'banner@avengers.org',
          phone: '555-4300',
          address: 'Lab 3, S.H.I.E.L.D. HQ',
          emergencyContact: 'Betty Ross (Fiancee) - 555-4301',
          assignedDoctorId: doctorId,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.fullName).toBe('Bruce Banner');
      testPatientId = response.body.data.id;
    });

    it('should deny CLINICIAN from registering a patient', async () => {
      const response = await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send({
          fullName: 'Natasha Romanoff',
          dateOfBirth: '1984-11-22',
          gender: 'Female',
          email: 'widow@sield.gov',
          phone: '555-0070',
          address: 'Red Room, Moscow',
          emergencyContact: 'Clint Barton (Friend) - 555-0080',
          assignedDoctorId: doctorId,
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/patients', () => {
    it('should allow any role to retrieve patients', async () => {
      const response = await request(app)
        .get('/api/patients')
        .set('Authorization', `Bearer ${clinicianToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('PUT /api/patients/:id', () => {
    it('should allow CLINICIAN to update patient profile information', async () => {
      const response = await request(app)
        .put(`/api/patients/${testPatientId}`)
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send({
          phone: '555-9999',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.phone).toBe('555-9999');
    });
  });

  describe('DELETE /api/patients/:id', () => {
    it('should deny RECEPTIONIST from deleting patient', async () => {
      const response = await request(app)
        .delete(`/api/patients/${testPatientId}`)
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should allow ADMIN to delete patient', async () => {
      const response = await request(app)
        .delete(`/api/patients/${testPatientId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
