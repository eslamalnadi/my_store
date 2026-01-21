import { useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
import { useCategories, useProducts, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/lib/queries';
import type { Category } from '@shared/schema';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function AdminCategories() {
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useProducts();
  const createCategory = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    slug: '',
  });

  const resetForm = () => {
    setFormData({ name: '', nameEn: '', slug: '' });
  };

  const handleAddCategory = () => {
    if (!formData.name || !formData.slug) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول المطلوبة', variant: 'destructive' });
      return;
    }

    createCategory.mutate({
      name: formData.name,
      nameEn: formData.nameEn || null,
      slug: formData.slug,
    }, {
      onSuccess: () => {
        toast({ title: 'تم بنجاح', description: 'تمت إضافة التصنيف' });
        resetForm();
        setIsAddDialogOpen(false);
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في إضافة التصنيف', variant: 'destructive' });
      }
    });
  };

  const handleEditCategory = () => {
    if (!editingCategory) return;

    updateCategoryMutation.mutate({
      id: editingCategory.id,
      data: {
        name: formData.name,
        nameEn: formData.nameEn || null,
        slug: formData.slug,
      }
    }, {
      onSuccess: () => {
        toast({ title: 'تم بنجاح', description: 'تم تحديث التصنيف' });
        setEditingCategory(null);
        resetForm();
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في تحديث التصنيف', variant: 'destructive' });
      }
    });
  };

  const handleDeleteCategory = (id: string) => {
    const categoryProducts = products.filter(p => p.categoryId === id).length;

    if (categoryProducts > 0) {
      toast({
        title: 'لا يمكن الحذف',
        description: `هذا التصنيف يحتوي على ${categoryProducts} منتج`,
        variant: 'destructive',
      });
      return;
    }

    deleteCategoryMutation.mutate(id, {
      onSuccess: () => {
        toast({ title: 'تم الحذف', description: 'تم حذف التصنيف' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في حذف التصنيف', variant: 'destructive' });
      }
    });
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      nameEn: category.nameEn || '',
      slug: category.slug,
    });
  };

  const getCategoryProductCount = (categoryId: string) => {
    return products.filter(p => p.categoryId === categoryId).length;
  };

  const categoryFormContent = (
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="cat-name">اسم التصنيف (عربي) *</Label>
        <Input
          id="cat-name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          data-testid="category-name-input"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-name-en">اسم التصنيف (إنجليزي)</Label>
        <Input
          id="cat-name-en"
          value={formData.nameEn}
          onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
          dir="ltr"
          placeholder="e.g. Necklaces"
          data-testid="category-name-en-input"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cat-slug">الرابط (Slug) *</Label>
        <Input
          id="cat-slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
          dir="ltr"
          placeholder="مثال: necklaces"
          data-testid="category-slug-input"
        />
        <p className="text-xs text-muted-foreground">يستخدم في روابط الموقع</p>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="categories-page-title">التصنيفات</h1>
            <p className="text-muted-foreground mt-1">{categories.length} تصنيف</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-gold text-background" data-testid="add-category-button">
                <Plus className="ml-2 h-4 w-4" />
                إضافة تصنيف
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة تصنيف جديد</DialogTitle>
              </DialogHeader>
              {categoryFormContent}
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
                <Button onClick={handleAddCategory} data-testid="save-category-button">حفظ التصنيف</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const productCount = getCategoryProductCount(category.id);
            return (
              <Card key={category.id} data-testid={`category-card-${category.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <FolderTree className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium text-foreground">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">{category.slug}</p>
                      </div>
                    </div>
                    <Badge variant="secondary">{productCount} منتج</Badge>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openEditDialog(category)}
                      data-testid={`edit-category-${category.id}`}
                    >
                      <Pencil className="ml-2 h-3 w-3" />
                      تعديل
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDeleteCategory(category.id)}
                      data-testid={`delete-category-${category.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Dialog open={!!editingCategory} onOpenChange={() => { setEditingCategory(null); resetForm(); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تعديل التصنيف</DialogTitle>
            </DialogHeader>
            {categoryFormContent}
            <DialogFooter>
              <Button variant="outline" onClick={() => { setEditingCategory(null); resetForm(); }}>إلغاء</Button>
              <Button onClick={handleEditCategory} data-testid="update-category-button">تحديث التصنيف</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
