import { useState, useEffect } from 'react';
import { Instagram, Facebook, MessageCircle, Save } from 'lucide-react';
import { useSettings, useUpdateSettings } from '@/lib/queries';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function AdminSocial() {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    instagram: '',
    facebook: '',
    whatsapp: '',
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        instagram: settings.instagram || '',
        facebook: settings.facebook || '',
        whatsapp: settings.whatsapp || '',
      });
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({
      instagram: formData.instagram,
      facebook: formData.facebook,
      whatsapp: formData.whatsapp,
    }, {
      onSuccess: () => {
        toast({ title: 'تم الحفظ', description: 'تم تحديث روابط السوشال ميديا' });
      },
      onError: () => {
        toast({ title: 'خطأ', description: 'فشل في تحديث روابط السوشال ميديا', variant: 'destructive' });
      }
    });
  };

  const socialLinks = [
    {
      key: 'instagram' as const,
      label: 'انستغرام',
      icon: Instagram,
      placeholder: 'https://instagram.com/yourstore',
      description: 'رابط حساب الانستغرام الخاص بالمتجر',
    },
    {
      key: 'facebook' as const,
      label: 'فيسبوك',
      icon: Facebook,
      placeholder: 'https://facebook.com/yourstore',
      description: 'رابط صفحة الفيسبوك الخاصة بالمتجر',
    },
    {
      key: 'whatsapp' as const,
      label: 'واتساب',
      icon: MessageCircle,
      placeholder: '+966501234567',
      description: 'رقم الواتساب للتواصل مع العملاء',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="social-page-title">
            روابط السوشال ميديا
          </h1>
          <p className="text-muted-foreground mt-1">
            قم بتحديث روابط حسابات التواصل الاجتماعي الخاصة بالمتجر
          </p>
        </div>

        <div className="grid gap-6">
          {socialLinks.map((social) => (
            <Card key={social.key} data-testid={`social-card-${social.key}`}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <social.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{social.label}</CardTitle>
                    <CardDescription>{social.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor={social.key}>الرابط</Label>
                  <Input
                    id={social.key}
                    value={formData[social.key]}
                    onChange={(e) => setFormData({ ...formData, [social.key]: e.target.value })}
                    placeholder={social.placeholder}
                    dir="ltr"
                    className="text-left"
                    data-testid={`input-${social.key}`}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} className="bg-gradient-gold text-background" data-testid="save-social-button">
            <Save className="ml-2 h-4 w-4" />
            حفظ التغييرات
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
