import { useState } from 'react';
import { Link } from 'wouter';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight, ArrowLeft, Phone, MapPin, Check, X } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useSettings, useCreateOrder, useValidateCoupon, useUseCoupon } from '@/lib/queries';
import { useLanguage } from '@/lib/language-context';

const JORDANIAN_CITIES = [
  { id: 'amman', isAmman: true },
  { id: 'zarqa', isAmman: false },
  { id: 'irbid', isAmman: false },
  { id: 'aqaba', isAmman: false },
  { id: 'salt', isAmman: false },
  { id: 'mafraq', isAmman: false },
  { id: 'karak', isAmman: false },
  { id: 'jerash', isAmman: false },
  { id: 'ajloun', isAmman: false },
  { id: 'madaba', isAmman: false },
  { id: 'maan', isAmman: false },
  { id: 'tafilah', isAmman: false },
];

export default function Cart() {
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const { data: settings } = useSettings();
  const { toast } = useToast();
  const { t, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowRight : ArrowLeft;
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    if (digitsOnly.length <= 8) {
      setCustomerPhone(digitsOnly);
    }
  };
  
  const getFullPhone = () => '07' + customerPhone;
  
  const getFormattedPhone = () => {
    const digits = customerPhone.padEnd(8, '_');
    return `07${digits.slice(0, 4)}-${digits.slice(4, 8)}`;
  };
  const [customerAddress, setCustomerAddress] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const createOrder = useCreateOrder();
  
  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discountType: string; discountValue: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const validateCoupon = useValidateCoupon();
  const useCoupon = useUseCoupon();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeThreshold = settings?.freeDeliveryThreshold || 0;
  const selectedCityData = JORDANIAN_CITIES.find(c => c.id === selectedCity);
  const deliveryPrice = selectedCityData?.isAmman 
    ? (settings?.deliveryPrice || 0) 
    : (settings?.deliveryPriceOutside || 0);
  const shipping = (freeThreshold > 0 && subtotal >= freeThreshold) ? 0 : deliveryPrice;
  
  // Calculate discount
  const discount = appliedCoupon 
    ? (appliedCoupon.discountType === 'percentage' 
        ? (subtotal * appliedCoupon.discountValue / 100) 
        : appliedCoupon.discountValue)
    : 0;
  const total = subtotal + shipping - discount;
  
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      setCouponError(t('enterCouponPlease'));
      return;
    }
    setCouponError('');
    validateCoupon.mutate({ code: couponCode, subtotal }, {
      onSuccess: (data) => {
        if (data.valid && data.coupon) {
          setAppliedCoupon({
            id: data.coupon.id,
            code: data.coupon.code,
            discountType: data.coupon.discountType,
            discountValue: data.coupon.discountValue,
          });
          toast({ title: t('couponApplied'), description: t('couponAppliedDesc').replace('{{code}}', data.coupon.code) });
          setCouponCode('');
        } else {
          setCouponError(data.message || t('couponVerifyError'));
        }
      },
      onError: (error: Error) => {
        setCouponError(error.message || t('couponVerifyError'));
      }
    });
  };
  
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    toast({ title: t('couponRemoved'), description: t('couponRemovedDesc') });
  };

  const handleCheckout = async () => {
    if (!customerName.trim()) {
      toast({ title: t('required'), description: t('pleaseEnterName'), variant: 'destructive' });
      return;
    }
    if (customerPhone.length !== 8) {
      toast({ title: t('required'), description: t('pleaseEnterValidPhone'), variant: 'destructive' });
      return;
    }
    if (!selectedCity) {
      toast({ title: t('required'), description: t('pleaseSelectCity'), variant: 'destructive' });
      return;
    }
    if (!customerAddress.trim()) {
      toast({ title: t('required'), description: t('pleaseEnterAddress'), variant: 'destructive' });
      return;
    }
    if (!settings) return;

    // Use translated city name for display
    const displayCityName = t(selectedCity as any);
    const fullAddress = `${displayCityName} - ${customerAddress}`;
    
    // Record coupon usage if applied
    if (appliedCoupon) {
      useCoupon.mutate(appliedCoupon.id);
    }
    
    // Save order to database
    try {
      await createOrder.mutateAsync({
        customerName: customerName.trim(),
        customerPhone: getFullPhone(),
        customerAddress: fullAddress,
        items: JSON.stringify(cart.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.product.price,
          color: item.color,
          size: item.size,
          couponCode: appliedCoupon?.code,
          discount: discount > 0 ? discount : undefined,
        }))),
        subtotal,
        shipping,
        total,
        status: 'pending',
      });
    } catch (error) {
      console.error('Failed to save order:', error);
    }

    // Get Arabic city name for WhatsApp message (always in Arabic for store owner)
    const getCityNameArabic = (cityId: string) => {
      const cityNames: Record<string, string> = {
        amman: 'عمّان', zarqa: 'الزرقاء', irbid: 'إربد', aqaba: 'العقبة',
        salt: 'السلط', mafraq: 'المفرق', karak: 'الكرك', jerash: 'جرش',
        ajloun: 'عجلون', madaba: 'مادبا', maan: 'معان', tafilah: 'الطفيلة'
      };
      return cityNames[cityId] || cityId;
    };
    
    const selectedCityNameArabic = getCityNameArabic(selectedCity);
    
    const orderItems = cart.map(item => {
      const details = [
        item.color ? `اللون: ${item.color}` : '',
        item.size ? `المقاس: ${item.size}` : ''
      ].filter(Boolean).join('، ');
      const detailsText = details ? ` - ${details}` : '';
      return `• ${item.product.name}${detailsText} (${item.quantity} قطعة) - ${item.product.price * item.quantity} د.أ`;
    }).join('\n');

    const discountText = appliedCoupon 
      ? `الخصم (${appliedCoupon.code}): -${discount.toFixed(2)} د.أ\n` 
      : '';
    
    const message = `مرحباً، أريد طلب المنتجات التالية:\n\n${orderItems}\n\n` +
      `المجموع الفرعي: ${subtotal} د.أ\n` +
      discountText +
      `التوصيل: ${shipping === 0 ? 'مجاني' : shipping + ' د.أ'}\n` +
      `الإجمالي: ${total.toFixed(2)} د.أ\n\n` +
      `👤 الاسم: ${customerName}\n` +
      `📱 رقم الهاتف: ${getFullPhone()}\n` +
      `🏙️ المدينة: ${selectedCityNameArabic}\n` +
      `📍 العنوان التفصيلي: ${customerAddress}\n\n` +
      `شكراً لكم 🙏`;

    const whatsappNumber = settings.whatsapp.replace(/[^0-9]/g, '');
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    clearCart();
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-4" data-testid="empty-cart-title">
              {t('emptyCart')}
            </h1>
            <p className="text-muted-foreground mb-8">
              {t('emptyCartDesc')}
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-gold text-background" data-testid="continue-shopping">
                {t('browseProducts')}
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground" data-testid="cart-title">
            {t('shoppingCart')}
          </h1>
          <Button variant="ghost" onClick={clearCart} className="text-destructive hover:text-destructive" data-testid="clear-cart">
            <Trash2 className={`${isRTL ? 'ml-2' : 'mr-2'} h-4 w-4`} />
            {t('clearCart')}
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={`${item.product.id}-${item.color || 'no-color'}-${item.size || 'no-size'}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.3 }}
                  className="flex gap-4 p-4 bg-card rounded-xl border border-border"
                  data-testid={`cart-item-${item.product.id}`}
                >
                  <Link href={`/product/${item.product.id}`}>
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.id}`}>
                      <h3 className="font-medium text-foreground hover:text-primary transition-colors line-clamp-1">
                        {item.product.name}
                      </h3>
                    </Link>
                    {(item.color || item.size) && (
                      <p className="text-sm text-primary mt-1">
                        {[item.color && `${t('color')}: ${item.color}`, item.size && `${t('size')}: ${item.size}`].filter(Boolean).join(' | ')}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground mt-1">
                      {item.product.price} {t('currency')} / {t('perPiece')}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 border border-border rounded-lg p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1, item.color, item.size)}
                          data-testid={`decrease-${item.product.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1, item.color, item.size)}
                          disabled={item.quantity >= 10}
                          data-testid={`increase-${item.product.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-primary">
                          {item.product.price * item.quantity} {t('currency')}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromCart(item.product.id, item.color, item.size)}
                          data-testid={`remove-${item.product.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Link href="/products">
              <Button variant="ghost" className="mt-4" data-testid="continue-shopping-link">
                <ArrowIcon className={`${isRTL ? 'ml-2' : 'mr-2'} h-4 w-4`} />
                {t('continueShopping')}
              </Button>
            </Link>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl border border-border p-6 sticky top-24">
              <h2 className="font-semibold text-lg text-foreground mb-4" data-testid="order-summary-title">
                {t('orderSummary')}
              </h2>

              {/* Coupon Input */}
              <div className="mb-4">
                <Label className="text-sm font-medium mb-2 block">{t('couponCode')}</Label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="font-mono font-semibold text-green-700">{appliedCoupon.code}</span>
                      <span className="text-sm text-green-600">
                        ({appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.discountValue}%` : `${appliedCoupon.discountValue} د.أ`})
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleRemoveCoupon} data-testid="remove-coupon">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder={t('enterCouponCode')}
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="font-mono"
                      data-testid="coupon-input"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleApplyCoupon}
                      disabled={validateCoupon.isPending}
                      data-testid="apply-coupon"
                    >
                      {t('applyCoupon')}
                    </Button>
                  </div>
                )}
                {couponError && <p className="text-xs text-destructive mt-1">{couponError}</p>}
              </div>

              <Separator className="my-4" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('subtotal')}</span>
                  <span className="text-foreground" data-testid="subtotal">{subtotal} {t('currency')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>{t('discount')}</span>
                    <span data-testid="discount">-{discount.toFixed(2)} {t('currency')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('delivery')}</span>
                  <span className="text-foreground" data-testid="shipping">
                    {shipping === 0 ? t('freeDelivery') : `${shipping} ${t('currency')}`}
                  </span>
                </div>
                {shipping > 0 && freeThreshold > 0 && subtotal < freeThreshold && (
                  <p className="text-xs text-primary">
                    {t('addForFreeDelivery').replace('{{amount}}', String(freeThreshold - subtotal))}
                  </p>
                )}
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between text-lg font-bold mb-6">
                <span className="text-foreground">{t('total')}</span>
                <span className="text-gradient-gold" data-testid="total">{total.toFixed(2)} {t('currency')}</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">{t('customerName')} *</Label>
                  <Input
                    id="name"
                    placeholder={t('enterName')}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    data-testid="customer-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">{t('phone')} *</Label>
                  <div className="flex items-center border rounded-md bg-background overflow-hidden" dir="ltr">
                    <span className="bg-muted px-3 py-2 text-foreground font-medium border-l">07</span>
                    <Input
                      id="phone"
                      placeholder="xxxx-xxxx"
                      value={customerPhone.length > 4 ? `${customerPhone.slice(0, 4)}-${customerPhone.slice(4)}` : customerPhone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, '');
                        if (digitsOnly.length <= 8) {
                          setCustomerPhone(digitsOnly);
                        }
                      }}
                      className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                      dir="ltr"
                      maxLength={9}
                      data-testid="customer-phone"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city" className="text-sm font-medium">{t('city')} *</Label>
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger data-testid="city-select">
                      <SelectValue placeholder={t('selectCity')} />
                    </SelectTrigger>
                    <SelectContent>
                      {JORDANIAN_CITIES.map((city) => (
                        <SelectItem key={city.id} value={city.id} data-testid={`city-option-${city.id}`}>
                          {t(city.id as any)} {city.isAmman ? '' : `(${settings?.deliveryPriceOutside || 0} ${t('currency')})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedCity && (
                    <p className="text-xs text-muted-foreground">
                      {t('deliveryPrice')}: {shipping === 0 ? t('freeDelivery') : `${deliveryPrice} ${t('currency')}`}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-sm font-medium">{t('address')} *</Label>
                  <div className="relative">
                    <MapPin className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-3 h-4 w-4 text-muted-foreground`} />
                    <Textarea
                      id="address"
                      placeholder={t('addressPlaceholder')}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className={`${isRTL ? 'pr-10' : 'pl-10'} min-h-[80px]`}
                      data-testid="customer-address"
                    />
                  </div>
                </div>

                <Separator />

                <Button 
                  size="lg" 
                  className="w-full bg-gradient-gold text-background hover:opacity-90" 
                  onClick={handleCheckout}
                  data-testid="checkout-button"
                >
                  {t('orderViaWhatsApp')}
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  {t('orderConfirmNote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
