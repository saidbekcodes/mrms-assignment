"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const doctor_controller_1 = require("../controllers/doctor.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const client_1 = require("@prisma/client");
const router = (0, express_1.Router)();
// Protect all doctor routes
router.use(auth_middleware_1.authenticate);
router.get('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), doctor_controller_1.getDoctors);
router.get('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), doctor_controller_1.getDoctorById);
router.post('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN), doctor_controller_1.createDoctor);
router.put('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN), doctor_controller_1.updateDoctor);
router.delete('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN), doctor_controller_1.deleteDoctor);
exports.default = router;
