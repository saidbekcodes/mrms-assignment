"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDiagnosisSchema = exports.createDiagnosisSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createDiagnosisSchema = zod_1.z.object({
    icdCode: zod_1.z.string().min(3, 'ICD Code must be at least 3 characters long'),
    diagnosisName: zod_1.z.string().min(2, 'Diagnosis name must be at least 2 characters long'),
    description: zod_1.z.string().min(2, 'Description must be at least 2 characters long'),
    severity: zod_1.z.nativeEnum(client_1.Severity, {
        errorMap: () => ({ message: 'Severity must be MILD, MODERATE, or SEVERE' }),
    }),
    patientId: zod_1.z.string().uuid('Invalid Patient ID format'),
});
exports.updateDiagnosisSchema = exports.createDiagnosisSchema.partial();
