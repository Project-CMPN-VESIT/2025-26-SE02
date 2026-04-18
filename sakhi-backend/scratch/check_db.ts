const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    const counts = {
      users: await prisma.user.count(),
      categories: await prisma.skillCategory.count(),
      courses: await prisma.course.count(),
      lessons: await prisma.lesson.count(),
      quizzes: await prisma.quiz.count(),
      schemes: await prisma.scheme.count(),
      healthCategories: await prisma.healthCategory.count(),
      healthArticles: await prisma.healthArticle.count(),
      products: await prisma.product.count(),
    };
    
    console.log('--- Database Content Summary ---');
    console.table(counts);

    // Sample check for Cloudinary URLs
    const sampleCourse = await prisma.course.findFirst();
    console.log('Sample Course Thumbnail:', sampleCourse?.thumbnailUrl);
    
    const sampleLesson = await prisma.lesson.findFirst();
    console.log('Sample Lesson Video:', sampleLesson?.videoUrl);

  } catch (error) {
    console.error('Check data error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
