const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const phone = '+919876543210';
  let user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        phone,
        isVerified: true,
      }
    });
  }

  const provider = await prisma.provider.upsert({
    where: { userId: user.id },
    update: {
      fullName: 'Dr. Jennie Rose',
      city: 'Perungudi, Chennai',
      addressLine: 'Paws Vet Clinic, Perungudi',
      email: 'jennie@pawsclinic.com',
      mobileNumber: '9876543210',
      businessType: 'BUSINESS',
      services: ['Vet'],
    },
    create: {
      userId: user.id,
      fullName: 'Dr. Jennie Rose',
      city: 'Perungudi, Chennai',
      addressLine: 'Paws Vet Clinic, Perungudi',
      email: 'jennie@pawsclinic.com',
      mobileNumber: '9876543210',
      businessType: 'BUSINESS',
      services: ['Vet'],
    }
  });

  console.log('Seeded Vet Provider successfully:', provider);
}

main().catch(console.error).finally(() => prisma.$disconnect());
