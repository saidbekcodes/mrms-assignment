import { PrismaClient, Role, Severity } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.diagnosis.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.user.deleteMany();

  // 1. Seed Users (with hashed passwords)
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('AdminPass123!', salt);
  const clinicianPassword = await bcrypt.hash('ClinicianPass123!', salt);
  const receptionistPassword = await bcrypt.hash('ReceptionistPass123!', salt);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@caretrack.com',
      fullName: 'System Administrator',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const clinician = await prisma.user.create({
    data: {
      email: 'clinician@caretrack.com',
      fullName: 'Dr. Sarah Connor (Clinician User)',
      password: clinicianPassword,
      role: Role.CLINICIAN,
    },
  });

  const receptionist = await prisma.user.create({
    data: {
      email: 'receptionist@caretrack.com',
      fullName: 'John Doe (Receptionist User)',
      password: receptionistPassword,
      role: Role.RECEPTIONIST,
    },
  });

  console.log('Created Users:', {
    admin: admin.email,
    clinician: clinician.email,
    receptionist: receptionist.email,
  });

  // 2. Seed Doctors
  const doctor1 = await prisma.doctor.create({
    data: {
      fullName: 'Dr. Gregory House',
      specialization: 'Diagnostic Medicine',
      department: 'Diagnostics',
      contactInfo: 'Office 404, Main Wing',
      email: 'house@caretrack.com',
      phone: '555-0199',
    },
  });

  const doctor2 = await prisma.doctor.create({
    data: {
      fullName: 'Dr. Meredith Grey',
      specialization: 'General Surgery',
      department: 'Surgery',
      contactInfo: 'Office 202, East Wing',
      email: 'grey@caretrack.com',
      phone: '555-0245',
    },
  });

  console.log('Created Doctors:', [doctor1.fullName, doctor2.fullName]);

  // 3. Seed Patients
  const patient1 = await prisma.patient.create({
    data: {
      fullName: 'Tony Stark',
      dateOfBirth: new Date('1970-05-29'),
      gender: 'Male',
      email: 'tony@starkindustries.com',
      phone: '555-3000',
      address: '10880 Malibu Point, Malibu, CA',
      emergencyContact: 'Pepper Potts (Wife) - 555-3001',
      assignedDoctorId: doctor1.id,
    },
  });

  const patient2 = await prisma.patient.create({
    data: {
      fullName: 'Steve Rogers',
      dateOfBirth: new Date('1918-07-04'),
      gender: 'Male',
      email: 'cap@shield.org',
      phone: '555-1941',
      address: 'Brooklyn, NY',
      emergencyContact: 'Bucky Barnes (Friend) - 555-1942',
      assignedDoctorId: doctor2.id,
    },
  });

  console.log('Created Patients:', [patient1.fullName, patient2.fullName]);

  // 4. Seed Diagnoses
  const diagnosis1 = await prisma.diagnosis.create({
    data: {
      icdCode: 'I42.9',
      diagnosisName: 'Cardiomyopathy',
      description: 'Palladium poisoning causing heart toxicity. Managed with Arc Reactor.',
      severity: Severity.SEVERE,
      patientId: patient1.id,
    },
  });

  const diagnosis2 = await prisma.diagnosis.create({
    data: {
      icdCode: 'F43.1',
      diagnosisName: 'Post-Traumatic Stress Disorder',
      description: 'PTSD related to combat and long-term sleep deprivation/cryopreservation.',
      severity: Severity.MODERATE,
      patientId: patient2.id,
    },
  });

  console.log('Created Diagnoses:', [diagnosis1.diagnosisName, diagnosis2.diagnosisName]);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
