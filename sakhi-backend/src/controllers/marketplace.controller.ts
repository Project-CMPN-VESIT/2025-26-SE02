import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';

// ─── Pagination helper ────────────────────────────────────────────────────────

function parsePagination(query: any) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

// ─── Products ────────────────────────────────────────────────────────────────

/** GET /marketplace/products?category=&page=1&limit=20 */
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query as { category?: string };
    const { page, limit, skip } = parsePagination(req.query);
    const where = category ? { category } : {};

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: { seller: { select: { businessName: true } } },
        orderBy: { nameEn: 'asc' },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + limit < total },
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { seller: true },
    });
    if (!product) { res.status(404).json({ error: 'Product not found' }); return; }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const becomeSeller = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { businessName, description } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.upsert({
      where: { userId },
      update: { businessName, description },
      create: { userId, businessName, description },
    });

    // Update user role to SELLER
    await prisma.user.update({
      where: { id: userId },
      data: { role: 'SELLER' },
    });

    res.status(201).json(seller);
  } catch (error) {
    console.error('becomeSeller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { nameEn, nameHi, price, description, category, imageUrl, stock } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({
      where: { userId },
    });

    if (!seller) {
      res.status(403).json({ error: 'You must be a seller to create products' });
      return;
    }

    const product = await prisma.product.create({
      data: {
        sellerId: seller.id,
        nameEn,
        nameHi,
        price: parseFloat(price),
        description,
        category,
        imageUrl,
        stock: parseInt(stock) || 0,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error('createProduct error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const product = await prisma.product.update({
      where: { id },
      data: req.body,
    });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({
      where: { userId },
    });

    if (!seller) {
      res.json([]);
      return;
    }

    const products = await prisma.product.findMany({
      where: { sellerId: seller.id },
      orderBy: { nameEn: 'asc' },
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Orders ──────────────────────────────────────────────────────────────────

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { totalAmount, items } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const order = await prisma.order.create({
      data: {
        userId: userId as string,
        totalAmount,
        items: { create: items },
      },
      include: { items: { include: { product: true } } },
    });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
