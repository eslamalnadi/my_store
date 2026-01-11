import { createContext, useContext, useState, ReactNode } from 'react';

export interface Product {
  id: number;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  stock: number;
  featured: boolean;
}

export interface Category {
  id: number;
  name: string;
  nameEn: string;
  slug: string;
  productCount: number;
}

export interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: { productId: number; quantity: number; price: number }[];
  total: number;
  status: 'new' | 'processing' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface StoreSettings {
  storeName: string;
  storeNameEn: string;
  phone: string;
  email: string;
  address: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  whatsapp: string;
  language: 'ar' | 'en';
}

interface StoreContextType {
  products: Product[];
  categories: Category[];
  orders: Order[];
  cart: CartItem[];
  settings: StoreSettings;
  setProducts: (products: Product[]) => void;
  setCategories: (categories: Category[]) => void;
  setOrders: (orders: Order[]) => void;
  setSettings: (settings: StoreSettings) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, product: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  addCategory: (category: Omit<Category, 'id' | 'productCount'>) => void;
  updateCategory: (id: number, category: Partial<Category>) => void;
  deleteCategory: (id: number) => void;
  updateOrderStatus: (id: number, status: Order['status']) => void;
}

const initialProducts: Product[] = [
  {
    id: 1,
    name: 'طقم قلادة وأقراط ذهبية',
    nameEn: 'Gold Necklace & Earrings Set',
    description: 'طقم أنيق من القلادة والأقراط بتصميم عصري مطلي بالذهب عيار 18',
    descriptionEn: 'Elegant necklace and earrings set with modern design, 18k gold plated',
    price: 450,
    originalPrice: 550,
    category: 'necklaces',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
    stock: 15,
    featured: true,
  },
  {
    id: 2,
    name: 'سوار لؤلؤ طبيعي',
    nameEn: 'Natural Pearl Bracelet',
    description: 'سوار فاخر من اللؤلؤ الطبيعي مع قفل ذهبي',
    descriptionEn: 'Luxurious natural pearl bracelet with gold clasp',
    price: 320,
    category: 'bracelets',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400',
    stock: 8,
    featured: true,
  },
  {
    id: 3,
    name: 'خاتم فضة مع زركون',
    nameEn: 'Silver Ring with Zirconia',
    description: 'خاتم من الفضة الإسترلينية مرصع بأحجار الزركون اللامعة',
    descriptionEn: 'Sterling silver ring studded with sparkling zirconia stones',
    price: 180,
    originalPrice: 220,
    category: 'rings',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
    stock: 25,
    featured: false,
  },
  {
    id: 4,
    name: 'أقراط كريستال دائرية',
    nameEn: 'Crystal Hoop Earrings',
    description: 'أقراط دائرية مزينة بالكريستال الفاخر',
    descriptionEn: 'Hoop earrings decorated with luxury crystal',
    price: 150,
    category: 'earrings',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
    stock: 30,
    featured: true,
  },
  {
    id: 5,
    name: 'قلادة قلب ذهبية',
    nameEn: 'Gold Heart Necklace',
    description: 'قلادة بتصميم القلب مطلية بالذهب الوردي',
    descriptionEn: 'Heart design necklace plated with rose gold',
    price: 280,
    category: 'necklaces',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
    stock: 12,
    featured: false,
  },
  {
    id: 6,
    name: 'طقم أساور مختلطة',
    nameEn: 'Mixed Bracelet Set',
    description: 'مجموعة من 5 أساور بتصاميم متنوعة',
    descriptionEn: 'Set of 5 bracelets with various designs',
    price: 200,
    originalPrice: 280,
    category: 'bracelets',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400',
    stock: 20,
    featured: true,
  },
];

const initialCategories: Category[] = [
  { id: 1, name: 'قلادات', nameEn: 'Necklaces', slug: 'necklaces', productCount: 2 },
  { id: 2, name: 'أساور', nameEn: 'Bracelets', slug: 'bracelets', productCount: 2 },
  { id: 3, name: 'خواتم', nameEn: 'Rings', slug: 'rings', productCount: 1 },
  { id: 4, name: 'أقراط', nameEn: 'Earrings', slug: 'earrings', productCount: 1 },
];

const initialOrders: Order[] = [
  {
    id: 1001,
    customerName: 'سارة أحمد',
    customerPhone: '+966501234567',
    customerAddress: 'الرياض، حي النرجس، شارع الأمير سلطان',
    items: [{ productId: 1, quantity: 1, price: 450 }, { productId: 4, quantity: 2, price: 150 }],
    total: 750,
    status: 'new',
    createdAt: '2026-01-10T14:30:00',
  },
  {
    id: 1002,
    customerName: 'نورة محمد',
    customerPhone: '+966509876543',
    customerAddress: 'جدة، حي الروضة، شارع التحلية',
    items: [{ productId: 2, quantity: 1, price: 320 }],
    total: 320,
    status: 'processing',
    createdAt: '2026-01-09T10:15:00',
  },
  {
    id: 1003,
    customerName: 'ريم خالد',
    customerPhone: '+966505551234',
    customerAddress: 'الدمام، حي الفيصلية',
    items: [{ productId: 3, quantity: 2, price: 180 }, { productId: 5, quantity: 1, price: 280 }],
    total: 640,
    status: 'completed',
    createdAt: '2026-01-08T16:45:00',
  },
];

const initialSettings: StoreSettings = {
  storeName: 'السفيرة',
  storeNameEn: 'Al-Safira',
  phone: '+966501234567',
  email: 'info@alsafira.com',
  address: 'الرياض، المملكة العربية السعودية',
  instagram: 'https://instagram.com/alsafira',
  facebook: 'https://facebook.com/alsafira',
  tiktok: 'https://tiktok.com/@alsafira',
  whatsapp: '+966501234567',
  language: 'ar',
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);

  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    setProducts(prev => [...prev, { ...product, id: newId }]);
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteProduct = (id: number) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addCategory = (category: Omit<Category, 'id' | 'productCount'>) => {
    const newId = Math.max(...categories.map(c => c.id), 0) + 1;
    setCategories(prev => [...prev, { ...category, id: newId, productCount: 0 }]);
  };

  const updateCategory = (id: number, updates: Partial<Category>) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const deleteCategory = (id: number) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const updateOrderStatus = (id: number, status: Order['status']) => {
    setOrders(prev =>
      prev.map(o => (o.id === id ? { ...o, status } : o))
    );
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        orders,
        cart,
        settings,
        setProducts,
        setCategories,
        setOrders,
        setSettings,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        updateOrderStatus,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
