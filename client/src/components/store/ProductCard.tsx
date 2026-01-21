import { Link } from 'wouter';
import { ShoppingBag, Heart } from 'lucide-react';
import { Product } from '@shared/schema';
import { useStore } from '@/lib/store-context';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/language-context';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useStore();
  const { language, t } = useLanguage();
  
  const displayName = language === 'en' && product.nameEn ? product.nameEn : product.name;
  const displayDescription = language === 'en' && product.descriptionEn ? product.descriptionEn : product.description;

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
            alt={displayName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            data-testid={`product-image-${product.id}`}
          />
          {product.featured && (
            <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground" data-testid={`product-featured-${product.id}`}>
              {t('featuredProducts').split(' ')[0]}
            </Badge>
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
            {displayName}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-1 mb-3" data-testid={`product-description-${product.id}`}>
          {displayDescription}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary text-lg" data-testid={`product-price-${product.id}`}>
              {product.price} {t('currency')}
            </span>
          </div>
          <Button
            size="icon"
            variant="secondary"
            className="h-9 w-9 rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            data-testid={`add-to-cart-${product.id}`}
          >
            <ShoppingBag className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
