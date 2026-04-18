import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { notificationService } from '../services/notification.service';
import { parsePagination } from '../utils/pagination';

// ─── Categories & Courses ────────────────────────────────────────────────────

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const where = { courses: { some: {} } };
    const [categories, total] = await Promise.all([
      prisma.skillCategory.findMany({
        where,
        skip,
        take: limit,
        include: { _count: { select: { courses: true } } },
      }),
      prisma.skillCategory.count({ where }),
    ]);

    res.json({
      data: categories,
      pagination: { 
        page, 
        limit, 
        total, 
        totalPages: Math.ceil(total / limit), 
        hasMore: skip + limit < total 
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /skills/courses?categoryId=&page=1&limit=20 */
export const getCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query as { categoryId?: string };
    const { page, limit, skip } = parsePagination(req.query);
    const where = categoryId ? { categoryId } : {};

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true,
          _count: { select: { lessons: true } },
        },
      }),
      prisma.course.count({ where }),
    ]);

    res.json({
      data: courses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + limit < total },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /skills/courses/enrolled */
export const getMyEnrolledCourses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const enrolled = await prisma.userCourseProgress.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            category: true,
            _count: { select: { lessons: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json(enrolled.map(e => ({
      ...e.course,
      progress: Math.round((e.progress || 0) * 100),
      isCompleted: e.isCompleted,
      enrolledAt: e.createdAt,
    })));
  } catch (error) {
    console.error('getMyEnrolledCourses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCourseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as AuthRequest).user?.userId;
    const course = await prisma.course.findUnique({
      where: { id: req.params.id as string },
      include: {
        lessons: { 
          orderBy: { order: 'asc' },
          include: { 
            quiz: true,
            lessonProgress: userId ? { where: { userId } } : false
          } 
        },
        _count: { select: { lessons: true } },
      },
    });
    if (!course) { res.status(404).json({ error: 'Course not found' }); return; }
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Enrollment ──────────────────────────────────────────────────────────────

export const enrollCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const courseId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const progress = await prisma.userCourseProgress.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId },
    });
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Lesson Progress ─────────────────────────────────────────────────────────

export const updateLessonProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const lessonId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }

    const courseId = lesson.courseId;
    const [totalLessons, completedLessons] = await Promise.all([
      prisma.lesson.count({ where: { courseId } }),
      prisma.lessonProgress.count({ where: { userId, lesson: { courseId } } }),
    ]);

    const progressPercentage = totalLessons > 0 ? completedLessons / totalLessons : 0;

    const courseProgress = await prisma.userCourseProgress.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { progress: progressPercentage },
      create: { userId, courseId, progress: progressPercentage },
    });

    res.json({
      courseId,
      lessonId,
      completedLessons,
      totalLessons,
      progress: progressPercentage,
      isCompleted: courseProgress.isCompleted,
    });
  } catch (error) {
    console.error('updateLessonProgress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Complete Lesson ─────────────────────────────────────────────────────────

async function markLessonComplete(
  userId: string,
  lessonId: string
): Promise<{ alreadyCompleted: boolean; courseCompleted: boolean; progress: number }> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { courseId: true, course: { select: { titleEn: true } } },
  });
  if (!lesson) throw new Error('Lesson not found');

  const courseId = lesson.courseId;

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: {},
    create: { userId, lessonId },
  });

  const [totalLessons, completedCount] = await Promise.all([
    prisma.lesson.count({ where: { courseId } }),
    prisma.lessonProgress.count({ where: { userId, lesson: { courseId } } }),
  ]);

  const progress = totalLessons > 0 ? completedCount / totalLessons : 0;
  const allDone = completedCount >= totalLessons;

  await prisma.userCourseProgress.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: { progress, isCompleted: allDone },
    create: { userId, courseId, progress, isCompleted: allDone },
  });

  if (allDone) {
    const existingCert = await prisma.certificate.findFirst({ where: { userId, courseId } });
    if (!existingCert) {
      await prisma.certificate.create({
        data: { userId, courseId, courseName: lesson.course.titleEn },
      });

      // Send push notification
      notificationService.sendNotificationToUser(
        userId,
        '🎓 Certificate Earned!',
        `Congratulations! You completed "${lesson.course.titleEn}" and earned a certificate.`,
        { type: 'certificate', courseId }
      ).catch((e: any) => console.error('Push notification error:', e));
      
      // Send Email in background
      try {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: { profile: true }
        });
        if (user?.email) {
          const { sendCertificateEmail } = require('../utils/mailer');
          sendCertificateEmail(user.email, user.profile?.fullName || 'Sakhi User', lesson.course.titleEn)
            .catch((e: any) => console.error('Delayed email error:', e));
        }
      } catch (e) {
        console.error('Failed to trigger certificate email:', e);
      }
    }
  }

  return { alreadyCompleted: completedCount > 0 && completedCount <= totalLessons, courseCompleted: allDone, progress };
}

export const completeLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const lessonId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const result = await markLessonComplete(userId, lessonId);
    res.json({ message: 'Lesson marked as complete', ...result });
  } catch (error: any) {
    if (error.message === 'Lesson not found') {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }
    console.error('completeLesson error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Quiz ────────────────────────────────────────────────────────────────────

export const submitQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const courseId = req.params.id as string;
    const { lessonId, answers } = req.body as { lessonId: string; answers: string[] };

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }
    if (!lessonId) { res.status(400).json({ error: 'lessonId is required' }); return; }
    if (!Array.isArray(answers)) { res.status(400).json({ error: 'answers must be an array' }); return; }

    const quiz = await prisma.quiz.findUnique({ where: { lessonId } });
    if (!quiz) { res.status(404).json({ error: 'No quiz found for this lesson' }); return; }

    const questions = quiz.questions as Array<{
      question: string;
      options: string[];
      correctAnswer: string;
    }>;

    if (answers.length !== questions.length) {
      res.status(400).json({ error: `Expected ${questions.length} answers, received ${answers.length}` });
      return;
    }

    let correct = 0;
    const breakdown = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) correct++;
      return { question: q.question, submitted: answers[i], correct: q.correctAnswer, isCorrect };
    });

    const scorePercent = Math.round((correct / questions.length) * 100);
    const passed = scorePercent >= (quiz.passingScore ?? 70);

    let courseCompleted = false;
    if (passed) {
      const result = await markLessonComplete(userId, lessonId);
      courseCompleted = result.courseCompleted;
    }

    res.json({
      score: scorePercent,
      passed,
      correct,
      total: questions.length,
      courseCompleted,
      breakdown,
      message: passed
        ? `Passed with ${scorePercent}%! 🎉`
        : `Score ${scorePercent}% — need ${quiz.passingScore ?? 70}% to pass. Try again!`,
    });
  } catch (error) {
    console.error('submitQuiz error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Certificates ────────────────────────────────────────────────────────────

export const getMyCertificates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const certificates = await prisma.certificate.findMany({
      where: { userId },
      include: { user: { include: { profile: true } } },
      orderBy: { issuedAt: 'desc' },
    });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
