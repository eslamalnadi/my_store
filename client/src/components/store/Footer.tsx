import { Link } from 'wouter';
import { Instagram, Facebook, MessageCircle } from 'lucide-react';
import { useStore } from '@/lib/store-context';

export function Footer() {
  const { settings, categories } = useStore();

  return (
    <footer id="contact" className="bg-card border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="lg:col-span-1">
            <span className="font-display text-3xl font-bold text-gradient-gold" data-testid="footer-logo">
              {settings.storeName}
            </span>
            <p className="mt-4 text-muted-foreground text-sm leading-relaxed">
              متجر السفيرة للإكسسوارات الفاخرة - نقدم لكِ أرقى المجوهرات والإكسسوارات بتصاميم عصرية وجودة عالية.
            </p>
            <div className="flex items-center gap-4 mt-6">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-testid="social-instagram"
                >
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-testid="social-facebook"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-testid="social-whatsapp"
                >
                  <MessageCircle className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">التصنيفات</h3>
            <ul className="space-y-3">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                    data-testid={`footer-category-${category.slug}`}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">روابط سريعة</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  جميع المنتجات
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-muted-foreground hover:text-primary transition-colors text-sm">
                  سلة التسوق
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">تواصل معنا</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li data-testid="contact-phone">{settings.phone}</li>
              <li data-testid="contact-email">{settings.email}</li>
              <li data-testid="contact-address">{settings.address}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 text-center">
          <p className="text-muted-foreground text-sm" data-testid="copyright">
            © {new Date().getFullYear()} {settings.storeName}. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
