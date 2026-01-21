import { Link, useLocation } from 'wouter';
import { ShoppingBag, Menu, X, Search, Share2, Globe } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/lib/store-context';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useSettings } from '@/lib/queries';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/lib/language-context';

export function Navbar() {
  const [location] = useLocation();
  const { cart } = useStore();
  const { data: settings } = useSettings();
  const { toast } = useToast();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/products', label: t('products') },
    { href: '/cart', label: t('cart') },
  ];

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const scrollToContact = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const handleShareWebsite = async () => {
    const websiteUrl = window.location.origin;
    const storeName = settings?.storeName || 'السفيرة';
    const shareData = {
      title: storeName,
      text: `${storeName} - ${language === 'ar' ? 'متجر اكسسوارات فاخرة' : 'Luxury Accessories Store'}`,
      url: websiteUrl,
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(websiteUrl);
        toast({
          title: t('linkCopied'),
          description: t('websiteLinkCopied'),
        });
      } catch (err) {
        toast({
          title: t('error'),
          description: t('couldNotCopyLink'),
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-display text-2xl lg:text-3xl font-bold text-gradient-gold" data-testid="logo-text">
              {settings?.storeName || 'السفيرة'}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href ? 'text-primary' : 'text-muted-foreground'
                }`}
                data-testid={`nav-link-${link.label}`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={scrollToContact}
              className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
              data-testid="nav-link-contact"
            >
              {t('contactUs')}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="hidden lg:flex" onClick={toggleLanguage} data-testid="language-switcher">
              <span className="text-sm font-medium">{language === 'ar' ? 'EN' : 'عربي'}</span>
            </Button>
            <Button variant="ghost" size="icon" className="hidden lg:flex" onClick={handleShareWebsite} data-testid="share-website-button">
              <Share2 className="h-5 w-5" />
            </Button>

            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative" data-testid="cart-button">
                <ShoppingBag className="h-5 w-5" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium" data-testid="cart-count">
                    {cartItemsCount}
                  </span>
                )}
              </Button>
            </Link>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" data-testid="mobile-menu-button">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col gap-6 mt-8">
                  <span className="font-display text-2xl font-bold text-gradient-gold">
                    {settings?.storeName || 'السفيرة'}
                  </span>
                  <div className="flex flex-col gap-4">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`text-lg font-medium transition-colors hover:text-primary ${
                          location === link.href ? 'text-primary' : 'text-foreground'
                        }`}
                        data-testid={`mobile-nav-link-${link.label}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <button
                      onClick={scrollToContact}
                      className="text-lg font-medium transition-colors hover:text-primary text-foreground text-right"
                      data-testid="mobile-nav-link-contact"
                    >
                      {t('contactUs')}
                    </button>
                    <button
                      onClick={() => { handleShareWebsite(); setMobileMenuOpen(false); }}
                      className="text-lg font-medium transition-colors hover:text-primary text-foreground text-right flex items-center gap-2"
                      data-testid="mobile-share-button"
                    >
                      <Share2 className="h-5 w-5" />
                      {t('shareWebsite')}
                    </button>
                    <button
                      onClick={() => { toggleLanguage(); setMobileMenuOpen(false); }}
                      className="text-lg font-medium transition-colors hover:text-primary text-foreground text-right flex items-center gap-2"
                      data-testid="mobile-language-switcher"
                    >
                      <Globe className="h-5 w-5" />
                      {language === 'ar' ? 'English' : 'العربية'}
                    </button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
