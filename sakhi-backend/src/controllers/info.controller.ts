import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// ─── Pagination helper ────────────────────────────────────────────────────────

function parsePagination(query: any) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

// ─── Health Articles ──────────────────────────────────────────────────────────

/** GET /info/articles?categoryId=&page=1&limit=20 */
export const getHealthArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query as { categoryId?: string };
    const { page, limit, skip } = parsePagination(req.query);
    const where = categoryId ? { categoryId } : {};

    const [articles, total] = await Promise.all([
      prisma.healthArticle.findMany({
        where,
        skip,
        take: limit,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.healthArticle.count({ where }),
    ]);

    res.json({
      data: articles,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + limit < total },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /info/articles/:id */
export const getHealthArticleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const article = await prisma.healthArticle.findUnique({
      where: { id: req.params.id as string },
      include: { category: true },
    });
    if (!article) { res.status(404).json({ error: 'Article not found' }); return; }
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /info/health-categories */
export const getHealthCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const [categories, total] = await Promise.all([
      prisma.healthCategory.findMany({
        skip,
        take: limit,
        include: { _count: { select: { articles: true } } },
      }),
      prisma.healthCategory.count(),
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

// ─── Schemes ─────────────────────────────────────────────────────────────────

/** GET /info/schemes?category=&page=1&limit=20 */
export const getSchemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query as { category?: string };
    const { page, limit, skip } = parsePagination(req.query);
    const where = category ? { category } : {};

    const [schemes, total] = await Promise.all([
      prisma.scheme.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.scheme.count({ where }),
    ]);

    res.json({
      data: schemes,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + limit < total },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /info/schemes/:id */
export const getSchemeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const scheme = await prisma.scheme.findUnique({ where: { id: req.params.id as string } });
    if (!scheme) { res.status(404).json({ error: 'Scheme not found' }); return; }
    res.json(scheme);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
