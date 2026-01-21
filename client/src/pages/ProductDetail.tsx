import { useParams, Link } from 'wouter';
import { ShoppingBag, Heart, Share2, Minus, Plus, ArrowRight, ArrowLeft, Check, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/lib/store-context';
import { useProducts, useCategories, useProductVariants } from '@/lib/queries';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/lib/language-context';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useStore();
  const { data: products = [] } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: variants = [] } = useProductVariants(id || '');
  const { toast } = useToast();
  const { t, language, isRTL } = useLanguage();
  const ArrowIcon = isRTL ? ArrowRight : ArrowLeft;
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  
  // Filter to only show variants with stock > 0
  const availableVariants = variants.filter(v => v.stock > 0);
  
  // Check if product uses colors and/or sizes
  const hasColors = availableVariants.some(v => v.color);
  const hasSizes = availableVariants.some(v => v.size);
  
  // Get unique colors from available variants (filtered by selected size if applicable)
  const availableColors = Array.from(new Set(
    availableVariants
      .filter(v => v.color && (!selectedSize || v.size === selectedSize))
      .map(v => v.color!)
  ));
  
  // Get unique sizes from available variants (filtered by selected color if applicable)
  const availableSizes = Array.from(new Set(
    availableVariants
      .filter(v => v.size && (!selectedColor || v.color === selectedColor))
      .map(v => v.size!)
  ));
  
  const product = products.find(p => p.id === id);
  
  // Get the matching variant for current selection
  const matchingVariant = availableVariants.find(v => 
    (!hasColors || v.color === selectedColor) && 
    (!hasSizes || v.size === selectedSize)
  );
  
  // Get max quantity based on variant stock or product stock
  const maxQuantity = (() => {
    if (availableVariants.length === 0) {
      // No variants - use product stock
      return product?.stock || 0;
    }
    // Has variants - use matching variant stock
    return matchingVariant?.stock || 0;
  })();
  
  // Determine if a valid variant is selected for add-to-cart
  const isValidSelection = (() => {
    // If no variants exist, product can be added if has stock
    if (availableVariants.length === 0) return (product?.stock || 0) > 0;
    
    return !!matchingVariant;
  })();
  const relatedProducts = products
    .filter(p => p.categoryId === product?.categoryId && p.id !== product?.id && p.stock && p.stock > 0)
    .slice(0, 4);
  
  const displayName = language === 'en' && product?.nameEn ? product.nameEn : product?.name || '';
  const displayDescription = language === 'en' && product?.descriptionEn ? product.descriptionEn : product?.description || '';

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">{t('productNotFound')}</h1>
          <Link href="/products">
            <Button>
              <ArrowIcon className={`${isRTL ? 'ml-2' : 'mr-2'} h-4 w-4`} />
              {t('backToProducts')}
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const category = categories.find(c => c.id === product.categoryId);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    setQuantity(1); // Reset quantity on color change
    // Clear size if no longer available with new color
    const sizesForColor = Array.from(new Set(
      availableVariants.filter(v => v.color === color && v.size).map(v => v.size!)
    ));
    if (selectedSize && !sizesForColor.includes(selectedSize)) {
      setSelectedSize(null);
    }
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    setQuantity(1); // Reset quantity on size change
    // Clear color if no longer available with new size
    const colorsForSize = Array.from(new Set(
      availableVariants.filter(v => v.size === size && v.color).map(v => v.color!)
    ));
    if (selectedColor && !colorsForSize.includes(selectedColor)) {
      setSelectedColor(null);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor, selectedSize);
    const details = [selectedColor, selectedSize].filter(Boolean).join(' - ');
    toast({
      title: t('addedToCart'),
      description: `${product.name} × ${quantity}${details ? ` - ${details}` : ''}`,
    });
  };

  const handleShare = async () => {
    const productUrl = `${window.location.origin}/product/${product.id}`;
    const shareData = {
      title: product.name,
      text: `${product.name} - ${product.price} ${t('currency')}`,
      url: productUrl,
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback: copy link to clipboard
      try {
        await navigator.clipboard.writeText(productUrl);
        toast({
          title: t('linkCopied'),
          description: t('linkCopiedDesc'),
        });
      } catch (err) {
        toast({
          title: t('error'),
          description: t('couldNotCopyLink'),
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary transition-colors">{t('home')}</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary transition-colors">{t('products')}</Link>
          {category && (
            <>
              <span>/</span>
              <Link href={`/products?category=${category.slug}`} className="hover:text-primary transition-colors">
                {category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative space-y-4"
          >
            <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-detail-image"
              />
            </div>
            {product.video && (
              <div className="rounded-2xl overflow-hidden bg-muted">
                <video
                  src={product.video}
                  controls
                  className="w-full"
                  data-testid="product-detail-video"
                />
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col"
          >
            <div className="mb-4">
              {category && (
                <Link href={`/products?category=${category.slug}`}>
                  <Badge variant="secondary" className="mb-3" data-testid="product-category">
                    {language === 'en' && category.nameEn ? category.nameEn : category.name}
                  </Badge>
                </Link>
              )}
              <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-2" data-testid="product-detail-name">
                {displayName}
              </h1>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-gradient-gold" data-testid="product-detail-price">
                {product.price} {t('currency')}
              </span>
            </div>

            <p className="text-foreground leading-relaxed mb-6" data-testid="product-detail-description">
              {displayDescription}
            </p>

            {availableColors.length > 0 && (
              <div className="mb-6">
                <span className="text-sm text-muted-foreground mb-2 block">{t('color')}:</span>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleColorSelect(color)}
                      className={`px-4 py-2 rounded-lg border text-sm transition-all ${
                        selectedColor === color
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      data-testid={`color-option-${color}`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {availableSizes.length > 0 && (
              <div className="mb-6">
                <span className="text-sm text-muted-foreground mb-2 block">{t('size')}:</span>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => handleSizeSelect(size)}
                      className={`px-4 py-2 rounded-lg border text-sm transition-all ${
                        selectedSize === size
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      data-testid={`size-option-${size}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 mb-6">
              {(() => {
                // Show variant stock if variant is selected, otherwise product stock
                const displayStock = (hasColors || hasSizes) 
                  ? (matchingVariant ? matchingVariant.stock : null) 
                  : product.stock;
                
                if (displayStock === null) {
                  // No variant selected yet
                  return (
                    <span className="text-sm text-muted-foreground" data-testid="product-stock-status">
                      {t('selectColorSize')}
                    </span>
                  );
                } else if (displayStock > 0) {
                  return (
                    <>
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600" data-testid="product-stock-status">
                        {t('available')} ({displayStock} {t('piece')})
                      </span>
                    </>
                  );
                } else {
                  return (
                    <>
                      <XCircle className="h-4 w-4 text-red-500" />
                      <span className="text-sm text-red-600" data-testid="product-stock-status">
                        {t('outOfStock')}
                      </span>
                    </>
                  );
                }
              })()}
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-muted-foreground">{t('quantity')}:</span>
              <div className="flex items-center gap-2 border border-border rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  data-testid="decrease-quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium" data-testid="quantity-display">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                  disabled={quantity >= maxQuantity || maxQuantity === 0}
                  data-testid="increase-quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {maxQuantity > 0 && maxQuantity <= 5 && (
                <span className="text-xs text-orange-500">
                  ({t('onlyRemaining')} {maxQuantity} {t('only')})
                </span>
              )}
            </div>

            <div className="flex gap-3 mb-8">
              <Button
                size="lg"
                className="flex-1 bg-gradient-gold text-background hover:opacity-90"
                onClick={handleAddToCart}
                disabled={!product.stock || product.stock <= 0 || !isValidSelection}
                data-testid="add-to-cart-button"
              >
                <ShoppingBag className={`${isRTL ? 'ml-2' : 'mr-2'} h-5 w-5`} />
                {!product.stock || product.stock <= 0 ? t('outOfStock') : !isValidSelection ? t('selectColorSizeFirst') : t('addToCart')}
              </Button>
              <Button variant="outline" size="lg" className="px-4" data-testid="wishlist-button">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="px-4" onClick={handleShare} data-testid="share-button">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

                      </motion.div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16 lg:mt-20">
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-foreground mb-8">
              {t('relatedProducts')}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
