import { Package, ShoppingCart, DollarSign, TrendingUp, Users, Eye } from 'lucide-react';
import { useProducts, useOrders, useCategories } from '@/lib/queries';
import { AdminLayout } from './AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { data: products = [] } = useProducts();
  const { data: orders = [] } = useOrders();
  const { data: categories = [] } = useCategories();

  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((acc, o) => acc + o.total, 0);

  const newOrders = orders.filter(o => o.status === 'new').length;
  const totalProducts = products.length;
  const lowStockProducts = products.filter(p => (p as any).stock <= 5).length;

  const stats = [
    {
      title: 'إجمالي المبيعات',
      value: `${totalRevenue} د.أ`,
      icon: DollarSign,
      change: '+12%',
      positive: true,
    },
    {
      title: 'الطلبات الجديدة',
      value: newOrders.toString(),
      icon: ShoppingCart,
      change: '+5',
      positive: true,
    },
    {
      title: 'المنتجات',
      value: totalProducts.toString(),
      icon: Package,
      change: `${lowStockProducts} منخفض`,
      positive: false,
    },
    {
      title: 'التصنيفات',
      value: categories.length.toString(),
      icon: TrendingUp,
      change: 'نشط',
      positive: true,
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
                  <p className={`text-xs mt-1 ${stat.positive ? 'text-green-600' : 'text-yellow-600'}`}>
                    {stat.change}
                  </p>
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
                <Package className="h-5 w-5" />
                منتجات منخفضة المخزون
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {products.filter(p => (p as any).stock <= 5).slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                    data-testid={`low-stock-${product.id}`}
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
                    <Badge variant={(product as any).stock === 0 ? 'destructive' : 'secondary'}>
                      {(product as any).stock === 0 ? 'نفد' : `${(product as any).stock} متبقي`}
                    </Badge>
                  </div>
                ))}
                {products.filter(p => (p as any).stock <= 5).length === 0 && (
                  <p className="text-muted-foreground text-center py-4">
                    جميع المنتجات متوفرة بكميات جيدة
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
