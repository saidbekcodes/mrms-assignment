"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDiagnosis = exports.updateDiagnosis = exports.getDiagnosisById = exports.getDiagnoses = exports.createDiagnosis = void 0;
const db_1 = __importDefault(require("../config/db"));
const diagnosis_validator_1 = require("../validators/diagnosis.validator");
const app_error_1 = require("../utils/app-error");
const createDiagnosis = async (req, res, next) => {
    try {
        const validatedData = diagnosis_validator_1.createDiagnosisSchema.parse(req.body);
        // Verify patient exists
        const patientExists = await db_1.default.patient.findUnique({
            where: { id: validatedData.patientId },
        });
        if (!patientExists) {
            throw new app_error_1.AppError('Patient not found', 400);
        }
        const diagnosis = await db_1.default.diagnosis.create({
            data: validatedData,
            include: {
                patient: {
                    select: {
                        id: true,
                        fullName: true,
                    },
                },
            },
        });
        res.status(201).json({
            success: true,
            message: 'Diagnosis recorded successfully',
            data: diagnosis,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createDiagnosis = createDiagnosis;
const getDiagnoses = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const severity = req.query.severity || '';
        const patientId = req.query.patientId || '';
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { diagnosisName: { contains: search, mode: 'insensitive' } },
                { icdCode: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (severity) {
            where.severity = severity.toUpperCase();
        }
        if (patientId) {
            where.patientId = patientId;
        }
        const [diagnoses, total] = await db_1.default.$transaction([
            db_1.default.diagnosis.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    patient: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                        },
                    },
                },
            }),
            db_1.default.diagnosis.count({ where }),
        ]);
        res.status(200).json({
            success: true,
            data: diagnoses,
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
exports.getDiagnoses = getDiagnoses;
const getDiagnosisById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const diagnosis = await db_1.default.diagnosis.findUnique({
            where: { id },
            include: {
                patient: {
                    select: {
                        id: true,
                        fullName: true,
                        dateOfBirth: true,
                        gender: true,
                    },
                },
            },
        });
        if (!diagnosis) {
            throw new app_error_1.AppError('Diagnosis not found', 404);
        }
        res.status(200).json({
            success: true,
            data: diagnosis,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDiagnosisById = getDiagnosisById;
const updateDiagnosis = async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = diagnosis_validator_1.updateDiagnosisSchema.parse(req.body);
        const diagnosisExists = await db_1.default.diagnosis.findUnique({
            where: { id },
        });
        if (!diagnosisExists) {
            throw new app_error_1.AppError('Diagnosis not found', 404);
        }
        if (validatedData.patientId) {
            const patientExists = await db_1.default.patient.findUnique({
                where: { id: validatedData.patientId },
            });
            if (!patientExists) {
                throw new app_error_1.AppError('Patient not found', 400);
            }
        }
        const updatedDiagnosis = await db_1.default.diagnosis.update({
            where: { id },
            data: validatedData,
            include: {
                patient: {
                    select: {
                        id: true,
                        fullName: true,
                    },
                },
            },
        });
        res.status(200).json({
            success: true,
            message: 'Diagnosis updated successfully',
            data: updatedDiagnosis,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateDiagnosis = updateDiagnosis;
const deleteDiagnosis = async (req, res, next) => {
    try {
        const { id } = req.params;
        const diagnosisExists = await db_1.default.diagnosis.findUnique({
            where: { id },
        });
        if (!diagnosisExists) {
            throw new app_error_1.AppError('Diagnosis not found', 404);
        }
        await db_1.default.diagnosis.delete({
            where: { id },
        });
        res.status(200).json({
            success: true,
            message: 'Diagnosis deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteDiagnosis = deleteDiagnosis;
