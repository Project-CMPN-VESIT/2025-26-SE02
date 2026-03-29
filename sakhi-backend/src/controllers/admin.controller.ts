import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// ─── Skill Categories ─────────────────────────────────────────────────────────

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nameEn, nameHi, description, imageUrl } = req.body;
    const category = await prisma.skillCategory.create({
      data: { nameEn, nameHi, description, imageUrl },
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

// ─── Courses ──────────────────────────────────────────────────────────────────

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId, titleEn, titleHi, descriptionEn, descriptionHi, thumbnailUrl } = req.body;
    const course = await prisma.course.create({
      data: { categoryId, titleEn, titleHi, descriptionEn, descriptionHi, thumbnailUrl },
      include: { category: true },
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Lessons ──────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/admin/lessons
 * Body: { courseId, titleEn, titleHi, contentEn?, contentHi?, videoUrl?, order, quiz? }
 * quiz: { questions: [{question, options, correctAnswer}], passingScore? }
 */
export const createLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      courseId, titleEn, titleHi, contentEn, contentHi,
      videoUrl, order, quiz,
    } = req.body;

    const lesson = await prisma.lesson.create({
      data: {
        courseId,
        titleEn,
        titleHi,
        contentEn,
        contentHi,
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

// ─── Health Categories ────────────────────────────────────────────────────────

export const createHealthCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nameEn, nameHi, imageUrl } = req.body;
    const category = await prisma.healthCategory.create({
      data: { nameEn, nameHi, imageUrl },
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Health Articles ──────────────────────────────────────────────────────────

export const createHealthArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId, titleEn, titleHi, contentEn, contentHi, imageUrl } = req.body;
    const article = await prisma.healthArticle.create({
      data: { categoryId, titleEn, titleHi, contentEn, contentHi, imageUrl },
      include: { category: true },
    });
    res.status(201).json(article);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Schemes ──────────────────────────────────────────────────────────────────

export const createScheme = async (req: Request, res: Response): Promise<void> => {
  try {
    const { titleEn, titleHi, descriptionEn, descriptionHi, link, imageUrl, category } = req.body;
    const scheme = await prisma.scheme.create({
      data: { titleEn, titleHi, descriptionEn, descriptionHi, link, imageUrl, category },
    });
    res.status(201).json(scheme);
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
        phoneNumber: true,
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
      select: { id: true, phoneNumber: true, role: true },
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
