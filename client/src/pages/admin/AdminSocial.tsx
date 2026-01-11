import { useState } from 'react';
import { Instagram, Facebook, MessageCircle, Save } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { AdminLayout } from './AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

export default function AdminSocial() {
  const { settings, setSettings } = useStore();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    instagram: settings.instagram,
    facebook: settings.facebook,
    tiktok: settings.tiktok,
    whatsapp: settings.whatsapp,
  });

  const handleSave = () => {
    setSettings({
      ...settings,
      instagram: formData.instagram,
      facebook: formData.facebook,
      tiktok: formData.tiktok,
      whatsapp: formData.whatsapp,
    });
    toast({ title: 'تم الحفظ', description: 'تم تحديث روابط السوشال ميديا' });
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
      key: 'tiktok' as const,
      label: 'تيك توك',
      icon: () => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
        </svg>
      ),
      placeholder: 'https://tiktok.com/@yourstore',
      description: 'رابط حساب التيك توك الخاص بالمتجر',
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
