import { z } from 'zod';

export const createProductSchema = z.object({
  nameEn: z.string().min(1, 'English name is required').max(200),
  nameHi: z.string().max(200).optional().default(''),
  nameMr: z.string().max(200).optional().default(''),
  price: z
    .union([z.number(), z.string()])
    .transform((v) => parseFloat(String(v)))
    .refine((v) => !isNaN(v) && v > 0, 'Price must be a positive number'),
  description: z.string().max(1000).optional(),
  descriptionEn: z.string().max(1000).optional(),
  descriptionHi: z.string().max(1000).optional(),
  descriptionMr: z.string().max(1000).optional(),
  category: z.string().max(100).optional(),
  imageUrl: z.string().optional().or(z.literal('')),
  imagePublicId: z.string().optional().or(z.literal('')),
  stock: z
    .union([z.number(), z.string()])
    .transform((v) => parseInt(String(v), 10))
    .refine((v) => !isNaN(v) && v >= 0, 'Stock must be a non-negative integer')
    .optional()
    .default(0),
});

const orderItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  price: z.number().positive('Price must be positive'),
});

export const createOrderSchema = z.object({
  totalAmount: z.number().positive('Total amount must be positive'),
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
