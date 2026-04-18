import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// ─── Skill Categories ─────────────────────────────────────────────────────────

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nameEn, nameHi, nameMr, description, imageUrl } = req.body;
    const category = await prisma.skillCategory.create({
      data: { 
        nameEn, 
        nameHi, 
        nameMr: nameMr || nameEn, 
        description, 
        imageUrl 
      },
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const listCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.skillCategory.findMany({
      include: { _count: { select: { courses: true } } },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    const category = await prisma.skillCategory.update({ where: { id }, data });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.skillCategory.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const listCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const courses = await prisma.course.findMany({
      include: { category: true, _count: { select: { lessons: true } } },
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Courses ──────────────────────────────────────────────────────────────────

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      categoryId, titleEn, titleHi, titleMr, 
      descriptionEn, descriptionHi, descriptionMr, 
      thumbnailUrl, videoUrl 
    } = req.body;
    const course = await prisma.course.create({
      data: { 
        categoryId, 
        titleEn, 
        titleHi, 
        titleMr: titleMr || titleEn,
        descriptionEn, 
        descriptionHi, 
        descriptionMr: descriptionMr || '',
        thumbnailUrl, 
        videoUrl 
      },
      include: { category: true },
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    const course = await prisma.course.update({ 
      where: { id }, 
      data, 
      include: { category: true } 
    });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.course.delete({ where: { id } });
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Lessons ──────────────────────────────────────────────────────────────────

export const listLessons = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId } = req.query as { courseId?: string };
    const where = courseId ? { courseId } : {};
    const lessons = await prisma.lesson.findMany({
      where,
      orderBy: { order: 'asc' },
      include: { course: { select: { titleEn: true } } }
    });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/v1/admin/lessons
 * Body: { courseId, titleEn, titleHi, contentEn?, contentHi?, videoUrl?, order, quiz? }
 * quiz: { questions: [{question, options, correctAnswer}], passingScore? }
 */
export const createLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      courseId, titleEn, titleHi, titleMr, contentEn, contentHi, contentMr,
      videoUrl, order, quiz,
    } = req.body;

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        titleEn,
        titleHi,
        titleMr: titleMr || titleEn,
        contentEn,
        contentHi,
        contentMr: contentMr || '',
        videoUrl,
        order: parseInt(order as any),
        ...(quiz && {
          quiz: {
            create: {
              questions: quiz.questions,
              passingScore: quiz.passingScore ?? 70,
            },
          },
        }),
      },
      include: { quiz: true },
    });
    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { 
      courseId, titleEn, titleHi, titleMr, 
      contentEn, contentHi, contentMr, 
      videoUrl, order 
    } = req.body;

    const lesson = await prisma.lesson.update({ 
      where: { id }, 
      data: {
        courseId,
        titleEn, titleHi, titleMr,
        contentEn, contentHi, contentMr,
        videoUrl, order: order ? parseInt(order as any) : undefined
      } 
    });
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.lesson.delete({ where: { id } });
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Quiz Management ──────────────────────────────────────────────────────────

/** GET /admin/lessons/:id/quiz */
export const getQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const lessonId = req.params.id as string;
    const quiz = await prisma.quiz.findUnique({ where: { lessonId } });
    res.json(quiz ?? { questions: [], passingScore: 70 });
  } catch (error) {
    console.error('[Admin] getQuiz error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** PUT /admin/lessons/:id/quiz */
export const upsertQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const lessonId = req.params.id as string;
    const { questions, passingScore } = req.body;
    if (!Array.isArray(questions)) {
      res.status(400).json({ error: 'questions must be an array' }); return;
    }
    for (const q of questions) {
      if (!q.question || !Array.isArray(q.options) || q.options.length < 2 || !q.correctAnswer) {
        res.status(400).json({ error: 'Each question needs: question, options (min 2), correctAnswer' }); return;
      }
    }
    const quiz = await prisma.quiz.upsert({
      where: { lessonId },
      update: { questions: questions as any, passingScore: passingScore ?? 70 },
      create: { lessonId, questions: questions as any, passingScore: passingScore ?? 70 },
    });
    res.json(quiz);
  } catch (error) {
    console.error('[Admin] upsertQuiz error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Health Categories ────────────────────────────────────────────────────────

export const createHealthCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nameEn, nameHi, nameMr, imageUrl } = req.body;
    const category = await prisma.healthCategory.create({
      data: { nameEn, nameHi, nameMr: nameMr || nameEn, imageUrl },
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateHealthCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    const category = await prisma.healthCategory.update({ where: { id }, data });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteHealthCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.healthCategory.delete({ where: { id } });
    res.json({ message: 'Health Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const listHealthCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.healthCategory.findMany({
      include: { _count: { select: { articles: true } } },
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Health Articles ──────────────────────────────────────────────────────────

export const createHealthArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      categoryId, titleEn, titleHi, titleMr, 
      descriptionEn, descriptionHi, descriptionMr,
      contentEn, contentHi, contentMr, imageUrl, link 
    } = req.body;
    const article = await prisma.healthArticle.create({
      data: { 
        categoryId, 
        titleEn, 
        titleHi, 
        titleMr: titleMr || titleEn,
        descriptionEn,
        descriptionHi,
        descriptionMr: descriptionMr || descriptionEn,
        contentEn, 
        contentHi, 
        contentMr: contentMr || '',
        imageUrl,
        link
      },
      include: { category: true },
    });
    res.status(201).json(article);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateHealthArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { 
      categoryId, titleEn, titleHi, titleMr, 
      descriptionEn, descriptionHi, descriptionMr,
      contentEn, contentHi, contentMr, imageUrl, link 
    } = req.body;

    const article = await prisma.healthArticle.update({ 
      where: { id }, 
      data: {
        categoryId,
        titleEn, titleHi, titleMr,
        descriptionEn, descriptionHi, descriptionMr,
        contentEn, contentHi, contentMr,
        imageUrl, link
      }, 
      include: { category: true } 
    });
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteHealthArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.healthArticle.delete({ where: { id } });
    res.json({ message: 'Health article deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const listHealthArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const articles = await prisma.healthArticle.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Schemes ──────────────────────────────────────────────────────────────────

export const createScheme = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      titleEn, titleHi, titleMr, 
      descriptionEn, descriptionHi, descriptionMr, 
      link, imageUrl, category,
      eligibility, documents, steps
    } = req.body;
    const scheme = await prisma.scheme.create({
      data: { 
        titleEn, 
        titleHi, 
        titleMr: titleMr || titleEn,
        descriptionEn, 
        descriptionHi, 
        descriptionMr: descriptionMr || '',
        link, 
        imageUrl, 
        category,
        eligibility: eligibility || [],
        documents: documents || [],
        steps: steps || []
      },
    });
    res.status(201).json(scheme);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateScheme = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    const scheme = await prisma.scheme.update({ where: { id }, data });
    res.json(scheme);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteScheme = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.scheme.delete({ where: { id } });
    res.json({ message: 'Scheme deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const listSchemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const schemes = await prisma.scheme.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Users (list / role management) ──────────────────────────────────────────

export const listUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        profile: { select: { fullName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { role } = req.body;

    const validRoles = ['USER', 'ADMIN', 'SELLER'];
    if (!validRoles.includes(role)) {
      res.status(400).json({ error: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
      return;
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, role: true },
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Seller Approvals ────────────────────────────────────────────────────────

export const getPendingSellers = async (req: Request, res: Response): Promise<void> => {
  try {
    const sellers = await prisma.marketplaceSeller.findMany({
      where: { status: 'PENDING' },
      include: {
        user: { select: { email: true, profile: { select: { fullName: true, avatarUrl: true } } } }
      }
    });
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const approveSeller = async (req: Request, res: Response): Promise<void> => {
  try {
    const sellerId = req.params.id as string;
    
    // Update Seller
    const seller = await prisma.marketplaceSeller.update({
      where: { id: sellerId },
      data: { status: 'APPROVED' },
    });

    // Update User Role to SELLER
    await prisma.user.update({
      where: { id: seller.userId },
      data: { role: 'SELLER' },
    });

    res.json({ message: 'Seller approved successfully', seller });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const rejectSeller = async (req: Request, res: Response): Promise<void> => {
  try {
    const sellerId = req.params.id as string;
    const seller = await prisma.marketplaceSeller.update({
      where: { id: sellerId },
      data: { status: 'REJECTED' },
    });
    res.json({ message: 'Seller rejected', seller });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
