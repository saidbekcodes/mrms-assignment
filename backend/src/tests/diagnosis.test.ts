import request from 'supertest';
import app from '../app';
import prisma from '../config/db';

describe('Diagnoses API Endpoints', () => {
  let adminToken: string;
  let clinicianToken: string;
  let receptionistToken: string;
  let testDiagnosisId: string;
  let patientId: string;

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

    // Retrieve a valid patient ID from database
    const patient = await prisma.patient.findFirst();
    if (patient) {
      patientId = patient.id;
    }
  });

  describe('POST /api/diagnoses', () => {
    it('should allow CLINICIAN to create a diagnosis', async () => {
      const response = await request(app)
        .post('/api/diagnoses')
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send({
          icdCode: 'J06.9',
          diagnosisName: 'Acute upper respiratory infection, unspecified',
          description: 'Patient presented with nasal congestion, cough, and mild fever.',
          severity: 'MILD',
          patientId: patientId,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.icdCode).toBe('J06.9');
      testDiagnosisId = response.body.data.id;
    });

    it('should deny RECEPTIONIST from creating a diagnosis', async () => {
      const response = await request(app)
        .post('/api/diagnoses')
        .set('Authorization', `Bearer ${receptionistToken}`)
        .send({
          icdCode: 'J06.9',
          diagnosisName: 'Acute upper respiratory infection',
          description: 'Nasal congestion',
          severity: 'MILD',
          patientId: patientId,
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/diagnoses', () => {
    it('should allow RECEPTIONIST to view diagnoses list', async () => {
      const response = await request(app)
        .get('/api/diagnoses')
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('PUT /api/diagnoses/:id', () => {
    it('should allow CLINICIAN to update diagnosis', async () => {
      const response = await request(app)
        .put(`/api/diagnoses/${testDiagnosisId}`)
        .set('Authorization', `Bearer ${clinicianToken}`)
        .send({
          severity: 'MODERATE',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.severity).toBe('MODERATE');
    });

    it('should deny RECEPTIONIST from updating diagnosis', async () => {
      const response = await request(app)
        .put(`/api/diagnoses/${testDiagnosisId}`)
        .set('Authorization', `Bearer ${receptionistToken}`)
        .send({
          severity: 'SEVERE',
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/diagnoses/:id', () => {
    it('should deny RECEPTIONIST from deleting diagnosis', async () => {
      const response = await request(app)
        .delete(`/api/diagnoses/${testDiagnosisId}`)
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should allow CLINICIAN or ADMIN to delete diagnosis', async () => {
      const response = await request(app)
        .delete(`/api/diagnoses/${testDiagnosisId}`)
        .set('Authorization', `Bearer ${clinicianToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
