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
      image: '/images/shirts/ybz-sh-01.jpg'
    },
    {
      id: 'slide-2',
      eyebrow: 'SHIRTS & LINEN',
      title: 'Crisp Fits From Desk to Dinner.',
      subtitle:
        'Breathable linen camp-collars, oxford button-downs, and textured long-sleeve checks.',
      primaryCtaLabel: 'Explore Shirts',
      primaryCtaLink: '/shop?category=Shirts',
      secondaryCtaLabel: 'View New Arrivals',
      secondaryCtaLink: '/shop?sort=newest',
      image: '/images/shirts/ybz-sh-03.jpg'
    },
    {
      id: 'slide-3',
      eyebrow: 'POLOS & TEES',
      title: 'Heavyweight Tees & Clean Stripes.',
      subtitle:
        'Effortless everyday staples cut for comfort, structure, and clean layering.',
      primaryCtaLabel: 'Shop Polos & Tees',
      primaryCtaLink: '/shop?category=Polos%20%26%20Tees',
      secondaryCtaLabel: 'Top Selling',
      secondaryCtaLink: '/shop?sort=featured',
      image: '/images/polos-tees/ybz-pt-01.jpg'
    },
    {
      id: 'slide-4',
      eyebrow: 'FOOTWEAR DROP',
      title: 'Loafers & Runners That Anchor the Fit.',
      subtitle:
        'Pebbled leather penny loafers, derby shoes, and suede runner sneakers in EU 40–45.',
      primaryCtaLabel: 'Shop Footwear',
      primaryCtaLink: '/shop?category=Footwear',
      secondaryCtaLabel: 'Size Guide',
      secondaryCtaLink: '/shop?category=Footwear',
      image: '/images/footwear/ybz-fw-01.jpg'
    },
    {
      id: 'slide-5',
      eyebrow: 'OUTERWEAR & ACCESSORIES',
      title: 'Finish Every Look With Intention.',
      subtitle:
        'Lightweight jackets, knitwear, belts, and everyday accessories ready for Kampala.',
      primaryCtaLabel: 'Browse Accessories',
      primaryCtaLink: '/shop?category=Accessories',
      secondaryCtaLabel: 'Shop Outerwear',
      secondaryCtaLink: '/shop?category=Sweaters%20%26%20Jackets',
      image: '/images/sweaters-jackets/ybz-sj-01.jpg'
    }
  ],
  promoBanners: [
    {
      id: 'promo-1',
      eyebrow: 'SMART-CASUAL',
      title: 'Shirt Rotation',
      description: 'Linen blends, oxfords, and modern checks built for everyday versatility.',
      ctaLabel: 'Shop Shirts',
      ctaLink: '/shop?category=Shirts',
      image: '/images/shirts/ybz-sh-05.jpg'
    },
    {
      id: 'promo-2',
      eyebrow: 'STREETWEAR',
      title: 'Polos & Tees',
      description: 'Clean graphic and striped crew necks designed for effortless off-duty fits.',
      ctaLabel: 'Shop Tees',
      ctaLink: '/shop?category=Polos%20%26%20Tees',
      image: '/images/polos-tees/ybz-pt-03.jpg'
    },
    {
      id: 'promo-3',
      eyebrow: 'FOOTWEAR',
      title: 'Step Up Daily',
      description: 'From pebbled penny loafers to sleek leather and suede runners.',
      ctaLabel: 'Shop Shoes',
      ctaLink: '/shop?category=Footwear',
      image: '/images/footwear/ybz-fw-02.jpg'
    }
  ],
  about: {
    headline: "Modern Menswear Built for Kampala's Pace.",
    story:
      'Yebaz is an independent men’s clothing destination located at Kooki Tower (opposite CPS), Level 4, Shop 417 in the heart of Kampala. We focus strictly on clean casual, smart-casual, and streetwear—no stiff formality, just well-made shirts, heavyweight tees, knitwear, crisp bottoms, versatile footwear, and everyday accessories.',
    mission:
      'To give Ugandan men straightforward access to dependable fits, honest UGX pricing, fast Kampala delivery, and direct human support—both online and in-store.',
    showroomImagePrimary: '/images/shirts/ybz-sh-02.jpg',
    showroomImageSecondary: '/images/footwear/ybz-fw-04.jpg'
  }
};

export default defaultSettings;
