export type Role = 'ADMIN' | 'CLINICIAN' | 'RECEPTIONIST';
export type Severity = 'MILD' | 'MODERATE' | 'SEVERE';

export interface Doctor {
  id: string;
  fullName: string;
  specialization: string;
  department: string;
  contactInfo: string;
  email: string;
  phone: string;
}

export interface Patient {
  id: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  phone: string;
  address: string;
  emergencyContact: string;
  assignedDoctorId: string;
  assignedDoctor?: Pick<Doctor, 'id' | 'fullName' | 'specialization' | 'department' | 'email' | 'phone'>;
  diagnoses?: Diagnosis[];
}

export interface Diagnosis {
  id: string;
  icdCode: string;
  diagnosisName: string;
  description: string;
  severity: Severity;
  patientId: string;
  patient?: Pick<Patient, 'id' | 'fullName' | 'email' | 'dateOfBirth' | 'gender'>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
