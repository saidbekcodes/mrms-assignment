"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDoctor = exports.updateDoctor = exports.getDoctorById = exports.getDoctors = exports.createDoctor = void 0;
const db_1 = __importDefault(require("../config/db"));
const doctor_validator_1 = require("../validators/doctor.validator");
const app_error_1 = require("../utils/app-error");
const createDoctor = async (req, res, next) => {
    try {
        const validatedData = doctor_validator_1.createDoctorSchema.parse(req.body);
        const doctor = await db_1.default.doctor.create({
            data: validatedData,
        });
        res.status(201).json({
            success: true,
            message: 'Doctor created successfully',
            data: doctor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createDoctor = createDoctor;
const getDoctors = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || '';
        const department = req.query.department || '';
        const specialization = req.query.specialization || '';
        const skip = (page - 1) * limit;
        // Build filters
        const where = {};
        if (search) {
            where.OR = [
                { fullName: { contains: search, mode: 'insensitive' } },
                { specialization: { contains: search, mode: 'insensitive' } },
                { department: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (department) {
            where.department = { equals: department, mode: 'insensitive' };
        }
        if (specialization) {
            where.specialization = { equals: specialization, mode: 'insensitive' };
        }
        const [doctors, total] = await db_1.default.$transaction([
            db_1.default.doctor.findMany({
                where,
                skip,
                take: limit,
                orderBy: { fullName: 'asc' },
            }),
            db_1.default.doctor.count({ where }),
        ]);
        res.status(200).json({
            success: true,
            data: doctors,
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
exports.getDoctors = getDoctors;
const getDoctorById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const doctor = await db_1.default.doctor.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { patients: true },
                },
            },
        });
        if (!doctor) {
            throw new app_error_1.AppError('Doctor not found', 404);
        }
        res.status(200).json({
            success: true,
            data: doctor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDoctorById = getDoctorById;
const updateDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        const validatedData = doctor_validator_1.updateDoctorSchema.parse(req.body);
        const doctorExists = await db_1.default.doctor.findUnique({
            where: { id },
        });
        if (!doctorExists) {
            throw new app_error_1.AppError('Doctor not found', 404);
        }
        const updatedDoctor = await db_1.default.doctor.update({
            where: { id },
            data: validatedData,
        });
        res.status(200).json({
            success: true,
            message: 'Doctor updated successfully',
            data: updatedDoctor,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateDoctor = updateDoctor;
const deleteDoctor = async (req, res, next) => {
    try {
        const { id } = req.params;
        const doctor = await db_1.default.doctor.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { patients: true },
                },
            },
        });
        if (!doctor) {
            throw new app_error_1.AppError('Doctor not found', 404);
        }
        if (doctor._count.patients > 0) {
            throw new app_error_1.AppError('Cannot delete doctor: Doctor has assigned patients. Please reassign patients first.', 400);
        }
        await db_1.default.doctor.delete({
            where: { id },
        });
        res.status(200).json({
            success: true,
            message: 'Doctor deleted successfully',
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteDoctor = deleteDoctor;
