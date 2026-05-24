import prisma from '../config/db';

beforeAll(async () => {
  // Check db connection is active
  await prisma.$connect();
});

afterAll(async () => {
  // Disconnect db connection
  await prisma.$disconnect();
});
