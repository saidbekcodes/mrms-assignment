"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePatient = exports.updatePatient = exports.getPatientById = exports.getPatients = exports.createPatient = void 0;
const db_1 = __importDefault(require("../config/db"));
const patient_validator_1 = require("../validators/patient.validator");
const app_error_1 = require("../utils/app-error");
const createPatient = async (req, res, next) => {
    try {
        const validatedData = patient_validator_1.createPatientSchema.parse(req.body);
        // Verify assigned doctor exists
        const doctorExists = await db_1.default.doctor.findUnique({
            where: { id: validatedData.assignedDoctorId },
        });
        if (!doctorExists) {
            throw new app_error_1.AppError('Assigned doctor not found', 400);
        }
        const patient = await db_1.default.patient.create({
            data: validatedData,
            include: {
                assignedDoctor: {
                    select: {
                        id: true,
                        fullName: true,
                        specialization: true,
                    },
                },
            },
        });
        res.status(201).json({
            success: true,
            message: 'Patient registered successfully',
            data: patient,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createPatient = createPatient;
const getPatients = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const gender = req.query.gender || '';
        const assignedDoctorId = req.query.assignedDoctorId || '';
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { fullName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (gender) {
            where.gender = { equals: gender, mode: 'insensitive' };
        }
        if (assignedDoctorId) {
            where.assignedDoctorId = assignedDoctorId;
        }
        const [patients, total] = await db_1.default.$transaction([
            db_1.default.patient.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    assignedDoctor: {
                        select: {
                            id: true,
                            fullName: true,
                            specialization: true,
                            department: true,
                        },
                    },
                },
            }),
            db_1.default.patient.count({ where }),
        ]);
        res.status(200).json({
            success: true,
            data: patients,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPatients = getPatients;
const getPatientById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const patient = await db_1.default.patient.findUnique({
            where: { id },
            include: {
                assignedDoctor: {
                    select: {
                        id: true,
                        fullName: true,
                        specialization: true,
                        department: true,
                        email: true,
                        phone: true,
                    },
                },
                diagnoses: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!patient) {
            throw new app_error_1.AppError('Patient not found', 404);
        }
        res.status(200).json({
            success: true,
            data: patient,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getPatientById = getPatientById;
const updatePatient = async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = patient_validator_1.updatePatientSchema.parse(req.body);
        const patientExists = await db_1.default.patient.findUnique({
            where: { id },
        });
        if (!patientExists) {
            throw new app_error_1.AppError('Patient not found', 404);
        }
        if (validatedData.assignedDoctorId) {
            const doctorExists = await db_1.default.doctor.findUnique({
                where: { id: validatedData.assignedDoctorId },
            });
            if (!doctorExists) {
                throw new app_error_1.AppError('Assigned doctor not found', 400);
            }
        }
        const updatedPatient = await db_1.default.patient.update({
            where: { id },
            data: validatedData,
            include: {
                assignedDoctor: {
                    select: {
                        id: true,
                        fullName: true,
                        specialization: true,
                    },
                },
            },
        });
        res.status(200).json({
            success: true,
            message: 'Patient details updated successfully',
            data: updatedPatient,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updatePatient = updatePatient;
const deletePatient = async (req, res, next) => {
    try {
        const { id } = req.params;
        const patientExists = await db_1.default.patient.findUnique({
            where: { id },
        });
        if (!patientExists) {
            throw new app_error_1.AppError('Patient not found', 404);
        }
        // Cascade delete is handled at DB level for diagnoses, so we can delete directly.
        await db_1.default.patient.delete({
            where: { id },
        });
        res.status(200).json({
            success: true,
            message: 'Patient deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deletePatient = deletePatient;
