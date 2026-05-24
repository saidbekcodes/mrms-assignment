import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { createDoctorSchema, updateDoctorSchema } from '../validators/doctor.validator';
import { AppError } from '../utils/app-error';

export const createDoctor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createDoctorSchema.parse(req.body);

    const doctor = await prisma.doctor.create({
      data: validatedData,
    });

    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctors = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const department = (req.query.department as string) || '';
    const specialization = (req.query.specialization as string) || '';

    const skip = (page - 1) * limit;

    // Build filters
    const where: any = {};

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

    const [doctors, total] = await prisma.$transaction([
      prisma.doctor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { fullName: 'asc' },
      }),
      prisma.doctor.count({ where }),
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
  } catch (error) {
    next(error);
  }
};

export const getDoctorById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        _count: {
          select: { patients: true },
        },
      },
    });

    if (!doctor) {
      throw new AppError('Doctor not found', 404);
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDoctor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateDoctorSchema.parse(req.body);

    const doctorExists = await prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctorExists) {
      throw new AppError('Doctor not found', 404);
    }

    const updatedDoctor = await prisma.doctor.update({
      where: { id },
      data: validatedData,
    });

    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully',
      data: updatedDoctor,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        _count: {
          select: { patients: true },
        },
      },
    });

    if (!doctor) {
      throw new AppError('Doctor not found', 404);
    }

    if (doctor._count.patients > 0) {
      throw new AppError('Cannot delete doctor: Doctor has assigned patients. Please reassign patients first.', 400);
    }

    await prisma.doctor.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Doctor deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
