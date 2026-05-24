"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDoctorSchema = exports.createDoctorSchema = void 0;
const zod_1 = require("zod");
exports.createDoctorSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2, 'Full name must be at least 2 characters long'),
    specialization: zod_1.z.string().min(2, 'Specialization must be at least 2 characters long'),
    department: zod_1.z.string().min(2, 'Department must be at least 2 characters long'),
    contactInfo: zod_1.z.string().min(2, 'Contact info must be at least 2 characters long'),
    email: zod_1.z.string().email('Invalid email address'),
    phone: zod_1.z.string().min(5, 'Phone number must be at least 5 characters long'),
});
exports.updateDoctorSchema = exports.createDoctorSchema.partial();
