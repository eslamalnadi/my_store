import { useState } from 'react';
import { Save, Store, Globe, Phone, Mail, MapPin } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

export default function AdminSettings() {
  const { settings, setSettings } = useStore();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    storeName: settings.storeName,
    storeNameEn: settings.storeNameEn,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    language: settings.language,
  });

  const handleSave = () => {
    setSettings({
      ...settings,
      storeName: formData.storeName,
      storeNameEn: formData.storeNameEn,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      language: formData.language as 'ar' | 'en',
    });
    toast({ title: 'تم الحفظ', description: 'تم تحديث إعدادات المتجر' });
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">اسم المتجر (عربي)</Label>
                  <Input
                    id="storeName"
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    data-testid="store-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeNameEn">اسم المتجر (إنجليزي)</Label>
                  <Input
                    id="storeNameEn"
                    value={formData.storeNameEn}
                    onChange={(e) => setFormData({ ...formData, storeNameEn: e.target.value })}
                    dir="ltr"
                    data-testid="store-name-en-input"
                  />
                </div>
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
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="pr-10"
                      dir="ltr"
                      data-testid="phone-input"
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
              <div className="space-y-2">
                <Label htmlFor="address">العنوان</Label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="pr-10"
                    data-testid="address-input"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>إعدادات اللغة</CardTitle>
                  <CardDescription>اللغة الافتراضية للمتجر</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="language">اللغة الافتراضية</Label>
                <Select
                  value={formData.language}
                  onValueChange={(v) => setFormData({ ...formData, language: v as 'ar' | 'en' })}
                >
                  <SelectTrigger className="w-48" data-testid="language-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  هذا سيحدد اللغة الافتراضية لعرض المتجر للزوار
                </p>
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
