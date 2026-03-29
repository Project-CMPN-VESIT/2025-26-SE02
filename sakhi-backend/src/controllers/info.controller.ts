import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getHealthArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const { categoryId } = req.query as { categoryId?: string };
    const articles = await prisma.healthArticle.findMany({
      where: categoryId ? { categoryId } : {},
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getHealthArticleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const article = await prisma.healthArticle.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!article) { res.status(404).json({ error: 'Article not found' }); return; }
    res.json(article);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getHealthCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.healthCategory.findMany();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSchemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query as { category?: string };
    const schemes = await prisma.scheme.findMany({
      where: category ? { category } : {},
      orderBy: { createdAt: 'desc' },
    });
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSchemeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const scheme = await prisma.scheme.findUnique({ where: { id } });
    if (!scheme) { res.status(404).json({ error: 'Scheme not found' }); return; }
    res.json(scheme);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
