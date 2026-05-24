"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const patient_controller_1 = require("../controllers/patient.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const client_1 = require("@prisma/client");
const router = (0, express_1.Router)();
// Protect all patient routes
router.use(auth_middleware_1.authenticate);
router.get('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), patient_controller_1.getPatients);
router.get('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), patient_controller_1.getPatientById);
router.post('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.RECEPTIONIST), patient_controller_1.createPatient);
router.put('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), patient_controller_1.updatePatient);
router.delete('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN), patient_controller_1.deletePatient);
exports.default = router;
