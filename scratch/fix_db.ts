import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Using URL:', process.env.DATABASE_URL?.substring(0, 20) + '...');

    console.log('Granting permissions...');
    await prisma.$executeRawUnsafe(
      `GRANT USAGE ON SCHEMA public TO anon, authenticated, postgres, service_role;`,
    );
    await prisma.$executeRawUnsafe(
      `GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, postgres, service_role;`,
    );
    await prisma.$executeRawUnsafe(
      `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, postgres, service_role;`,
    );

    console.log('Disabling RLS...');
    await prisma.$executeRawUnsafe(`ALTER TABLE "households" DISABLE ROW LEVEL SECURITY;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "members" DISABLE ROW LEVEL SECURITY;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "recurring_expenses" DISABLE ROW LEVEL SECURITY;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "monthly_bills" DISABLE ROW LEVEL SECURITY;`);
    await prisma.$executeRawUnsafe(`ALTER TABLE "settlements" DISABLE ROW LEVEL SECURITY;`);

    console.log('Done!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
