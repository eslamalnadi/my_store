import { useState, useRef } from 'react';
import { Plus, Pencil, Trash2, Search, MoreVertical, Upload, Loader2, X } from 'lucide-react';
import { useProducts, useCategories, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/lib/queries';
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

export default function AdminProducts() {
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const createProduct = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    image: '',
    featured: false,
    colors: [] as string[],
  });
  const [newColor, setNewColor] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      categoryId: '',
      image: '',
      featured: false,
      colors: [],
    });
    setNewColor('');
  };

  const addColor = () => {
    if (newColor.trim() && !formData.colors.includes(newColor.trim())) {
      setFormData(prev => ({ ...prev, colors: [...prev.colors, newColor.trim()] }));
      setNewColor('');
    }
  };

  const removeColor = (color: string) => {
    setFormData(prev => ({ ...prev, colors: prev.colors.filter(c => c !== color) }));
  };

  const handleAddProduct = () => {
    if (!formData.name || !formData.price || !formData.categoryId) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول المطلوبة', variant: 'destructive' });
      return;
    }

    createProduct.mutate({
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      categoryId: formData.categoryId,
      image: formData.image || 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
      featured: formData.featured,
      colors: formData.colors.length > 0 ? formData.colors : null,
    }, {
      onSuccess: () => {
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

    updateProductMutation.mutate({
      id: editingProduct.id,
      data: {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        categoryId: formData.categoryId,
        image: formData.image,
        featured: formData.featured,
        colors: formData.colors.length > 0 ? formData.colors : null,
      }
    }, {
      onSuccess: () => {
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

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      categoryId: product.categoryId || '',
      image: product.image,
      featured: product.featured || false,
      colors: product.colors || [],
    });
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const ProductForm = () => (
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">اسم المنتج *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          data-testid="product-name-input"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">الوصف</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          data-testid="product-description-input"
        />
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
        <Label>الألوان المتوفرة</Label>
        <div className="flex gap-2">
          <Input
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            placeholder="أدخل لون (مثال: أسود، ذهبي)"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
            data-testid="color-input"
          />
          <Button type="button" variant="outline" onClick={addColor} data-testid="add-color-button">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {formData.colors.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.colors.map((color) => (
              <Badge key={color} variant="secondary" className="flex items-center gap-1">
                {color}
                <button onClick={() => removeColor(color)} className="hover:text-destructive" data-testid={`remove-color-${color}`}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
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
              <ProductForm />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleAddProduct} data-testid="save-product-button">حفظ المنتج</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="البحث عن منتج..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
            data-testid="search-products"
          />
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
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{product.description}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm font-medium text-primary">{product.price} د.أ</span>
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
            <ProductForm />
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
