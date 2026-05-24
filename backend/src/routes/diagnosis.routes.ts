import { Router } from 'express';
import {
  createDiagnosis,
  getDiagnoses,
  getDiagnosisById,
  updateDiagnosis,
  deleteDiagnosis,
} from '../controllers/diagnosis.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all diagnosis routes
router.use(authenticate);

router.get('/', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getDiagnoses);
router.get('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getDiagnosisById);

router.post('/', requireRoles(Role.ADMIN, Role.CLINICIAN), createDiagnosis);
router.put('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN), updateDiagnosis);
router.delete('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN), deleteDiagnosis);

export default router;
