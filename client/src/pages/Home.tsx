import { Link } from 'wouter';
import { ArrowLeft, Sparkles, Truck, Shield, RefreshCw } from 'lucide-react';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import heroImage from '@assets/generated_images/luxury_accessories_hero_image.png';
import { useSettings, useFeaturedProducts, useCategories, useProducts } from '@/lib/queries';

export default function Home() {
  const { data: settings } = useSettings();
  const { data: featuredProducts = [] } = useFeaturedProducts();
  const { data: categories = [] } = useCategories();
  const { data: allProducts = [] } = useProducts();

  if (!settings) {
    return <div>Loading...</div>;
  }

  const features = [
    { icon: Sparkles, title: 'جودة عالية', description: 'منتجات مختارة بعناية' },
    { icon: Truck, title: 'توصيل سريع', description: 'شحن لجميع المناطق' },
    { icon: Shield, title: 'ضمان الجودة', description: 'استبدال خلال 14 يوم' },
    { icon: RefreshCw, title: 'إرجاع سهل', description: 'سياسة إرجاع مرنة' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Luxury Accessories"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-background/95 via-background/70 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-xl mr-auto"
          >
            <h1 className="font-display text-4xl lg:text-6xl font-bold leading-tight mb-6" data-testid="hero-title">
              <span className="text-gradient-gold">{settings.storeName}</span>
              <br />
              <span className="text-foreground">للإكسسوارات الفاخرة</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed" data-testid="hero-description">
              اكتشفي تشكيلتنا المميزة من أرقى الإكسسوارات والمجوهرات. قطع فريدة تضيف لمسة أناقة لإطلالتك.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="bg-gradient-gold hover:opacity-90 text-background font-semibold px-8" data-testid="shop-now-button">
                  تسوق الآن
                  <ArrowLeft className="mr-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/products?featured=true">
                <Button size="lg" variant="outline" className="border-primary/30 hover:bg-primary/10" data-testid="featured-button">
                  المنتجات المميزة
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-12 border-y border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-center gap-4"
                data-testid={`feature-${index}`}
              >
                <div className="p-3 rounded-full bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4" data-testid="categories-title">
              تصفحي حسب التصنيف
            </h2>
            <p className="text-muted-foreground">اختاري من تشكيلتنا المتنوعة</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link href={`/products?category=${category.slug}`}>
                  <div
                    className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 border border-border hover:border-primary/30 transition-all cursor-pointer"
                    data-testid={`category-card-${category.slug}`}
                  >
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                      <h3 className="font-semibold text-foreground text-lg group-hover:text-primary transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {allProducts.filter(p => p.categoryId === category.id).length} منتج
                      </p>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-gold transform scale-x-0 group-hover:scale-x-100 transition-transform origin-right" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-2" data-testid="featured-products-title">
                منتجات مميزة
              </h2>
              <p className="text-muted-foreground">أحدث وأفضل الإكسسوارات لدينا</p>
            </div>
            <Link href="/products">
              <Button variant="outline" className="hidden sm:flex" data-testid="view-all-button">
                عرض الكل
                <ArrowLeft className="mr-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link href="/products">
              <Button variant="outline" data-testid="view-all-mobile-button">
                عرض جميع المنتجات
                <ArrowLeft className="mr-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-primary/10 via-card to-primary/5 rounded-2xl p-8 lg:p-12 border border-primary/20"
          >
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-foreground mb-4" data-testid="cta-title">
              انضمي لعائلة السفيرة
            </h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              تابعينا على وسائل التواصل الاجتماعي للحصول على أحدث العروض والتشكيلات الجديدة
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="border-primary/30" data-testid="cta-instagram">
                    تابعينا على انستغرام
                  </Button>
                </a>
              )}
              {settings.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-gradient-gold text-background" data-testid="cta-whatsapp">
                    تواصلي معنا واتساب
                  </Button>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
