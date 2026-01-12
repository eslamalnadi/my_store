import { db } from "./db";
import { categories, products, settings } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Initialize settings
  const existingSettings = await db.select().from(settings).limit(1);
  
  if (existingSettings.length === 0) {
    await db.insert(settings).values({
      storeName: 'السفيرة',
      storeDescription: 'متجر إكسسوارات فاخرة',
      whatsapp: '+962791234567',
      instagram: 'https://instagram.com/alsafira',
      facebook: 'https://facebook.com/alsafira',
      email: 'info@alsafira.com',
      location: 'عمّان، الأردن',
      currency: 'د.أ',
    });
  } else {
    // Update existing settings with social media info
    await db.update(settings)
      .set({
        instagram: 'https://instagram.com/alsafira',
        facebook: 'https://facebook.com/alsafira',
        email: 'info@alsafira.com',
      })
      .where(eq(settings.id, existingSettings[0].id));
  }

  // Insert categories
  const [necklacesCategory] = await db.insert(categories).values({
    name: 'قلادات',
    slug: 'necklaces',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
  }).onConflictDoNothing().returning();

  const [braceletsCategory] = await db.insert(categories).values({
    name: 'أساور',
    slug: 'bracelets',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
  }).onConflictDoNothing().returning();

  const [ringsCategory] = await db.insert(categories).values({
    name: 'خواتم',
    slug: 'rings',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
  }).onConflictDoNothing().returning();

  const [earringsCategory] = await db.insert(categories).values({
    name: 'أقراط',
    slug: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
  }).onConflictDoNothing().returning();

  console.log("Categories seeded");

  // Get category IDs (handle potential conflicts)
  const allCategories = await db.select().from(categories);
  const necklaces = allCategories.find(c => c.slug === 'necklaces');
  const bracelets = allCategories.find(c => c.slug === 'bracelets');
  const rings = allCategories.find(c => c.slug === 'rings');
  const earrings = allCategories.find(c => c.slug === 'earrings');

  // Insert products
  await db.insert(products).values([
    {
      name: 'طقم قلادة وأقراط ذهبية',
      description: 'طقم أنيق من القلادة والأقراط بتصميم عصري مطلي بالذهب عيار 18',
      price: 450,
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
      categoryId: necklaces?.id,
      featured: true,
    },
    {
      name: 'سوار لؤلؤ طبيعي',
      description: 'سوار فاخر من اللؤلؤ الطبيعي مع قفل ذهبي',
      price: 320,
      image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
      categoryId: bracelets?.id,
      featured: true,
    },
    {
      name: 'خاتم فضة مع زركون',
      description: 'خاتم من الفضة الإسترليني مع أحجار الزركون البراقة',
      price: 180,
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
      categoryId: rings?.id,
      featured: true,
    },
    {
      name: 'أقراط دائرية كلاسيكية',
      description: 'أقراط دائرية أنيقة مطلية بالذهب عيار 18',
      price: 220,
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
      categoryId: earrings?.id,
      featured: true,
    },
    {
      name: 'قلادة قلب رقيقة',
      description: 'قلادة بسيطة وأنيقة على شكل قلب',
      price: 150,
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
      categoryId: necklaces?.id,
      featured: false,
    },
    {
      name: 'سوار جلد مع تفاصيل ذهبية',
      description: 'سوار جلد طبيعي مع إكسسوارات ذهبية',
      price: 280,
      image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400',
      categoryId: bracelets?.id,
      featured: false,
    },
    {
      name: 'طقم خواتم متداخلة',
      description: 'ثلاثة خواتم رقيقة مصممة لتلبس معاً',
      price: 200,
      image: 'https://images.unsplash.com/photo-1603561596112-0a132b757442?w=400',
      categoryId: rings?.id,
      featured: false,
    },
    {
      name: 'أقراط لؤلؤ كلاسيكية',
      description: 'أقراط لؤلؤ طبيعي بتصميم كلاسيكي خالد',
      price: 350,
      image: 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=400',
      categoryId: earrings?.id,
      featured: false,
    },
  ]).onConflictDoNothing();

  console.log("Products seeded");
  console.log("Database seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
