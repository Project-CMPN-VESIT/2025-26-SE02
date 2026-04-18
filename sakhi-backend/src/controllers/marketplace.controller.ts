import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../utils/prisma';
import { uploadStream, deleteAsset } from '../config/cloudinary';
import multer from 'multer';
import { parsePagination } from '../utils/pagination';

// Multer memory storage for image uploads
export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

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
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      data: products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + limit < total },
    });
  } catch (error) {
    console.error('getProducts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /marketplace/products/me — seller's own products */
export const getMyProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({ where: { userId } });
    if (!seller) { res.json([]); return; }

    const products = await prisma.product.findMany({
      where: { sellerId: seller.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch (error) {
    console.error('getMyProducts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** GET /marketplace/products/:id */
export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { seller: { select: { businessName: true, description: true } } },
    });
    if (!product) { res.status(404).json({ error: 'Product not found' }); return; }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Seller Onboarding ───────────────────────────────────────────────────────

export const becomeSeller = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { businessName, description, category } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.upsert({
      where: { userId },
      update: { businessName, description, category },
      create: { userId, businessName, description, category, status: 'PENDING' },
    });

    res.status(201).json(seller);
  } catch (error) {
    console.error('becomeSeller error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMySellerProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({
      where: { userId },
    });
    
    if (!seller) {
      res.status(404).json({ error: 'Seller profile not found' });
      return;
    }
    
    res.json(seller);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Product CRUD ────────────────────────────────────────────────────────────

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { 
      nameEn, nameHi, nameMr, price, 
      description, descriptionEn, descriptionHi, descriptionMr,
      category, imageUrl, imagePublicId, stock 
    } = req.body;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({ where: { userId } });
    if (!seller) { res.status(403).json({ error: 'You must be a seller to create products' }); return; }

    const product = await prisma.product.create({
      data: {
        sellerId: seller.id,
        nameEn,
        nameHi,
        nameMr: nameMr || nameEn, // Default to nameEn for now
        price: parseFloat(price),
        descriptionEn: descriptionEn || description, // Map generic description to English
        descriptionHi: descriptionHi || '',
        descriptionMr: descriptionMr || '',
        category,
        imageUrl,
        imagePublicId,
        stock: parseInt(stock) || 0,
      },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error('createProduct error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** PUT /marketplace/products/:id — with ownership check */
export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { seller: { select: { userId: true } } },
    });

    if (!product) { res.status(404).json({ error: 'Product not found' }); return; }
    if (product.seller.userId !== userId) { res.status(403).json({ error: 'You can only edit your own products' }); return; }

    const { description, ...rest } = req.body;
    const updateData = description ? { ...rest, descriptionEn: description } : req.body;
    const updated = await prisma.product.update({ where: { id }, data: updateData });
    res.json(updated);
  } catch (error) {
    console.error('updateProduct error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/** DELETE /marketplace/products/:id — with ownership check */
export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const id = req.params.id as string;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { seller: { select: { userId: true } } },
    });

    if (!product) { res.status(404).json({ error: 'Product not found' }); return; }
    if (product.seller.userId !== userId) { res.status(403).json({ error: 'You can only delete your own products' }); return; }

    // Delete Cloudinary image if exists
    if (product.imagePublicId) {
      await deleteAsset(product.imagePublicId).catch(() => {});
    }

    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('deleteProduct error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Image Upload ────────────────────────────────────────────────────────────

export const uploadProductImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ error: 'No image file provided' }); return; }

    const result = await uploadStream(req.file!.buffer, 'sakhi/products');
    res.json({ imageUrl: result.secure_url, imagePublicId: result.public_id });
  } catch (error) {
    console.error('uploadProductImage error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
};

// ─── Analytics ───────────────────────────────────────────────────────────────

export const getSellerAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({ where: { userId } });
    if (!seller) { res.json({ totalProducts: 0, totalOrders: 0, totalRevenue: 0 }); return; }

    const totalProducts = await prisma.product.count({ where: { sellerId: seller.id } });

    // Get all product IDs for this seller
    const sellerProducts = await prisma.product.findMany({
      where: { sellerId: seller.id },
      select: { id: true },
    });
    const productIds = sellerProducts.map(p => p.id);

    // Find orders containing these products
    const orderItems = await prisma.orderItem.findMany({
      where: { productId: { in: productIds } },
      include: { order: { select: { status: true } } },
    });

    const paidItems = orderItems.filter(item => item.order.status === 'PAID' || item.order.status === 'PROCESSING' || item.order.status === 'DELIVERED');
    const totalOrders = new Set(paidItems.map(item => item.orderId)).size;
    const totalRevenue = paidItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    res.json({ totalProducts, totalOrders, totalRevenue });
  } catch (error) {
    console.error('getSellerAnalytics error:', error);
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
    console.error('createOrder error:', error);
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

export const getSellerOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const seller = await prisma.marketplaceSeller.findUnique({ where: { userId } });
    if (!seller) { res.json([]); return; }

    const orderItems = await prisma.orderItem.findMany({
      where: { product: { sellerId: seller.id } },
      include: {
        order: { include: { user: { include: { profile: true } } } },
        product: true
      },
      orderBy: { order: { createdAt: 'desc' } }
    });
    res.json(orderItems);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const id = req.params.id as string;
    const { status } = req.body;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const validStatuses = ['PENDING','PAID','PROCESSING','SHIPPED','DELIVERED','CANCELLED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const existingOrder = await prisma.order.findUnique({ where: { id } });
    if (!existingOrder) { res.status(404).json({ error: 'Order not found' }); return; }

    if (existingOrder.userId !== userId && role !== 'ADMIN' && role !== 'SELLER') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
