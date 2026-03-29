import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';

// ─── Categories & Courses ────────────────────────────────────────────────────

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.skillCategory.findMany({
      include: { _count: { select: { courses: true } } },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query as { categoryId?: string };
    const courses = await prisma.course.findMany({
      where: categoryId ? { categoryId } : {},
      include: {
        category: true,
        _count: { select: { lessons: true } },
      },
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCourseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lessons: { orderBy: { order: 'asc' } },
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
      where: { userId_courseId: { userId: userId as string, courseId } },
      update: {},
      create: { userId: userId as string, courseId },
    });
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Lesson Progress ─────────────────────────────────────────────────────────

/**
 * PUT /api/v1/skills/lessons/:id/progress
 * Returns updated course-level progress percentage for the lesson's course.
 */
export const updateLessonProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const lessonId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    // Find the lesson to get its courseId
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lesson) { res.status(404).json({ error: 'Lesson not found' }); return; }

    const courseId = lesson.courseId;

    // Count total lessons and how many this user has completed
    const [totalLessons, completedLessons] = await Promise.all([
      prisma.lesson.count({ where: { courseId } }),
      prisma.lessonProgress.count({ where: { userId, lesson: { courseId } } }),
    ]);

    const progressPercentage = totalLessons > 0 ? completedLessons / totalLessons : 0;

    // Ensure UserCourseProgress exists and update progress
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

/**
 * Shared helper — marks a lesson complete and updates overall course progress.
 * Issues a certificate if all lessons are done.
 */
async function markLessonComplete(
  userId: string,
  lessonId: string
): Promise<{ alreadyCompleted: boolean; courseCompleted: boolean; progress: number }> {
  // Find the lesson's course
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: { courseId: true, course: { select: { titleEn: true } } },
  });
  if (!lesson) throw new Error('Lesson not found');

  const courseId = lesson.courseId;

  // Upsert LessonProgress — idempotent
  const { count: existingCount } = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: {},
    create: { userId, lessonId },
  }).then(() => ({ count: 1 }));

  // Recount completions
  const [totalLessons, completedCount] = await Promise.all([
    prisma.lesson.count({ where: { courseId } }),
    prisma.lessonProgress.count({ where: { userId, lesson: { courseId } } }),
  ]);

  const progress = totalLessons > 0 ? completedCount / totalLessons : 0;
  const allDone = completedCount >= totalLessons;

  // Update UserCourseProgress
  await prisma.userCourseProgress.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: { progress, isCompleted: allDone },
    create: { userId, courseId, progress, isCompleted: allDone },
  });

  // Issue certificate if course just completed
  if (allDone) {
    const existingCert = await prisma.certificate.findFirst({
      where: { userId, courseId },
    });
    if (!existingCert) {
      await prisma.certificate.create({
        data: {
          userId,
          courseId,
          courseName: lesson.course.titleEn,
        },
      });
    }
  }

  return { alreadyCompleted: existingCount === 0, courseCompleted: allDone, progress };
}

/**
 * POST /api/v1/skills/lessons/:id/complete
 */
export const completeLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const lessonId = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const result = await markLessonComplete(userId, lessonId);
    res.json({
      message: 'Lesson marked as complete',
      ...result,
    });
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

/**
 * POST /api/v1/skills/courses/:id/quiz
 * Body: { lessonId: string, answers: string[] }
 *
 * Quiz questions are stored in DB as:
 * [{ question: string, options: string[], correctAnswer: string }]
 */
export const submitQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const courseId = req.params.id as string;
    const { lessonId, answers } = req.body as { lessonId: string; answers: string[] };

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }
    if (!lessonId) { res.status(400).json({ error: 'lessonId is required' }); return; }
    if (!Array.isArray(answers)) { res.status(400).json({ error: 'answers must be an array' }); return; }

    // Fetch quiz for the given lesson
    const quiz = await prisma.quiz.findUnique({
      where: { lessonId },
    });
    if (!quiz) { res.status(404).json({ error: 'No quiz found for this lesson' }); return; }

    // Parse questions from JSON column
    const questions = quiz.questions as Array<{
      question: string;
      options: string[];
      correctAnswer: string;
    }>;

    if (answers.length !== questions.length) {
      res.status(400).json({
        error: `Expected ${questions.length} answers, received ${answers.length}`,
      });
      return;
    }

    // Score the quiz
    let correct = 0;
    const breakdown = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correctAnswer;
      if (isCorrect) correct++;
      return {
        question: q.question,
        submitted: answers[i],
        correct: q.correctAnswer,
        isCorrect,
      };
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

/**
 * GET /api/v1/skills/certificates/me
 */
export const getMyCertificates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const certificates = await prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
