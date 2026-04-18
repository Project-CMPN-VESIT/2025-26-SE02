const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const categories = await prisma.skillCategory.findMany();
  console.log('Categories:', JSON.stringify(categories, null, 2));
  const courses = await prisma.course.findMany();
  console.log('Courses:', JSON.stringify(courses, null, 2));
  process.exit(0);
}

check();
