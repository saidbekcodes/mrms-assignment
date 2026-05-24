"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePatientSchema = exports.createPatientSchema = void 0;
const zod_1 = require("zod");
exports.createPatientSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2, 'Full name must be at least 2 characters long'),
    dateOfBirth: zod_1.z.coerce.date({
        required_error: 'Date of birth is required',
        invalid_type_error: 'Invalid date of birth format',
    }),
    gender: zod_1.z.string().min(1, 'Gender is required'),
    email: zod_1.z.string().email('Invalid email address'),
    phone: zod_1.z.string().min(5, 'Phone number must be at least 5 characters long'),
    address: zod_1.z.string().min(2, 'Address is required'),
    emergencyContact: zod_1.z.string().min(2, 'Emergency contact is required'),
    assignedDoctorId: zod_1.z.string().uuid('Invalid Doctor ID format'),
});
exports.updatePatientSchema = exports.createPatientSchema.partial();
