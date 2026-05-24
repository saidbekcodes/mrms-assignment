import { Router } from 'express';
import {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} from '../controllers/doctor.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRoles } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all doctor routes
router.use(authenticate);

router.get('/', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getDoctors);
router.get('/:id', requireRoles(Role.ADMIN, Role.CLINICIAN, Role.RECEPTIONIST), getDoctorById);

router.post('/', requireRoles(Role.ADMIN), createDoctor);
router.put('/:id', requireRoles(Role.ADMIN), updateDoctor);
router.delete('/:id', requireRoles(Role.ADMIN), deleteDoctor);

export default router;
