import { useParams, Link } from 'wouter';
import { ShoppingBag, Heart, Share2, Minus, Plus, ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/lib/store-context';
import { Navbar } from '@/components/store/Navbar';
import { Footer } from '@/components/store/Footer';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart, categories } = useStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  const product = products.find(p => p.id === Number(id));
  const relatedProducts = products
    .filter(p => p.category === product?.category && p.id !== product?.id)
    .slice(0, 4);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">المنتج غير موجود</h1>
          <Link href="/products">
            <Button>
              <ArrowRight className="ml-2 h-4 w-4" />
              العودة للمنتجات
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const category = categories.find(c => c.slug === product.category);
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast({
      title: 'تمت الإضافة للسلة',
      description: `${product.name} × ${quantity}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary transition-colors">المنتجات</Link>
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
            className="relative"
          >
            <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-detail-image"
              />
            </div>
            {hasDiscount && (
              <Badge className="absolute top-4 right-4 bg-destructive text-destructive-foreground text-sm px-3 py-1">
                خصم {discountPercent}%
              </Badge>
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
                    {category.name}
                  </Badge>
                </Link>
              )}
              <h1 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-2" data-testid="product-detail-name">
                {product.name}
              </h1>
              <p className="text-muted-foreground text-sm">{product.nameEn}</p>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-gradient-gold" data-testid="product-detail-price">
                {product.price} د.أ
              </span>
              {hasDiscount && (
                <span className="text-lg text-muted-foreground line-through" data-testid="product-detail-original-price">
                  {product.originalPrice} د.أ
                </span>
              )}
            </div>

            <p className="text-foreground leading-relaxed mb-6" data-testid="product-detail-description">
              {product.description}
            </p>

            <div className="flex items-center gap-2 mb-6">
              {product.stock > 0 ? (
                <>
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-green-600" data-testid="product-stock-status">
                    متوفر في المخزون ({product.stock} قطعة)
                  </span>
                </>
              ) : (
                <span className="text-sm text-destructive" data-testid="product-stock-status">
                  غير متوفر حالياً
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-muted-foreground">الكمية:</span>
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
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  data-testid="increase-quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex gap-3 mb-8">
              <Button
                size="lg"
                className="flex-1 bg-gradient-gold text-background hover:opacity-90"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                data-testid="add-to-cart-button"
              >
                <ShoppingBag className="ml-2 h-5 w-5" />
                أضيفي للسلة
              </Button>
              <Button variant="outline" size="lg" className="px-4" data-testid="wishlist-button">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="px-4" data-testid="share-button">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            <div className="border-t border-border pt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">التصنيف:</span>
                <span className="text-foreground">{category?.name}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">رقم المنتج:</span>
                <span className="text-foreground">#{product.id}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16 lg:mt-20">
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-foreground mb-8">
              منتجات مشابهة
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
