const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Sakhi Database ---');
  const hashedPin = await bcrypt.hash('1234', 10);

  // 1. Create a Default Admin & User
  const admin = await prisma.user.upsert({
    where: { email: "admin@sakhi.com" },
    update: { pin: hashedPin, role: 'ADMIN' },
    create: {
      email: "admin@sakhi.com",
      pin: hashedPin,
      role: 'ADMIN',
      profile: {
        create: {
          fullName: 'Sakhi Admin',
          city: 'New Delhi',
          state: 'Delhi',
          language: 'en',
        },
      },
    },
  });
  console.log('✅ Admin user created/updated');

  // 2. Skill Categories
  const catCrafts = await prisma.skillCategory.upsert({
    where: { id: 'cat-crafts' }, // Using fixed IDs for idempotency in seed
    update: {},
    create: {
      id: 'cat-crafts',
      nameEn: 'Crafts',
      nameHi: 'शिल्प',
      description: 'Traditional and modern crafts for home businesses',
      imageUrl: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770',
    },
  });

  const catDigital = await prisma.skillCategory.upsert({
    where: { id: 'cat-digital' },
    update: {},
    create: {
      id: 'cat-digital',
      nameEn: 'Digital Skills',
      nameHi: 'डिजिटल कौशल',
      description: 'Learn to use smartphones and computers for growth',
      imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3',
    },
  });

  // 3. Courses & Lessons
  const courseBasket = await prisma.course.upsert({
    where: { id: 'course-basket' },
    update: {},
    create: {
      id: 'course-basket',
      categoryId: catCrafts.id,
      titleEn: 'Basket Weaving',
      titleHi: 'टोकरी बुनाई',
      descriptionEn: 'Learn to weave beautiful baskets from scratch',
      descriptionHi: 'सुंदर टोकरियाँ बुनना सीखें',
      thumbnailUrl: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770',
    },
  });

  // Lessons for Basket Weaving
  const lesson1 = await prisma.lesson.upsert({
    where: { id: 'lesson-basket-1' },
    update: {},
    create: {
      id: 'lesson-basket-1',
      courseId: courseBasket.id,
      titleEn: 'Introduction to Materials',
      titleHi: 'सामग्री का परिचय',
      contentEn: 'You will need bamboo strips, scissors, and water...',
      contentHi: 'आपको बांस की पट्टियाँ, कैंची और पानी की आवश्यकता होगी...',
      videoUrl: 'https://res.cloudinary.com/dqfwkavre/video/upload/v1774557508/5815277-hd_1920_1080_25fps_cjzpjy.mp4',
      order: 1,
    },
  });

  const lesson2 = await prisma.lesson.upsert({
    where: { id: 'lesson-basket-2' },
    update: {},
    create: {
      id: 'lesson-basket-2',
      courseId: courseBasket.id,
      titleEn: 'The Base Weave',
      titleHi: 'बेस बुनाई',
      contentEn: 'Start by crossing two strips and adding more...',
      contentHi: 'दो पट्टियों को क्रॉस करके और अधिक जोड़कर शुरू करें...',
      videoUrl: 'https://res.cloudinary.com/dqfwkavre/video/upload/v1774557508/5815277-hd_1920_1080_25fps_cjzpjy.mp4',
      order: 2,
    },
  });

  // Quiz for Lesson 2
  await prisma.quiz.upsert({
    where: { lessonId: lesson2.id },
    update: {},
    create: {
      lessonId: lesson2.id,
      questions: [
        {
          question: 'What material is primarily used for the baskets in this lesson?',
          options: ['Plastic', 'Bamboo', 'Steel', 'Wool'],
          correctAnswer: 'Bamboo',
        },
        {
          question: 'Why do we use water during weaving?',
          options: ['To clean it', 'To make strips flexible', 'To drink', 'To wash hands'],
          correctAnswer: 'To make strips flexible',
        },
      ],
      passingScore: 50,
    },
  });

  // 4. Health Content
  const healthCatNutrition = await prisma.healthCategory.upsert({
    where: { id: 'hcat-nutrition' },
    update: {},
    create: {
      id: 'hcat-nutrition',
      nameEn: 'Nutrition',
      nameHi: 'पोषण',
      imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
    },
  });

  await prisma.healthArticle.upsert({
    where: { id: 'art-iron' },
    update: {},
    create: {
      id: 'art-iron',
      categoryId: healthCatNutrition.id,
      titleEn: 'Importance of Iron',
      titleHi: 'आयरन का महत्व',
      contentEn: 'Iron is essential for healthy blood and energy levels...',
      contentHi: 'स्वस्थ रक्त और ऊर्जा के स्तर के लिए आयरन आवश्यक है...',
      imageUrl: 'https://images.unsplash.com/photo-1515023115689-589c33041d3c',
    },
  });

  // 5. Government Schemes
  await prisma.scheme.upsert({
    where: { id: 'scheme-ujjwala' },
    update: {},
    create: {
      id: 'scheme-ujjwala',
      titleEn: 'Pradhan Mantri Ujjwala Yojana',
      titleHi: 'प्रधानमंत्री उज्ज्वला योजना',
      descriptionEn: 'Provides LPG connections to women in below poverty line households.',
      descriptionHi: 'गरीबी रेखा से नीचे के परिवारों की महिलाओं को एलपीजी कनेक्शन प्रदान करता है।',
      link: 'https://www.pmuy.gov.in/',
      imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d',
      category: 'Social Welfare',
    },
  });

  console.log('--- Seeding Finished Successfully! ---');
}

main()
  .catch((e) => {
    console.error('Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
