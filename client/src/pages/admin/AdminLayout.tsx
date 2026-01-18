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
  LogOut,
  Lock
} from 'lucide-react';
import { useState, ReactNode, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/manage', label: 'لوحة التحكم', icon: LayoutDashboard },
  { href: '/manage/products', label: 'المنتجات', icon: Package },
  { href: '/manage/categories', label: 'التصنيفات', icon: FolderTree },
  { href: '/manage/orders', label: 'الطلبات', icon: ShoppingCart },
  { href: '/manage/social', label: 'السوشال ميديا', icon: Share2 },
  { href: '/manage/settings', label: 'الإعدادات', icon: Settings },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const res = await fetch('/api/admin/check');
      const data = await res.json();
      setIsAdmin(data.isAdmin);
    } catch (error) {
      setIsAdmin(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      
      if (res.ok) {
        setIsAdmin(true);
        setPassword('');
        toast({ title: 'تم تسجيل الدخول بنجاح' });
      } else {
        toast({ title: 'الرقم السري غير صحيح', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'حدث خطأ', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      setIsAdmin(false);
      toast({ title: 'تم تسجيل الخروج' });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-display">لوحة تحكم السفيرة</CardTitle>
            <p className="text-muted-foreground mt-2">أدخل الرقم السري للدخول</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="الرقم السري"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-center text-lg"
                data-testid="admin-password-input"
                autoFocus
              />
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading || !password}
                data-testid="admin-login-button"
              >
                {isLoading ? 'جاري الدخول...' : 'دخول'}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowRight className="ml-2 h-4 w-4" />
                  العودة للمتجر
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link href="/manage">
          <span className="font-display text-2xl font-bold text-gradient-gold" data-testid="admin-logo">
            لوحة التحكم
          </span>
        </Link>
        <p className="text-sm text-muted-foreground mt-1">إدارة المتجر</p>
      </div>

      <Separator />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || 
            (item.href !== '/manage' && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <button
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
                data-testid={`admin-nav-${item.href.replace('/manage/', '') || 'dashboard'}`}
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
        <Button 
          variant="ghost" 
          className="w-full justify-start text-destructive hover:text-destructive" 
          data-testid="logout-button"
          onClick={handleLogout}
        >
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
              لوحة التحكم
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
