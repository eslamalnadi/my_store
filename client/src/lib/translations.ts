export type Language = 'ar' | 'en';

export const translations = {
  ar: {
    // Navigation
    home: 'الرئيسية',
    products: 'المنتجات',
    cart: 'السلة',
    contactUs: 'تواصل معنا',
    shareWebsite: 'مشاركة الموقع',
    
    // Hero
    heroTitle: 'اكتشفي تشكيلتنا الفاخرة',
    heroSubtitle: 'إكسسوارات راقية تعكس أناقتك وتميزك',
    shopNow: 'تسوقي الآن',
    
    // Products
    allProducts: 'جميع المنتجات',
    featuredProducts: 'منتجات مميزة',
    relatedProducts: 'منتجات مشابهة',
    productNotFound: 'المنتج غير موجود',
    backToProducts: 'العودة للمنتجات',
    categories: 'التصنيفات',
    viewAll: 'عرض الكل',
    viewAllProducts: 'عرض جميع المنتجات',
    product: 'منتج',
    productsAvailable: 'منتج متوفر',
    searchProduct: 'ابحثي عن منتج...',
    allCategories: 'جميع التصنيفات',
    sortBy: 'ترتيب حسب',
    newest: 'الأحدث',
    priceLowToHigh: 'السعر: من الأقل',
    priceHighToLow: 'السعر: من الأعلى',
    name: 'الاسم',
    filterProducts: 'فلترة المنتجات',
    useFilters: 'استخدم الفلاتر لتصفية المنتجات',
    clearFilters: 'مسح الفلاتر',
    noProductsFound: 'لا توجد منتجات مطابقة لبحثك',
    
    // Product Details
    color: 'اللون',
    size: 'المقاس',
    selectColorSize: 'اختر اللون والمقاس لمعرفة التوفر',
    available: 'متوفر',
    piece: 'قطعة',
    pieces: 'قطعة',
    outOfStock: 'غير متوفر',
    quantity: 'الكمية',
    onlyRemaining: 'متبقي',
    only: 'فقط',
    addToCart: 'أضيفي للسلة',
    selectColorSizeFirst: 'اختاري اللون/المقاس',
    addedToCart: 'تمت الإضافة للسلة',
    linkCopied: 'تم نسخ الرابط',
    linkCopiedDesc: 'تم نسخ رابط المنتج للمشاركة',
    error: 'خطأ',
    couldNotCopyLink: 'لم نتمكن من نسخ الرابط',
    perPiece: 'قطعة',
    
    // Cart
    shoppingCart: 'سلة التسوق',
    emptyCart: 'سلة التسوق فارغة',
    emptyCartDesc: 'لم تضف أي منتجات بعد. تصفح مجموعتنا المميزة!',
    browseProducts: 'تصفح المنتجات',
    clearCart: 'إفراغ السلة',
    continueShopping: 'متابعة التسوق',
    orderSummary: 'ملخص الطلب',
    subtotal: 'المجموع الفرعي',
    delivery: 'التوصيل',
    deliveryPrice: 'سعر التوصيل',
    freeDelivery: 'مجاني',
    discount: 'الخصم',
    total: 'الإجمالي',
    addForFreeDelivery: 'أضف {{amount}} د.أ للحصول على توصيل مجاني',
    
    // Checkout
    checkout: 'إتمام الطلب',
    customerName: 'الاسم',
    enterName: 'أدخل اسمك',
    phone: 'رقم الهاتف',
    city: 'المدينة',
    selectCity: 'اختر المدينة',
    address: 'العنوان التفصيلي',
    addressPlaceholder: 'المنطقة، الشارع، رقم البناية...',
    couponCode: 'كود الخصم',
    enterCouponCode: 'أدخل كود الخصم',
    applyCoupon: 'تطبيق',
    removeCoupon: 'إزالة',
    couponRemoved: 'تمت الإزالة',
    couponRemovedDesc: 'تم إزالة كود الخصم',
    couponApplied: 'تم تطبيق الخصم',
    couponAppliedDesc: 'تم تطبيق كود {{code}} بنجاح',
    enterCouponPlease: 'يرجى إدخال كود الخصم',
    couponVerifyError: 'حدث خطأ في التحقق من الكود',
    orderViaWhatsApp: 'إتمام الطلب عبر واتساب',
    orderConfirmNote: 'سيتم إرسال طلبك عبر واتساب للتأكيد',
    required: 'مطلوب',
    pleaseEnterName: 'يرجى إدخال الاسم',
    pleaseEnterValidPhone: 'يرجى إدخال رقم هاتف صحيح (8 أرقام بعد 07)',
    pleaseSelectCity: 'يرجى اختيار المدينة',
    pleaseEnterAddress: 'يرجى إدخال عنوان التوصيل التفصيلي',
    
    // Currency
    currency: 'د.أ',
    
    // Cities
    amman: 'عمّان',
    zarqa: 'الزرقاء',
    irbid: 'إربد',
    aqaba: 'العقبة',
    salt: 'السلط',
    madaba: 'مادبا',
    jerash: 'جرش',
    ajloun: 'عجلون',
    karak: 'الكرك',
    mafraq: 'المفرق',
    maan: 'معان',
    tafilah: 'الطفيلة',
    
    // Messages
    websiteLinkCopied: 'تم نسخ رابط الموقع للمشاركة',
    
    // Coupon Messages
    invalidCoupon: 'كود غير صالح',
    couponExpired: 'الكوبون منتهي الصلاحية',
    couponUsageLimitReached: 'تم الوصول للحد الأقصى لاستخدام الكوبون',
    minimumOrderRequired: 'الحد الأدنى للطلب',
    
    // Footer
    aboutUs: 'من نحن',
    followUs: 'تابعونا',
    location: 'الموقع',
    allRightsReserved: 'جميع الحقوق محفوظة',
    quickLinks: 'روابط سريعة',
    instagram: 'انستغرام',
    facebook: 'فيسبوك',
    whatsapp: 'واتساب',
    
    // Admin
    admin: 'لوحة التحكم',
    dashboard: 'الرئيسية',
    orders: 'الطلبات',
    settings: 'الإعدادات',
    coupons: 'كوبونات الخصم',
    
    // Common
    save: 'حفظ',
    cancel: 'إلغاء',
    delete: 'حذف',
    edit: 'تعديل',
    add: 'إضافة',
    search: 'بحث',
    loading: 'جاري التحميل...',
    
    // Store Name
    storeName: 'السفيرة',
    
    // Category Names (by slug)
    necklaces: 'قلادات',
    bracelets: 'أساور',
    rings: 'خواتم',
    earrings: 'أقراط',
    shoes: 'أحذية',
    bags: 'حقائب',
    watches: 'ساعات',
    accessories: 'إكسسوارات',
  },
  en: {
    // Navigation
    home: 'Home',
    products: 'Products',
    cart: 'Cart',
    contactUs: 'Contact Us',
    shareWebsite: 'Share Website',
    
    // Hero
    heroTitle: 'Discover Our Luxury Collection',
    heroSubtitle: 'Elegant accessories that reflect your style and uniqueness',
    shopNow: 'Shop Now',
    
    // Products
    allProducts: 'All Products',
    featuredProducts: 'Featured Products',
    relatedProducts: 'Related Products',
    productNotFound: 'Product not found',
    backToProducts: 'Back to Products',
    categories: 'Categories',
    viewAll: 'View All',
    viewAllProducts: 'View All Products',
    product: 'product',
    productsAvailable: 'products available',
    searchProduct: 'Search for a product...',
    allCategories: 'All Categories',
    sortBy: 'Sort by',
    newest: 'Newest',
    priceLowToHigh: 'Price: Low to High',
    priceHighToLow: 'Price: High to Low',
    name: 'Name',
    filterProducts: 'Filter Products',
    useFilters: 'Use filters to refine products',
    clearFilters: 'Clear Filters',
    noProductsFound: 'No products match your search',
    
    // Product Details
    color: 'Color',
    size: 'Size',
    selectColorSize: 'Select color and size to check availability',
    available: 'Available',
    piece: 'piece',
    pieces: 'pieces',
    outOfStock: 'Out of Stock',
    quantity: 'Quantity',
    onlyRemaining: 'only',
    only: 'left',
    addToCart: 'Add to Cart',
    selectColorSizeFirst: 'Select Color/Size',
    addedToCart: 'Added to Cart',
    linkCopied: 'Link Copied',
    linkCopiedDesc: 'Product link copied for sharing',
    error: 'Error',
    couldNotCopyLink: 'Could not copy link',
    perPiece: 'per piece',
    
    // Cart
    shoppingCart: 'Shopping Cart',
    emptyCart: 'Your cart is empty',
    emptyCartDesc: 'You haven\'t added any products yet. Browse our featured collection!',
    browseProducts: 'Browse Products',
    clearCart: 'Clear Cart',
    continueShopping: 'Continue Shopping',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    delivery: 'Delivery',
    deliveryPrice: 'Delivery Price',
    freeDelivery: 'Free',
    discount: 'Discount',
    total: 'Total',
    addForFreeDelivery: 'Add {{amount}} JD for free delivery',
    
    // Checkout
    checkout: 'Checkout',
    customerName: 'Name',
    enterName: 'Enter your name',
    phone: 'Phone Number',
    city: 'City',
    selectCity: 'Select City',
    address: 'Detailed Address',
    addressPlaceholder: 'Area, street, building number...',
    couponCode: 'Coupon Code',
    enterCouponCode: 'Enter coupon code',
    applyCoupon: 'Apply',
    removeCoupon: 'Remove',
    couponRemoved: 'Removed',
    couponRemovedDesc: 'Coupon code removed',
    couponApplied: 'Discount Applied',
    couponAppliedDesc: 'Coupon {{code}} applied successfully',
    enterCouponPlease: 'Please enter a coupon code',
    couponVerifyError: 'Error verifying coupon code',
    orderViaWhatsApp: 'Complete Order via WhatsApp',
    orderConfirmNote: 'Your order will be sent via WhatsApp for confirmation',
    required: 'Required',
    pleaseEnterName: 'Please enter your name',
    pleaseEnterValidPhone: 'Please enter a valid phone number (8 digits after 07)',
    pleaseSelectCity: 'Please select a city',
    pleaseEnterAddress: 'Please enter your delivery address',
    
    // Currency
    currency: 'JD',
    
    // Cities
    amman: 'Amman',
    zarqa: 'Zarqa',
    irbid: 'Irbid',
    aqaba: 'Aqaba',
    salt: 'Salt',
    madaba: 'Madaba',
    jerash: 'Jerash',
    ajloun: 'Ajloun',
    karak: 'Karak',
    mafraq: 'Mafraq',
    maan: 'Ma\'an',
    tafilah: 'Tafilah',
    
    // Messages
    websiteLinkCopied: 'Website link copied to clipboard',
    
    // Coupon Messages
    invalidCoupon: 'Invalid Code',
    couponExpired: 'Coupon Expired',
    couponUsageLimitReached: 'Coupon usage limit reached',
    minimumOrderRequired: 'Minimum order required',
    
    // Footer
    aboutUs: 'About Us',
    followUs: 'Follow Us',
    location: 'Location',
    allRightsReserved: 'All Rights Reserved',
    quickLinks: 'Quick Links',
    instagram: 'Instagram',
    facebook: 'Facebook',
    whatsapp: 'WhatsApp',
    
    // Admin
    admin: 'Admin Panel',
    dashboard: 'Dashboard',
    orders: 'Orders',
    settings: 'Settings',
    coupons: 'Coupons',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    search: 'Search',
    loading: 'Loading...',
    
    // Store Name
    storeName: 'Al-Safira',
    
    // Category Names (by slug)
    necklaces: 'Necklaces',
    bracelets: 'Bracelets',
    rings: 'Rings',
    earrings: 'Earrings',
    shoes: 'Shoes',
    bags: 'Bags',
    watches: 'Watches',
    accessories: 'Accessories',
  }
} as const;

export type TranslationKey = keyof typeof translations.ar;
