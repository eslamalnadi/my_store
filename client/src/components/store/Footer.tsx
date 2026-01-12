import { Link } from 'wouter';
import { Instagram, Facebook, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import { useStore } from '@/lib/store-context';

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
    </svg>
  );
}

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
            <h3 className="font-semibold text-foreground mt-6 mb-3">من نحن</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              متجر السفيرة للإكسسوارات الفاخرة - نقدم لك أرقى المجوهرات والإكسسوارات بتصاميم عصرية وجودة عالية. نحرص على اختيار كل قطعة بعناية لتناسب ذوقك الرفيع وتضيف لمسة أناقة لإطلالتك.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">تابعنا على السوشال ميديا</h3>
            <div className="space-y-4">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
                  data-testid="social-instagram"
                >
                  <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                    <Instagram className="h-5 w-5" />
                  </div>
                  <span className="text-sm">انستغرام</span>
                </a>
              )}
              {settings.facebook && (
                <a
                  href={settings.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
                  data-testid="social-facebook"
                >
                  <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                    <Facebook className="h-5 w-5" />
                  </div>
                  <span className="text-sm">فيسبوك</span>
                </a>
              )}
              {settings.tiktok && (
                <a
                  href={settings.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
                  data-testid="social-tiktok"
                >
                  <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                    <TikTokIcon className="h-5 w-5" />
                  </div>
                  <span className="text-sm">تيك توك</span>
                </a>
              )}
              {settings.whatsapp && (
                <a
                  href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors group"
                  data-testid="social-whatsapp"
                >
                  <div className="p-2 rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <span className="text-sm">واتساب</span>
                </a>
              )}
            </div>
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
            <h3 className="font-semibold text-foreground mb-4">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground" data-testid="contact-phone">{settings.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground" data-testid="contact-email">{settings.email}</span>
              </li>
              <li className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground" data-testid="contact-address">{settings.address}</span>
              </li>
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
