import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  ShoppingCart, 
  Settings, 
  Share2,
  Menu,
  ArrowRight,
  LogOut
} from 'lucide-react';
import { useState, ReactNode } from 'react';
import { useStore } from '@/lib/store-context';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard },
  { href: '/admin/products', label: 'المنتجات', icon: Package },
  { href: '/admin/categories', label: 'التصنيفات', icon: FolderTree },
  { href: '/admin/orders', label: 'الطلبات', icon: ShoppingCart },
  { href: '/admin/social', label: 'السوشال ميديا', icon: Share2 },
  { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { settings } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link href="/admin">
          <span className="font-display text-2xl font-bold text-gradient-gold" data-testid="admin-logo">
            {settings.storeName}
          </span>
        </Link>
        <p className="text-sm text-muted-foreground mt-1">لوحة التحكم</p>
      </div>

      <Separator />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || 
            (item.href !== '/admin' && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <button
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
                data-testid={`admin-nav-${item.href.replace('/admin/', '') || 'dashboard'}`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            </Link>
          );
        })}
      </nav>

      <Separator />

      <div className="p-4 space-y-2">
        <Link href="/">
          <Button variant="ghost" className="w-full justify-start" data-testid="view-store-button">
            <ArrowRight className="ml-2 h-4 w-4" />
            عرض المتجر
          </Button>
        </Link>
        <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive" data-testid="logout-button">
          <LogOut className="ml-2 h-4 w-4" />
          تسجيل الخروج
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden lg:flex w-64 border-l border-border bg-card flex-col fixed right-0 top-0 bottom-0">
        <SidebarContent />
      </aside>

      <div className="flex-1 lg:mr-64">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border lg:hidden">
          <div className="flex items-center justify-between px-4 h-16">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="admin-menu-button">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <span className="font-display text-xl font-bold text-gradient-gold">
              {settings.storeName}
            </span>
            <div className="w-10" />
          </div>
        </header>

        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
