export const defaultSettings = {
  brandName: 'Yebaz',
  tagline: "Modern Men's Casual, Smart-Casual & Streetwear",
  announcementEnabled: true,
  announcementText: 'Free Kampala delivery on orders over UGX 150,000 · Visit Kooki Tower, Level 4, Shop 417',
  freeDeliveryThresholdUgx: 150000,
  contact: {
    phone: '+256 789 263 316',
    whatsapp: '+256789263316',
    email: 'info@yebaz.ug',
    address: 'Kooki Tower (opposite CPS), Level 4, Shop 417, Kampala, Uganda',
    hours: 'Mon – Sat: 9:00 AM – 8:00 PM · Sun: 11:00 AM – 6:00 PM',
    instagram: 'https://instagram.com/yebazug',
    tiktok: 'https://tiktok.com/@yebazug',
    threads: 'https://threads.net/@yebazug'
  },
  payments: {
    mtnCode: 'YEBAZ-MTN (Set in Admin)',
    mtnName: 'Yebaz Menswear',
    airtelCode: 'YEBAZ-AIRTEL (Set in Admin)',
    airtelName: 'Yebaz Menswear',
    cardPickupNote: 'Pay by card or cash directly when picking up at Kooki Tower, Shop 417.'
  },
  deliveryZones: [
    {
      id: 'pickup',
      name: 'In-Store Pickup — Kooki Tower, Level 4, Shop 417',
      eta: 'Ready in 1–2 hours',
      feeUgx: 0,
      freeOverUgx: null,
      isDefault: true
    },
    {
      id: 'kampala',
      name: 'Kampala Central & Suburbs',
      eta: 'Same-day delivery',
      feeUgx: 10000,
      freeOverUgx: 150000
    },
    {
      id: 'greater',
      name: 'Wakiso / Mukono / Entebbe Road',
      eta: 'Next-day delivery',
      feeUgx: 18000,
      freeOverUgx: null
    },
    {
      id: 'upcountry',
      name: 'Upcountry Bus / Courier',
      eta: '1–3 business days',
      feeUgx: 25000,
      freeOverUgx: null
    }
  ],
  promoCodes: [
    {
      code: 'YEBAZ10',
      discountPercent: 10,
      minOrderUgx: 100000,
      active: true,
      label: '10% off orders over UGX 100,000'
    },
    {
      code: 'KOOKI15',
      discountPercent: 15,
      minOrderUgx: 250000,
      active: true,
      label: '15% off orders over UGX 250,000'
    }
  ],
  heroSlides: [
    {
      id: 'slide-1',
      eyebrow: 'NEW SEASON · KAMPALA',
      title: 'Sharp Everyday Style, Built for Men.',
      subtitle:
        'Modern casual, smart-casual, and streetwear curated at Kooki Tower, Level 4, Shop 417.',
      primaryCtaLabel: 'Shop Collection',
      primaryCtaLink: '/shop',
      secondaryCtaLabel: 'Visit Showroom',
      secondaryCtaLink: '/contact',
      image: '/images/brand/ceo-hero.png'
    },
    {
      id: 'slide-2',
      eyebrow: 'OUTERWEAR DROP',
      title: 'Clean White Denim & Smart Layers.',
      subtitle:
        'Structured jackets, wide-stripe quarter-zips, and cable-knit vests built for Kampala evenings.',
      primaryCtaLabel: 'Explore Jackets',
      primaryCtaLink: '/shop?category=Sweaters%20%26%20Jackets',
      secondaryCtaLabel: 'View New Arrivals',
      secondaryCtaLink: '/shop?sort=newest',
      image: '/images/featured/ybz-new-25.jpg'
    },
    {
      id: 'slide-3',
      eyebrow: 'SIGNATURE SHIRTS',
      title: 'Crisp Fits From Desk to Dinner.',
      subtitle:
        'Mandarin color-block shirts, breathable pure linen, and classic oxfords in S–XXL.',
      primaryCtaLabel: 'Shop Shirts',
      primaryCtaLink: '/shop?category=Shirts',
      secondaryCtaLabel: 'Top Selling',
      secondaryCtaLink: '/shop?sort=featured',
      image: '/images/featured/ybz-new-15.jpg'
    },
    {
      id: 'slide-4',
      eyebrow: 'STREETWEAR ESSENTIALS',
      title: 'Bold Stripes & Elevated Knitwear.',
      subtitle:
        'Monochrome quarter-zips, cargo joggers, and crisp essentials ready to wear daily.',
      primaryCtaLabel: 'Shop Collection',
      primaryCtaLink: '/shop?sort=newest',
      secondaryCtaLabel: 'Shop Bottoms',
      secondaryCtaLink: '/shop?category=Bottoms',
      image: '/images/featured/ybz-new-11.jpg'
    },
    {
      id: 'slide-5',
      eyebrow: 'FOUNDER PICK · YEBAZ',
      title: 'Clean Knit Polos & Everyday Tees.',
      subtitle:
        'Handpicked staples worn and curated by the Yebaz team at Kooki Tower Shop 417.',
      primaryCtaLabel: 'Shop Polos & Tees',
      primaryCtaLink: '/shop?category=Polos%20%26%20Tees',
      secondaryCtaLabel: 'Our Story',
      secondaryCtaLink: '/about',
      image: '/images/brand/ceo-knit-polo.png'
    }
  ],
  promoBanners: [
    {
      id: 'promo-1',
      eyebrow: 'SMART-CASUAL',
      title: 'Shirt Rotation',
      description: 'Pure linen, oxfords, and standout mandarin collars for everyday versatility.',
      ctaLabel: 'Shop Shirts',
      ctaLink: '/shop?category=Shirts',
      image: '/images/featured/ybz-new-16.jpg'
    },
    {
      id: 'promo-2',
      eyebrow: 'OUTERWEAR',
      title: 'Denim & Quarter-Zips',
      description: 'Structured white denim jackets and wide-stripe pullovers made to stand out.',
      ctaLabel: 'Shop Outerwear',
      ctaLink: '/shop?category=Sweaters%20%26%20Jackets',
      image: '/images/featured/ybz-new-12.jpg'
    },
    {
      id: 'promo-3',
      eyebrow: 'BOTTOMS',
      title: 'Cargos & Essentials',
      description: 'Olive cargo joggers, acid-wash jeans, and clean twill shorts.',
      ctaLabel: 'Shop Bottoms',
      ctaLink: '/shop?category=Bottoms',
      image: '/images/featured/ybz-new-02.jpg'
    }
  ],
  about: {
    headline: "Modern Menswear Built for Kampala's Pace.",
    story:
      'Yebaz is an independent men’s clothing destination located at Kooki Tower (opposite CPS), Level 4, Shop 417 in the heart of Kampala. We focus strictly on clean casual, smart-casual, and streetwear—no stiff formality, just well-made shirts, heavyweight tees, knitwear, crisp bottoms, versatile footwear, and everyday accessories.',
    mission:
      'To give Ugandan men straightforward access to dependable fits, honest UGX pricing, fast Kampala delivery, and direct human support—both online and in-store.',
    showroomImagePrimary: '/images/brand/ceo-black-tee.png',
    showroomImageSecondary: '/images/brand/ceo-knit-polo.png'
  }
};

export default defaultSettings;
