import { useState } from 'react';
import { Search, Eye, Phone, MapPin, Calendar } from 'lucide-react';
import { useOrders, useProducts, useUpdateOrderStatus } from '@/lib/queries';
import type { Order } from '@shared/schema';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function AdminOrders() {
  const { data: orders = [] } = useOrders();
  const { data: products = [] } = useProducts();
  const updateOrderStatusMutation = useUpdateOrderStatus();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">قيد الانتظار</Badge>;
      case 'confirmed':
        return <Badge className="bg-yellow-500/20 text-yellow-600 border-yellow-500/30">مؤكد</Badge>;
      case 'shipped':
        return <Badge className="bg-purple-500/20 text-purple-600 border-purple-500/30">تم الشحن</Badge>;
      case 'delivered':
        return <Badge className="bg-green-500/20 text-green-600 border-green-500/30">تم التسليم</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500/20 text-red-600 border-red-500/30">ملغي</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleStatusChange = (orderId: string, status: string) => {
    updateOrderStatusMutation.mutate({ id: orderId, status }, {
      onSuccess: () => {
        toast({ title: 'تم التحديث', description: 'تم تحديث حالة الطلب' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في تحديث حالة الطلب', variant: 'destructive' });
      }
    });
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.includes(searchQuery) ||
      order.customerPhone.includes(searchQuery) ||
      order.id.toString().includes(searchQuery);

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getProductById = (id: string) => products.find((p) => p.id === id);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="orders-page-title">الطلبات</h1>
          <p className="text-muted-foreground mt-1">{orders.length} طلب</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث برقم الطلب أو اسم العميل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              data-testid="search-orders"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="status-filter">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="confirmed">مؤكد</SelectItem>
              <SelectItem value="shipped">تم الشحن</SelectItem>
              <SelectItem value="delivered">تم التسليم</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order.id} data-testid={`order-row-${order.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-foreground">#{order.id}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <p className="font-medium text-foreground">{order.customerName}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {order.customerPhone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(order.createdAt), 'dd MMM yyyy', { locale: ar })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <p className="text-sm text-muted-foreground">{JSON.parse(order.items).length} منتج</p>
                      <p className="font-bold text-primary">{order.total} د.أ</p>
                    </div>

                    <Select
                      value={order.status}
                      onValueChange={(v) => handleStatusChange(order.id, v)}
                    >
                      <SelectTrigger className="w-32" data-testid={`order-status-${order.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">قيد الانتظار</SelectItem>
                        <SelectItem value="confirmed">مؤكد</SelectItem>
                        <SelectItem value="shipped">تم الشحن</SelectItem>
                        <SelectItem value="delivered">تم التسليم</SelectItem>
                        <SelectItem value="cancelled">ملغي</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setSelectedOrder(order)}
                      data-testid={`view-order-${order.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">لا توجد طلبات مطابقة</p>
            </div>
          )}
        </div>

        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>تفاصيل الطلب #{selectedOrder?.id}</DialogTitle>
            </DialogHeader>

            {selectedOrder && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  {getStatusBadge(selectedOrder.status)}
                  <span className="text-sm text-muted-foreground">
                    {format(new Date(selectedOrder.createdAt), 'dd MMMM yyyy - HH:mm', { locale: ar })}
                  </span>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium text-foreground mb-2">معلومات العميل</h4>
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <span className="text-muted-foreground">الاسم:</span>
                      <span className="text-foreground">{selectedOrder.customerName}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{selectedOrder.customerPhone}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <span className="text-foreground">{selectedOrder.customerAddress}</span>
                    </p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium text-foreground mb-3">المنتجات</h4>
                  <div className="space-y-3">
                    {JSON.parse(selectedOrder.items).map((item: any, index: number) => {
                      const product = getProductById(item.productId);
                      return (
                        <div key={index} className="flex items-center gap-3">
                          {product && (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          )}
                          <div className="flex-1">
                            <p className="font-medium text-foreground text-sm">
                              {product?.name || `منتج #${item.productId}`}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.quantity} × {item.price} د.أ
                            </p>
                          </div>
                          <span className="font-medium text-foreground">
                            {item.quantity * item.price} د.أ
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center text-lg font-bold">
                  <span className="text-foreground">الإجمالي</span>
                  <span className="text-primary">{selectedOrder.total} د.أ</span>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
