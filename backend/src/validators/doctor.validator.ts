import { z } from 'zod';

export const createDoctorSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters long'),
  specialization: z.string().min(2, 'Specialization must be at least 2 characters long'),
  department: z.string().min(2, 'Department must be at least 2 characters long'),
  contactInfo: z.string().min(2, 'Contact info must be at least 2 characters long'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number must be at least 5 characters long'),
});

export const updateDoctorSchema = createDoctorSchema.partial();

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorInput = z.infer<typeof updateDoctorSchema>;
