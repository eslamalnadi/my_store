import { Link } from 'wouter';
import { ShoppingBag, Heart } from 'lucide-react';
import { Product, useStore } from '@/lib/store-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useStore();
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group relative bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-all duration-300"
      data-testid={`product-card-${product.id}`}
    >
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            data-testid={`product-image-${product.id}`}
          />
          {hasDiscount && (
            <Badge className="absolute top-3 right-3 bg-destructive text-destructive-foreground" data-testid={`product-discount-${product.id}`}>
              خصم {discountPercent}%
            </Badge>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <Badge variant="secondary" className="absolute top-3 left-3" data-testid={`product-low-stock-${product.id}`}>
              كمية محدودة
            </Badge>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <span className="text-muted-foreground font-medium">نفد من المخزون</span>
            </div>
          )}
          <button
            className="absolute top-3 left-3 p-2 rounded-full bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background"
            data-testid={`wishlist-button-${product.id}`}
          >
            <Heart className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
          </button>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-medium text-foreground mb-1 line-clamp-1 hover:text-primary transition-colors" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-1 mb-3" data-testid={`product-description-${product.id}`}>
          {product.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary text-lg" data-testid={`product-price-${product.id}`}>
              {product.price} د.أ
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through" data-testid={`product-original-price-${product.id}`}>
                {product.originalPrice} د.أ
              </span>
            )}
          </div>
          <Button
            size="icon"
            variant="secondary"
            className="h-9 w-9 rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault();
              if (product.stock > 0) addToCart(product);
            }}
            disabled={product.stock === 0}
            data-testid={`add-to-cart-${product.id}`}
          >
            <ShoppingBag className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
