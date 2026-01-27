import { useState, useRef, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, MoreVertical, Upload, Loader2, X, Package } from 'lucide-react';
import { useProducts, useCategories, useCreateProduct, useUpdateProduct, useDeleteProduct, useProductVariants, useSetProductVariants } from '@/lib/queries';
import type { Product } from '@shared/schema';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface ProductVariantForm {
  color: string | null;
  size: string | null;
  stock: number;
}

export default function AdminProducts() {
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const createProduct = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const setProductVariantsMutation = useSetProductVariants();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    price: '',
    categoryId: '',
    image: '',
    video: '',
    featured: false,
    simpleStock: '',
  });
  const [productVariants, setProductVariants] = useState<ProductVariantForm[]>([]);
  const [newVariantColor, setNewVariantColor] = useState('');
  const [newVariantSize, setNewVariantSize] = useState('');
  const [newVariantStock, setNewVariantStock] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, image: data.url }));
        toast({ title: 'تم الرفع', description: 'تم رفع الصورة بنجاح' });
      } else {
        toast({ title: 'خطأ', description: 'فشل في رفع الصورة', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشل في رفع الصورة', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    const formDataUpload = new FormData();
    formDataUpload.append('video', file);

    try {
      const response = await fetch('/api/upload-video', {
        method: 'POST',
        body: formDataUpload,
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, video: data.url }));
        toast({ title: 'تم الرفع', description: 'تم رفع الفيديو بنجاح' });
      } else {
        const errorData = await response.json();
        toast({ title: 'خطأ', description: errorData.error || 'فشل في رفع الفيديو', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشل في رفع الفيديو', variant: 'destructive' });
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      nameEn: '',
      description: '',
      descriptionEn: '',
      price: '',
      categoryId: '',
      image: '',
      video: '',
      featured: false,
      simpleStock: '',
    });
    setProductVariants([]);
    setNewVariantColor('');
    setNewVariantSize('');
    setNewVariantStock('');
  };

  const addVariant = () => {
    const color = newVariantColor.trim() || null;
    const size = newVariantSize.trim() || null;
    if (!color && !size) return;
    
    const variantKey = `${color || ''}-${size || ''}`;
    const exists = productVariants.some(v => `${v.color || ''}-${v.size || ''}` === variantKey);
    if (!exists) {
      setProductVariants(prev => [...prev, { color, size, stock: Number(newVariantStock) || 0 }]);
      setNewVariantColor('');
      setNewVariantSize('');
      setNewVariantStock('');
    }
  };

  const removeVariant = (index: number) => {
    setProductVariants(prev => prev.filter((_, i) => i !== index));
  };

  const updateVariantStock = (index: number, stock: number) => {
    setProductVariants(prev => prev.map((v, i) => i === index ? { ...v, stock } : v));
  };

  const handleAddProduct = () => {
    if (!formData.name || !formData.price || !formData.categoryId) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول المطلوبة', variant: 'destructive' });
      return;
    }

    // Use simple stock if no variants, otherwise sum variant stocks
    const totalStock = productVariants.length > 0 
      ? productVariants.reduce((sum, v) => sum + v.stock, 0)
      : Number(formData.simpleStock) || 0;
    const colors = productVariants.filter(v => v.color).map(v => v.color!);

    createProduct.mutate({
      name: formData.name,
      nameEn: formData.nameEn || null,
      description: formData.description,
      descriptionEn: formData.descriptionEn || null,
      price: Number(formData.price),
      categoryId: formData.categoryId,
      image: formData.image || '',
      video: formData.video || null,
      featured: formData.featured,
      colors: colors.length > 0 ? colors : null,
      stock: totalStock,
    }, {
      onSuccess: (newProduct) => {
        if (productVariants.length > 0) {
          setProductVariantsMutation.mutate({ productId: newProduct.id, variants: productVariants });
        }
        toast({ title: 'تم بنجاح', description: 'تمت إضافة المنتج' });
        resetForm();
        setIsAddDialogOpen(false);
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في إضافة المنتج', variant: 'destructive' });
      }
    });
  };

  const handleEditProduct = () => {
    if (!editingProduct) return;

    // Use simple stock if no variants, otherwise sum variant stocks
    const totalStock = productVariants.length > 0 
      ? productVariants.reduce((sum, v) => sum + v.stock, 0)
      : Number(formData.simpleStock) || 0;
    const colors = productVariants.filter(v => v.color).map(v => v.color!);

    updateProductMutation.mutate({
      id: editingProduct.id,
      data: {
        name: formData.name,
        nameEn: formData.nameEn || null,
        description: formData.description,
        descriptionEn: formData.descriptionEn || null,
        price: Number(formData.price),
        categoryId: formData.categoryId,
        image: formData.image,
        video: formData.video || null,
        featured: formData.featured,
        colors: colors.length > 0 ? colors : null,
        stock: totalStock,
      }
    }, {
      onSuccess: () => {
        if (productVariants.length > 0) {
          setProductVariantsMutation.mutate({ productId: editingProduct.id, variants: productVariants });
        }
        toast({ title: 'تم بنجاح', description: 'تم تحديث المنتج' });
        setEditingProduct(null);
        resetForm();
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في تحديث المنتج', variant: 'destructive' });
      }
    });
  };

  const handleDeleteProduct = (id: string) => {
    deleteProductMutation.mutate(id, {
      onSuccess: () => {
        toast({ title: 'تم الحذف', description: 'تم حذف المنتج' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في حذف المنتج', variant: 'destructive' });
      }
    });
  };

  const openEditDialog = async (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      nameEn: product.nameEn || '',
      description: product.description,
      descriptionEn: product.descriptionEn || '',
      price: product.price.toString(),
      categoryId: product.categoryId || '',
      image: product.image,
      video: product.video || '',
      featured: product.featured || false,
      simpleStock: (product.stock || 0).toString(),
    });
    // Load variants from API
    try {
      const res = await fetch(`/api/products/${product.id}/variants`);
      if (res.ok) {
        const variants = await res.json();
        if (variants.length > 0) {
          setProductVariants(variants.map((v: any) => ({ color: v.color || null, size: v.size || null, stock: v.stock })));
        } else {
          setProductVariants([]);
        }
      } else {
        // Fallback: use colors array from product if no variants exist
        if (product.colors && product.colors.length > 0) {
          setProductVariants(product.colors.map(c => ({ color: c, size: null, stock: 0 })));
        } else {
          setProductVariants([]);
        }
      }
    } catch {
      setProductVariants([]);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || p.categoryId === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const productFormContent = (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">اسم المنتج (عربي) *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            data-testid="product-name-input"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="nameEn">اسم المنتج (إنجليزي)</Label>
          <Input
            id="nameEn"
            value={formData.nameEn}
            onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            dir="ltr"
            placeholder="Product Name in English"
            data-testid="product-name-en-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="description">الوصف (عربي)</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            data-testid="product-description-input"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="descriptionEn">الوصف (إنجليزي)</Label>
          <Textarea
            id="descriptionEn"
            value={formData.descriptionEn}
            onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
            dir="ltr"
            placeholder="Product description in English"
            data-testid="product-description-en-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">السعر *</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            data-testid="product-price-input"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">الصورة</Label>
          <div className="flex gap-2">
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="رابط الصورة أو ارفع صورة"
              dir="ltr"
              className="flex-1"
              data-testid="product-image-input"
            />
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              data-testid="upload-image-button"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
            </Button>
          </div>
          {formData.image && (
            <img
              src={formData.image}
              alt="معاينة"
              className="mt-2 w-20 h-20 object-cover rounded-lg border"
            />
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="video">الفيديو (اختياري)</Label>
          <div className="flex gap-2">
            <Input
              id="video"
              value={formData.video}
              onChange={(e) => setFormData({ ...formData, video: e.target.value })}
              placeholder="رابط الفيديو أو ارفع فيديو"
              dir="ltr"
              className="flex-1"
              data-testid="product-video-input"
            />
            <input
              type="file"
              ref={videoInputRef}
              onChange={handleVideoUpload}
              accept="video/*"
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => videoInputRef.current?.click()}
              disabled={isUploadingVideo}
              data-testid="upload-video-button"
            >
              {isUploadingVideo ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
            </Button>
          </div>
          {formData.video && (
            <video
              src={formData.video}
              className="mt-2 w-32 h-20 object-cover rounded-lg border"
              controls
            />
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">التصنيف *</Label>
        <Select value={formData.categoryId} onValueChange={(v) => setFormData({ ...formData, categoryId: v })}>
          <SelectTrigger data-testid="product-category-select">
            <SelectValue placeholder="اختر التصنيف" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="simpleStock">الكمية المتوفرة *</Label>
        {productVariants.length === 0 ? (
          <Input
            id="simpleStock"
            type="number"
            value={formData.simpleStock}
            onChange={(e) => setFormData({ ...formData, simpleStock: e.target.value })}
            placeholder="أدخل الكمية المتوفرة"
            min="0"
            data-testid="simple-stock-input"
          />
        ) : (
          <div className="text-sm text-muted-foreground p-2 bg-muted rounded">
            الكمية تُحسب من المتغيرات أدناه: {productVariants.reduce((sum, v) => sum + v.stock, 0)} قطعة
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>الألوان والمقاسات (اختياري)</Label>
        <p className="text-xs text-muted-foreground">أضف متغيرات إذا كان المنتج متوفر بألوان أو مقاسات مختلفة</p>
        <div className="flex gap-2 flex-wrap">
          <Input
            value={newVariantColor}
            onChange={(e) => setNewVariantColor(e.target.value)}
            placeholder="اللون"
            className="flex-1 min-w-[100px]"
            data-testid="variant-color-input"
          />
          <Input
            value={newVariantSize}
            onChange={(e) => setNewVariantSize(e.target.value)}
            placeholder="المقاس"
            className="flex-1 min-w-[100px]"
            data-testid="variant-size-input"
          />
          <Input
            type="number"
            value={newVariantStock}
            onChange={(e) => setNewVariantStock(e.target.value)}
            placeholder="الكمية"
            className="w-24"
            min="0"
            data-testid="variant-stock-input"
          />
          <Button type="button" variant="outline" onClick={addVariant} data-testid="add-variant-button">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {productVariants.length > 0 && (
          <div className="space-y-2 mt-2">
            {productVariants.map((variant, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                <span className="flex-1 font-medium">
                  {[variant.color, variant.size].filter(Boolean).join(' - ') || 'بدون تحديد'}
                </span>
                <Input
                  type="number"
                  value={variant.stock}
                  onChange={(e) => updateVariantStock(index, Number(e.target.value))}
                  className="w-20 h-8"
                  min="0"
                  data-testid={`stock-variant-${index}`}
                />
                <span className="text-sm text-muted-foreground">قطعة</span>
                <button 
                  onClick={() => removeVariant(index)} 
                  className="text-muted-foreground hover:text-destructive"
                  data-testid={`remove-variant-${index}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="featured"
          checked={formData.featured}
          onCheckedChange={(c) => setFormData({ ...formData, featured: c })}
          data-testid="product-featured-switch"
        />
        <Label htmlFor="featured">منتج مميز</Label>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="products-page-title">المنتجات</h1>
            <p className="text-muted-foreground mt-1">{products.length} منتج</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-gold text-background" data-testid="add-product-button">
                <Plus className="ml-2 h-4 w-4" />
                إضافة منتج
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>إضافة منتج جديد</DialogTitle>
              </DialogHeader>
              {productFormContent}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleAddProduct} data-testid="save-product-button">حفظ المنتج</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="البحث عن منتج..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              data-testid="search-products"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48" data-testid="filter-category-select">
              <SelectValue placeholder="جميع التصنيفات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع التصنيفات</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} data-testid={`product-row-${product.id}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-foreground truncate">{product.name}</h3>
                      {product.featured && <Badge variant="secondary">مميز</Badge>}
                      {(product.stock === 0 || product.stock === null) && (
                        <Badge variant="destructive">نفذ المخزون</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{product.description}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm font-medium text-primary">{product.price} د.أ</span>
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Package className="h-3 w-3" />
                        {product.stock || 0} قطعة
                      </span>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" data-testid={`product-actions-${product.id}`}>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEditDialog(product)}>
                        <Pencil className="ml-2 h-4 w-4" />
                        تعديل
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="ml-2 h-4 w-4" />
                        حذف
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Dialog open={!!editingProduct} onOpenChange={() => { setEditingProduct(null); resetForm(); }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>تعديل المنتج</DialogTitle>
            </DialogHeader>
            {productFormContent}
            <DialogFooter>
              <Button variant="outline" onClick={() => { setEditingProduct(null); resetForm(); }}>إلغاء</Button>
              <Button onClick={handleEditProduct} data-testid="update-product-button">تحديث المنتج</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
