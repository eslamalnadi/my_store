import {
  categories,
  products,
  orders,
  settings,
  productVariants,
  coupons,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type Settings,
  type InsertSettings,
  type ProductVariant,
  type InsertProductVariant,
  type Coupon,
  type InsertCoupon,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {

  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Product operations
  getAllProducts(): Promise<Product[]>;
  getProductsByCategory(categoryId: string): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Product Variant operations
  getProductVariants(productId: string): Promise<ProductVariant[]>;
  setProductVariants(productId: string, variants: { color?: string | null; size?: string | null; stock: number }[]): Promise<ProductVariant[]>;
  updateProductStock(productId: string): Promise<void>;
  reduceVariantStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean>;
  restoreVariantStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean>;
  reduceStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean>;
  restoreStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean>;

  // Order operations
  getAllOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;

  // Settings operations
  getSettings(): Promise<Settings | undefined>;
  updateSettings(settingsData: Partial<InsertSettings>): Promise<Settings>;
  initializeSettings(): Promise<Settings>;

  // Data reset operations
  clearAllProducts(): Promise<void>;
  clearAllCategories(): Promise<void>;
  clearAllOrders(): Promise<void>;
  clearCompletedOrders(): Promise<void>;
  clearNewOrders(): Promise<void>;
  clearAllData(): Promise<void>;

  // Coupon operations
  getAllCoupons(): Promise<Coupon[]>;
  getCoupon(id: string): Promise<Coupon | undefined>;
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  updateCoupon(id: string, coupon: Partial<InsertCoupon>): Promise<Coupon | undefined>;
  deleteCoupon(id: string): Promise<boolean>;
  incrementCouponUsage(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category || undefined;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const [updated] = await db
      .update(categories)
      .set(category)
      .where(eq(categories.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  // Product operations
  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.categoryId, categoryId));
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.featured, true));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set(product)
      .where(eq(products.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  // Product Variant operations
  async getProductVariants(productId: string): Promise<ProductVariant[]> {
    return await db.select().from(productVariants).where(eq(productVariants.productId, productId));
  }

  async setProductVariants(productId: string, variants: { color?: string | null; size?: string | null; stock: number }[]): Promise<ProductVariant[]> {
    // Delete existing variants
    await db.delete(productVariants).where(eq(productVariants.productId, productId));
    
    if (variants.length === 0) {
      return [];
    }

    // Insert new variants
    const newVariants = await db.insert(productVariants).values(
      variants.map(v => ({
        productId,
        color: v.color || null,
        size: v.size || null,
        stock: v.stock,
      }))
    ).returning();

    // Update product total stock
    await this.updateProductStock(productId);

    return newVariants;
  }

  async updateProductStock(productId: string): Promise<void> {
    const variants = await this.getProductVariants(productId);
    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
    await db.update(products).set({ stock: totalStock }).where(eq(products.id, productId));
  }

  async reduceVariantStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean> {
    const variants = await this.getProductVariants(productId);
    const variant = variants.find(v => v.color === color && v.size === size);
    
    if (!variant || variant.stock < quantity) {
      return false;
    }

    const newStock = variant.stock - quantity;
    await db.update(productVariants)
      .set({ stock: newStock })
      .where(eq(productVariants.id, variant.id));
    
    await this.updateProductStock(productId);
    return true;
  }

  async restoreVariantStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean> {
    const variants = await this.getProductVariants(productId);
    const variant = variants.find(v => v.color === color && v.size === size);
    
    if (!variant) {
      // If variant doesn't exist, create it with the restored quantity
      await db.insert(productVariants).values({
        productId,
        color,
        size,
        stock: quantity,
      });
    } else {
      // Add the quantity back to existing variant
      const newStock = variant.stock + quantity;
      await db.update(productVariants)
        .set({ stock: newStock })
        .where(eq(productVariants.id, variant.id));
    }
    
    await this.updateProductStock(productId);
    return true;
  }

  // Unified stock reduction that handles both variants and products without variants
  async reduceStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean> {
    const variants = await this.getProductVariants(productId);
    
    // If product has variants and color/size is specified, reduce variant stock
    if (variants.length > 0 && (color || size)) {
      return this.reduceVariantStock(productId, color, size, quantity);
    }
    
    // If no variants or no color/size specified, reduce product stock directly
    const [product] = await db.select().from(products).where(eq(products.id, productId));
    if (!product || (product.stock || 0) < quantity) {
      return false;
    }
    
    const newStock = (product.stock || 0) - quantity;
    await db.update(products).set({ stock: newStock }).where(eq(products.id, productId));
    return true;
  }

  // Unified stock restoration that handles both variants and products without variants
  async restoreStock(productId: string, color: string | null, size: string | null, quantity: number): Promise<boolean> {
    const variants = await this.getProductVariants(productId);
    
    // If product has variants and color/size is specified, restore variant stock
    if (variants.length > 0 && (color || size)) {
      return this.restoreVariantStock(productId, color, size, quantity);
    }
    
    // If no variants or no color/size specified, restore product stock directly
    const [product] = await db.select().from(products).where(eq(products.id, productId));
    if (!product) {
      return false;
    }
    
    const newStock = (product.stock || 0) + quantity;
    await db.update(products).set({ stock: newStock }).where(eq(products.id, productId));
    return true;
  }

  // Order operations
  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return updated || undefined;
  }

  // Settings operations
  async getSettings(): Promise<Settings | undefined> {
    const [settingsData] = await db.select().from(settings).limit(1);
    return settingsData || undefined;
  }

  async updateSettings(settingsData: Partial<InsertSettings>): Promise<Settings> {
    const existing = await this.getSettings();
    
    if (existing) {
      const [updated] = await db
        .update(settings)
        .set(settingsData)
        .where(eq(settings.id, existing.id))
        .returning();
      return updated;
    } else {
      return await this.initializeSettings();
    }
  }

  async initializeSettings(): Promise<Settings> {
    const [settingsData] = await db
      .insert(settings)
      .values({
        storeName: 'السفيرة',
        storeDescription: 'متجر إكسسوارات فاخرة',
        whatsapp: '+962791234567',
        instagram: '',
        facebook: '',
        email: '',
        location: 'عمّان، الأردن',
        currency: 'د.أ',
      })
      .onConflictDoNothing()
      .returning();
    
    return settingsData || await this.getSettings() as Settings;
  }

  // Data reset operations
  async clearAllProducts(): Promise<void> {
    await db.delete(productVariants);
    await db.delete(products);
  }

  async clearAllCategories(): Promise<void> {
    await db.delete(productVariants);
    await db.delete(products);
    await db.delete(categories);
  }

  async clearAllOrders(): Promise<void> {
    await db.delete(orders);
  }

  async clearCompletedOrders(): Promise<void> {
    await db.delete(orders).where(
      sql`${orders.status} IN ('completed', 'delivered')`
    );
  }

  async clearNewOrders(): Promise<void> {
    await db.delete(orders).where(
      sql`${orders.status} IN ('new', 'pending')`
    );
  }

  async clearAllData(): Promise<void> {
    await db.delete(productVariants);
    await db.delete(orders);
    await db.delete(products);
    await db.delete(categories);
  }

  // Coupon operations
  async getAllCoupons(): Promise<Coupon[]> {
    return await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  }

  async getCoupon(id: string): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.id, id));
    return coupon || undefined;
  }

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase()));
    return coupon || undefined;
  }

  async createCoupon(coupon: InsertCoupon): Promise<Coupon> {
    const [newCoupon] = await db.insert(coupons).values({
      ...coupon,
      code: coupon.code.toUpperCase(),
    }).returning();
    return newCoupon;
  }

  async updateCoupon(id: string, coupon: Partial<InsertCoupon>): Promise<Coupon | undefined> {
    const updateData = coupon.code ? { ...coupon, code: coupon.code.toUpperCase() } : coupon;
    const [updated] = await db
      .update(coupons)
      .set(updateData)
      .where(eq(coupons.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCoupon(id: string): Promise<boolean> {
    const result = await db.delete(coupons).where(eq(coupons.id, id)).returning();
    return result.length > 0;
  }

  async incrementCouponUsage(id: string): Promise<void> {
    await db.update(coupons)
      .set({ usedCount: sql`${coupons.usedCount} + 1` })
      .where(eq(coupons.id, id));
  }
}

export const storage = new DatabaseStorage();
