import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { createPatientSchema, updatePatientSchema } from '../validators/patient.validator';
import { AppError } from '../utils/app-error';

export const createPatient = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createPatientSchema.parse(req.body);

    // Verify assigned doctor exists
    const doctorExists = await prisma.doctor.findUnique({
      where: { id: validatedData.assignedDoctorId },
    });

    if (!doctorExists) {
      throw new AppError('Assigned doctor not found', 400);
    }

    const patient = await prisma.patient.create({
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
  } catch (error) {
    next(error);
  }
};

export const getPatients = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const gender = (req.query.gender as string) || '';
    const assignedDoctorId = (req.query.assignedDoctorId as string) || '';

    const skip = (page - 1) * limit;

    const where: any = {};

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

    const [patients, total] = await prisma.$transaction([
      prisma.patient.findMany({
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
      prisma.patient.count({ where }),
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
  } catch (error) {
    next(error);
  }
};

export const getPatientById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const patient = await prisma.patient.findUnique({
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
      throw new AppError('Patient not found', 404);
    }

    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePatient = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updatePatientSchema.parse(req.body);

    const patientExists = await prisma.patient.findUnique({
      where: { id },
    });

    if (!patientExists) {
      throw new AppError('Patient not found', 404);
    }

    if (validatedData.assignedDoctorId) {
      const doctorExists = await prisma.doctor.findUnique({
        where: { id: validatedData.assignedDoctorId },
      });

      if (!doctorExists) {
        throw new AppError('Assigned doctor not found', 400);
      }
    }

    const updatedPatient = await prisma.patient.update({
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
  } catch (error) {
    next(error);
  }
};

export const deletePatient = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const patientExists = await prisma.patient.findUnique({
      where: { id },
    });

    if (!patientExists) {
      throw new AppError('Patient not found', 404);
    }

    // Cascade delete is handled at DB level for diagnoses, so we can delete directly.
    await prisma.patient.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Patient deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
