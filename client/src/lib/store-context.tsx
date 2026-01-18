import { createContext, useContext, useState, ReactNode } from 'react';
import type { Product } from '@shared/schema';

export interface CartItem {
  product: Product;
  quantity: number;
  color?: string | null;
}

interface StoreContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, color?: string | null) => void;
  removeFromCart: (productId: string, color?: string | null) => void;
  updateCartQuantity: (productId: string, quantity: number, color?: string | null) => void;
  clearCart: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Product, quantity: number = 1, color?: string | null) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => 
        item.product.id === product.id && item.color === color
      );
      
      if (existingItem) {
        return currentCart.map(item =>
          item.product.id === product.id && item.color === color
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...currentCart, { product, quantity, color }];
    });
  };

  const removeFromCart = (productId: string, color?: string | null) => {
    setCart(currentCart => currentCart.filter(item => 
      !(item.product.id === productId && item.color === color)
    ));
  };

  const updateCartQuantity = (productId: string, quantity: number, color?: string | null) => {
    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    
    setCart(currentCart =>
      currentCart.map(item =>
        item.product.id === productId && item.color === color 
          ? { ...item, quantity } 
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
}
