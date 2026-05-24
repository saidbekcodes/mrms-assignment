"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const diagnosis_controller_1 = require("../controllers/diagnosis.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const client_1 = require("@prisma/client");
const router = (0, express_1.Router)();
// Protect all diagnosis routes
router.use(auth_middleware_1.authenticate);
router.get('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), diagnosis_controller_1.getDiagnoses);
router.get('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN, client_1.Role.RECEPTIONIST), diagnosis_controller_1.getDiagnosisById);
router.post('/', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN), diagnosis_controller_1.createDiagnosis);
router.put('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN), diagnosis_controller_1.updateDiagnosis);
router.delete('/:id', (0, role_middleware_1.requireRoles)(client_1.Role.ADMIN, client_1.Role.CLINICIAN), diagnosis_controller_1.deleteDiagnosis);
exports.default = router;
