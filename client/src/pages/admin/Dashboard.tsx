import { Package, ShoppingCart, DollarSign, TrendingUp, Star, Trash2, AlertTriangle } from 'lucide-react';
import { useProducts, useOrders, useCategories } from '@/lib/queries';
import { AdminLayout } from './AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function Dashboard() {
  const { data: products = [] } = useProducts();
  const { data: orders = [] } = useOrders();
  const { data: categories = [] } = useCategories();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleClearData = async (type: 'products' | 'categories' | 'orders' | 'all') => {
    try {
      const response = await fetch(`/api/admin/clear/${type}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
        queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
        const labels: Record<string, string> = {
          products: 'المنتجات',
          categories: 'التصنيفات',
          orders: 'الطلبات',
          all: 'جميع البيانات',
        };
        toast({ title: 'تم التصفير', description: `تم حذف ${labels[type]} بنجاح` });
      } else {
        toast({ title: 'خطأ', description: 'فشل في تصفير البيانات', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشل في تصفير البيانات', variant: 'destructive' });
    }
  };

  const totalRevenue = orders
    .filter(o => o.status === 'completed' || o.status === 'delivered')
    .reduce((acc, o) => acc + o.total, 0);

  const newOrders = orders.filter(o => o.status === 'new' || o.status === 'pending').length;
  const totalProducts = products.length;
  const featuredProducts = products.filter(p => p.featured).length;

  const stats = [
    {
      title: 'إجمالي المبيعات',
      value: `${totalRevenue} د.أ`,
      icon: DollarSign,
      change: `${orders.length} طلب`,
      positive: true,
      clearType: 'orders' as const,
      clearLabel: 'حذف جميع الطلبات',
    },
    {
      title: 'الطلبات الجديدة',
      value: newOrders.toString(),
      icon: ShoppingCart,
      change: 'بانتظار المعالجة',
      positive: true,
      clearType: 'orders' as const,
      clearLabel: 'حذف جميع الطلبات',
    },
    {
      title: 'المنتجات',
      value: totalProducts.toString(),
      icon: Package,
      change: `${featuredProducts} مميز`,
      positive: true,
      clearType: 'products' as const,
      clearLabel: 'حذف جميع المنتجات',
    },
    {
      title: 'التصنيفات',
      value: categories.length.toString(),
      icon: TrendingUp,
      change: 'نشط',
      positive: true,
      clearType: 'categories' as const,
      clearLabel: 'حذف جميع التصنيفات',
    },
  ];

  const recentOrders = orders.slice(0, 5);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">جديد</Badge>;
      case 'processing':
        return <Badge className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">قيد التنفيذ</Badge>;
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-600 border-green-500/30">مكتمل</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500/20 text-red-600 border-red-500/30">ملغي</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="dashboard-title">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-1">مرحباً بك في لوحة تحكم السفيرة</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card data-testid={`stat-${index}`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="flex items-center justify-between mt-2">
                    <p className={`text-xs ${stat.positive ? 'text-green-600' : 'text-yellow-600'}`}>
                      {stat.change}
                    </p>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 px-2 text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-destructive" />
                            تأكيد الحذف
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {stat.clearLabel}؟ لا يمكن التراجع عن هذا الإجراء.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>إلغاء</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleClearData(stat.clearType)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            نعم، احذف
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                آخر الطلبات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`recent-order-${order.id}`}
                  >
                    <div>
                      <p className="font-medium text-foreground">#{order.id}</p>
                      <p className="text-sm text-muted-foreground">{order.customerName}</p>
                    </div>
                    <div className="text-left">
                      {getStatusBadge(order.status)}
                      <p className="text-sm font-medium text-foreground mt-1">{order.total} د.أ</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                المنتجات المميزة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.filter(p => p.featured).slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`featured-product-${product.id}`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.price} د.أ</p>
                    </div>
                    <Badge className="bg-primary/20 text-primary border-primary/30">
                      مميز
                    </Badge>
                  </div>
                ))}
                {products.filter(p => p.featured).length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    لا توجد منتجات مميزة
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
