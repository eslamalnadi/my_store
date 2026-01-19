import { useState, useEffect } from 'react';
import { Save, Store, Globe, Phone, Mail, MapPin, Truck, Info, Trash2, AlertTriangle, Tag, Plus, Pencil, X } from 'lucide-react';
import { useSettings, useUpdateSettings, useCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon } from '@/lib/queries';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { Coupon } from '@shared/schema';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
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

export default function AdminSettings() {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Coupon management
  const { data: coupons = [] } = useCoupons();
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const [couponDialogOpen, setCouponDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 0,
    minOrderAmount: 0,
    maxUses: 0,
    isActive: true,
  });
  
  const resetCouponForm = () => {
    setCouponForm({
      code: '',
      discountType: 'percentage',
      discountValue: 0,
      minOrderAmount: 0,
      maxUses: 0,
      isActive: true,
    });
    setEditingCoupon(null);
  };
  
  const handleSaveCoupon = () => {
    if (!couponForm.code.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال كود الخصم', variant: 'destructive' });
      return;
    }
    if (couponForm.discountValue <= 0) {
      toast({ title: 'خطأ', description: 'يرجى إدخال قيمة الخصم', variant: 'destructive' });
      return;
    }
    
    if (editingCoupon) {
      updateCoupon.mutate({ id: editingCoupon.id, data: couponForm }, {
        onSuccess: () => {
          toast({ title: 'تم التحديث', description: 'تم تحديث كود الخصم بنجاح' });
          setCouponDialogOpen(false);
          resetCouponForm();
        },
        onError: () => {
          toast({ title: 'خطأ', description: 'فشل في تحديث كود الخصم', variant: 'destructive' });
        }
      });
    } else {
      createCoupon.mutate(couponForm, {
        onSuccess: () => {
          toast({ title: 'تم الإنشاء', description: 'تم إنشاء كود الخصم بنجاح' });
          setCouponDialogOpen(false);
          resetCouponForm();
        },
        onError: () => {
          toast({ title: 'خطأ', description: 'فشل في إنشاء كود الخصم', variant: 'destructive' });
        }
      });
    }
  };
  
  const handleEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      discountType: coupon.discountType as 'percentage' | 'fixed',
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount || 0,
      maxUses: coupon.maxUses || 0,
      isActive: coupon.isActive ?? true,
    });
    setCouponDialogOpen(true);
  };
  
  const handleDeleteCoupon = (id: string) => {
    deleteCoupon.mutate(id, {
      onSuccess: () => {
        toast({ title: 'تم الحذف', description: 'تم حذف كود الخصم' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في حذف كود الخصم', variant: 'destructive' });
      }
    });
  };

  const handleClearData = async (type: 'products' | 'categories' | 'orders' | 'completed-orders' | 'new-orders' | 'all') => {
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
          'completed-orders': 'إجمالي المبيعات',
          'new-orders': 'الطلبات الجديدة',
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

  const [formData, setFormData] = useState({
    storeName: '',
    storeDescription: '',
    whatsapp: '',
    email: '',
    location: '',
    currency: '',
    aboutUs: '',
    deliveryPrice: 0,
    deliveryPriceOutside: 0,
    freeDeliveryThreshold: 0,
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        storeName: settings.storeName || '',
        storeDescription: settings.storeDescription || '',
        whatsapp: settings.whatsapp || '',
        email: settings.email || '',
        location: settings.location || '',
        currency: settings.currency || '',
        aboutUs: settings.aboutUs || '',
        deliveryPrice: settings.deliveryPrice || 0,
        deliveryPriceOutside: settings.deliveryPriceOutside || 0,
        freeDeliveryThreshold: settings.freeDeliveryThreshold || 0,
      });
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({
      storeName: formData.storeName,
      storeDescription: formData.storeDescription,
      whatsapp: formData.whatsapp,
      email: formData.email,
      location: formData.location,
      currency: formData.currency,
      aboutUs: formData.aboutUs,
      deliveryPrice: formData.deliveryPrice,
      deliveryPriceOutside: formData.deliveryPriceOutside,
      freeDeliveryThreshold: formData.freeDeliveryThreshold,
    }, {
      onSuccess: () => {
        toast({ title: 'تم الحفظ', description: 'تم تحديث إعدادات المتجر' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في تحديث الإعدادات', variant: 'destructive' });
      }
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="settings-page-title">
            الإعدادات العامة
          </h1>
          <p className="text-muted-foreground mt-1">
            قم بتخصيص إعدادات متجرك
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Store className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>معلومات المتجر</CardTitle>
                  <CardDescription>اسم المتجر والمعلومات الأساسية</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="storeName">اسم المتجر</Label>
                <Input
                  id="storeName"
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  data-testid="store-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeDescription">وصف المتجر</Label>
                <Input
                  id="storeDescription"
                  value={formData.storeDescription}
                  onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                  data-testid="store-description-input"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>معلومات التواصل</CardTitle>
                  <CardDescription>بيانات الاتصال بالمتجر</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">واتساب</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="whatsapp"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="pr-10"
                      dir="ltr"
                      data-testid="whatsapp-input"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="pr-10"
                      dir="ltr"
                      data-testid="email-input"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">الموقع</Label>
                  <div className="relative">
                    <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="pr-10"
                      data-testid="location-input"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">العملة</Label>
                  <Input
                    id="currency"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    data-testid="currency-input"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Info className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>من نحن</CardTitle>
                  <CardDescription>نبذة عن المتجر تظهر للعملاء</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="aboutUs">نص "من نحن"</Label>
                <Textarea
                  id="aboutUs"
                  value={formData.aboutUs}
                  onChange={(e) => setFormData({ ...formData, aboutUs: e.target.value })}
                  rows={4}
                  placeholder="اكتبي نبذة عن متجرك..."
                  data-testid="about-us-input"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>التوصيل</CardTitle>
                  <CardDescription>إعدادات سعر التوصيل</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="deliveryPrice">داخل عمّان (د.أ)</Label>
                  <Input
                    id="deliveryPrice"
                    type="number"
                    min="0"
                    value={formData.deliveryPrice}
                    onChange={(e) => setFormData({ ...formData, deliveryPrice: Number(e.target.value) })}
                    data-testid="delivery-price-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryPriceOutside">خارج عمّان (د.أ)</Label>
                  <Input
                    id="deliveryPriceOutside"
                    type="number"
                    min="0"
                    value={formData.deliveryPriceOutside}
                    onChange={(e) => setFormData({ ...formData, deliveryPriceOutside: Number(e.target.value) })}
                    data-testid="delivery-price-outside-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="freeDeliveryThreshold">التوصيل مجاني عند الشراء بأكثر من (د.أ)</Label>
                <Input
                  id="freeDeliveryThreshold"
                  type="number"
                  min="0"
                  value={formData.freeDeliveryThreshold}
                  onChange={(e) => setFormData({ ...formData, freeDeliveryThreshold: Number(e.target.value) })}
                  placeholder="0 = بدون توصيل مجاني"
                  data-testid="free-delivery-threshold-input"
                />
                <p className="text-sm text-muted-foreground">
                  اتركيه 0 إذا لم تريدي توصيل مجاني
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Tag className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>أكواد الخصم</CardTitle>
                    <CardDescription>إدارة أكواد الخصم والكوبونات</CardDescription>
                  </div>
                </div>
                <Button onClick={() => { resetCouponForm(); setCouponDialogOpen(true); }} data-testid="add-coupon-button">
                  <Plus className="ml-2 h-4 w-4" />
                  إضافة كود
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {coupons.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">لا توجد أكواد خصم</p>
              ) : (
                <div className="space-y-3">
                  {coupons.map((coupon) => (
                    <div key={coupon.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`coupon-item-${coupon.id}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-lg">{coupon.code}</span>
                          <span className={`text-xs px-2 py-1 rounded ${coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {coupon.isActive ? 'مفعّل' : 'غير مفعّل'}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `${coupon.discountValue} د.أ`}
                          {coupon.minOrderAmount ? ` | الحد الأدنى: ${coupon.minOrderAmount} د.أ` : ''}
                          {coupon.maxUses ? ` | الاستخدام: ${coupon.usedCount || 0}/${coupon.maxUses}` : ''}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditCoupon(coupon)} data-testid={`edit-coupon-${coupon.id}`}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDeleteCoupon(coupon.id)} data-testid={`delete-coupon-${coupon.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Dialog open={couponDialogOpen} onOpenChange={(open) => { if (!open) resetCouponForm(); setCouponDialogOpen(open); }}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingCoupon ? 'تعديل كود الخصم' : 'إضافة كود خصم جديد'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="couponCode">كود الخصم</Label>
                  <Input
                    id="couponCode"
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    placeholder="مثال: SAVE10"
                    className="font-mono"
                    data-testid="coupon-code-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>نوع الخصم</Label>
                    <Select value={couponForm.discountType} onValueChange={(v) => setCouponForm({ ...couponForm, discountType: v as 'percentage' | 'fixed' })}>
                      <SelectTrigger data-testid="discount-type-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
                        <SelectItem value="fixed">مبلغ ثابت (د.أ)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discountValue">قيمة الخصم</Label>
                    <Input
                      id="discountValue"
                      type="number"
                      min="0"
                      value={couponForm.discountValue}
                      onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                      data-testid="discount-value-input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="minOrderAmount">الحد الأدنى للطلب (د.أ)</Label>
                    <Input
                      id="minOrderAmount"
                      type="number"
                      min="0"
                      value={couponForm.minOrderAmount}
                      onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })}
                      placeholder="0 = بدون حد أدنى"
                      data-testid="min-order-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxUses">الحد الأقصى للاستخدام</Label>
                    <Input
                      id="maxUses"
                      type="number"
                      min="0"
                      value={couponForm.maxUses}
                      onChange={(e) => setCouponForm({ ...couponForm, maxUses: Number(e.target.value) })}
                      placeholder="0 = غير محدود"
                      data-testid="max-uses-input"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive">تفعيل الكود</Label>
                  <Switch
                    id="isActive"
                    checked={couponForm.isActive}
                    onCheckedChange={(checked) => setCouponForm({ ...couponForm, isActive: checked })}
                    data-testid="coupon-active-switch"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setCouponDialogOpen(false); resetCouponForm(); }}>إلغاء</Button>
                <Button onClick={handleSaveCoupon} data-testid="save-coupon-button">
                  {editingCoupon ? 'تحديث' : 'إضافة'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Card className="border-destructive/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-destructive/10">
                  <Trash2 className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <CardTitle className="text-destructive">تصفير البيانات</CardTitle>
                  <CardDescription>حذف البيانات المحفوظة (تحذير: لا يمكن التراجع)</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="clear-products-button">
                      <Trash2 className="ml-2 h-4 w-4" />
                      حذف المنتجات
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف المنتجات
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع المنتجات نهائياً. هل أنتِ متأكدة؟
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('products')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="clear-categories-button">
                      <Trash2 className="ml-2 h-4 w-4" />
                      حذف التصنيفات
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف التصنيفات
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع التصنيفات والمنتجات المرتبطة بها. هل أنتِ متأكدة؟
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('categories')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="clear-orders-button">
                      <Trash2 className="ml-2 h-4 w-4" />
                      حذف الطلبات
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف الطلبات
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع الطلبات نهائياً. هل أنتِ متأكدة؟
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('orders')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="clear-completed-orders-button">
                      <Trash2 className="ml-2 h-4 w-4" />
                      حذف إجمالي المبيعات
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف إجمالي المبيعات
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع الطلبات المكتملة والمسلمة. هل أنتِ متأكدة؟
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('completed-orders')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground" data-testid="clear-new-orders-button">
                      <Trash2 className="ml-2 h-4 w-4" />
                      حذف الطلبات الجديدة
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف الطلبات الجديدة
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع الطلبات الجديدة والمعلقة. هل أنتِ متأكدة؟
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('new-orders')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" data-testid="clear-all-button">
                      <AlertTriangle className="ml-2 h-4 w-4" />
                      حذف الكل
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        تأكيد حذف جميع البيانات
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف جميع المنتجات والتصنيفات والطلبات نهائياً. هذا الإجراء لا يمكن التراجع عنه!
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleClearData('all')} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        نعم، احذف الكل
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        <div className="flex justify-end">
          <Button onClick={handleSave} className="bg-gradient-gold text-background" data-testid="save-settings-button">
            <Save className="ml-2 h-4 w-4" />
            حفظ الإعدادات
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
