// Danh sách icon của hũ (tên Ionicon), SRS 11.4: icon thuộc danh sách biểu tượng được duyệt
export const JAR_ICONS = [
  // 6 hũ của bộ mẫu studentBasic
  'restaurant-outline',
  'home-outline',
  'bus-outline',
  'school-outline',
  'game-controller-outline',
  'shield-checkmark-outline',
  // Ăn uống, mua sắm
  'cafe-outline',
  'fast-food-outline',
  'cart-outline',
  'bag-handle-outline',
  'shirt-outline',
  'gift-outline',
  // Sức khỏe
  'heart-outline',
  'medkit-outline',
  'fitness-outline',
  // Đi lại
  'airplane-outline',
  'car-outline',
  'bicycle-outline',
  // Hóa đơn
  'phone-portrait-outline',
  'wifi-outline',
  'flash-outline',
  'water-outline',
  'receipt-outline',
  // Giải trí
  'film-outline',
  'musical-notes-outline',
  'sparkles-outline',
  // Học, làm việc
  'book-outline',
  'laptop-outline',
  'briefcase-outline',
  // Tiền, tiết kiệm
  'wallet-outline',
  'cash-outline',
  'card-outline',
  'trending-up-outline',
  // Khác
  'paw-outline',
  'people-outline',
  'happy-outline',
  'construct-outline',
] as const;

export type JarIcon = (typeof JAR_ICONS)[number];
