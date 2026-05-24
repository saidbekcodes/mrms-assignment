import { Router } from 'express';
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all patient routes
router.use(authenticate);

router.get('/', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getPatients);
router.get('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getPatientById);

router.post('/', requireRoles(Role.ADMIN, Role.RECEPTIONIST), createPatient);
router.put('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), updatePatient);
router.delete('/:id', requireRoles(Role.ADMIN), deletePatient);

export default router;
