import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { createDiagnosisSchema, updateDiagnosisSchema } from '../validators/diagnosis.validator';
import { AppError } from '../utils/app-error';

export const createDiagnosis = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createDiagnosisSchema.parse(req.body);

    // Verify patient exists
    const patientExists = await prisma.patient.findUnique({
      where: { id: validatedData.patientId },
    });

    if (!patientExists) {
      throw new AppError('Patient not found', 400);
    }

    const diagnosis = await prisma.diagnosis.create({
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
  } catch (error) {
    next(error);
  }
};

export const getDiagnoses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const severity = (req.query.severity as string) || '';
    const patientId = (req.query.patientId as string) || '';

    const skip = (page - 1) * limit;

    const where: any = {};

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

    const [diagnoses, total] = await prisma.$transaction([
      prisma.diagnosis.findMany({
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
      prisma.diagnosis.count({ where }),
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
  } catch (error) {
    next(error);
  }
};

export const getDiagnosisById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const diagnosis = await prisma.diagnosis.findUnique({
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
      throw new AppError('Diagnosis not found', 404);
    }

    res.status(200).json({
      success: true,
      data: diagnosis,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDiagnosis = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateDiagnosisSchema.parse(req.body);

    const diagnosisExists = await prisma.diagnosis.findUnique({
      where: { id },
    });

    if (!diagnosisExists) {
      throw new AppError('Diagnosis not found', 404);
    }

    if (validatedData.patientId) {
      const patientExists = await prisma.patient.findUnique({
        where: { id: validatedData.patientId },
      });

      if (!patientExists) {
        throw new AppError('Patient not found', 400);
      }
    }

    const updatedDiagnosis = await prisma.diagnosis.update({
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
  } catch (error) {
    next(error);
  }
};

export const deleteDiagnosis = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const diagnosisExists = await prisma.diagnosis.findUnique({
      where: { id },
    });

    if (!diagnosisExists) {
      throw new AppError('Diagnosis not found', 404);
    }

    await prisma.diagnosis.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Diagnosis deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
