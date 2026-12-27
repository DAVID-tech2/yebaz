import rawProducts from './rawProducts.json';
import { newYebazProducts } from './newProducts.js';

export const YEBAZ_CATEGORIES = [
  'Shirts',
  'Polos & Tees',
  'Sweaters & Jackets',
  'Bottoms',
  'Footwear',
  'Accessories'
];

export const seedProducts = [
  ...newYebazProducts,
  ...rawProducts.map((item, idx) => {
  const category = YEBAZ_CATEGORIES.includes(item.category) ? item.category : 'Shirts';
  const isFootwear = category === 'Footwear';
  const isAccessory = category === 'Accessories';
  const sizes =
    Array.isArray(item.sizes) && item.sizes.length > 0
      ? item.sizes
      : isFootwear
      ? ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45']
      : isAccessory
      ? ['One Size']
      : ['S', 'M', 'L', 'XL', 'XXL'];

  const colors =
    Array.isArray(item.colors) && item.colors.length > 0
      ? item.colors
      : [{ name: 'Charcoal', hex: '#1E293B' }];

  // Balanced editorial placement across all categories
  const perCatIndex = rawProducts
    .slice(0, idx)
    .filter((x) => x.category === category).length;

  const featured =
    (category === 'Shirts' && perCatIndex < 2) ||
    (category === 'Polos & Tees' && perCatIndex < 2) ||
    (category === 'Footwear' && perCatIndex < 2) ||
    (category === 'Sweaters & Jackets' && perCatIndex < 1) ||
    (category === 'Bottoms' && perCatIndex < 1);

  const topSelling =
    (category === 'Shirts' && perCatIndex >= 2 && perCatIndex < 4) ||
    (category === 'Polos & Tees' && perCatIndex >= 2 && perCatIndex < 4) ||
    (category === 'Footwear' && perCatIndex >= 2 && perCatIndex < 4) ||
    (category === 'Accessories' && perCatIndex < 2);

  const isNew =
    (category === 'Shirts' && perCatIndex >= 4 && perCatIndex < 6) ||
    (category === 'Sweaters & Jackets' && perCatIndex >= 1 && perCatIndex < 3) ||
    (category === 'Bottoms' && perCatIndex >= 1 && perCatIndex < 3) ||
    (category === 'Polos & Tees' && perCatIndex >= 4 && perCatIndex < 6);

  return {
    ...item,
    category,
    sizes,
    colors,
    sku: item.sku || `YBZ-${String(idx + 101)}`,
    stock: typeof item.stock === 'number' ? item.stock : item.inStock ? 12 : 0,
    inStock: typeof item.inStock === 'boolean' ? item.inStock : (item.stock ?? 10) > 0,
    featured,
    topSelling,
    isNew,
    image_urls: Array.isArray(item.image_urls) && item.image_urls.length > 0
      ? item.image_urls
      : ['/images/brand/yebaz-logo.jpg']
  };
})
];

export default seedProducts;
