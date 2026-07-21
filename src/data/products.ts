import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    title: 'Echo Dot (5th Gen) | Smart speaker with Alexa and deeper sound',
    description: 'Our best-sounding Echo Dot yet - Enjoy an improved audio experience compared to any previous Echo Dot with Alexa for clearer vocals, deeper bass and vibrant sound in any room.',
    price: 49.99,
    originalPrice: 59.99,
    image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&q=80&w=600',
    additionalImages: [
      'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.7,
    reviewsCount: 14820,
    category: 'Electronics',
    stock: 45,
    featured: true,
    primeEligible: true,
    brand: 'Amazon',
    colors: ['Charcoal', 'Deep Sea Blue', 'Glacier White'],
    specs: [
      { name: 'Audio', value: '1.73” front-firing speaker' },
      { name: 'Connectivity', value: 'Dual-band Wi-Fi & Bluetooth' },
      { name: 'Smart Home Protocol', value: 'Matter, Zigbee, Sidewalk' },
      { name: 'Language', value: 'English, Spanish' },
      { name: 'Dimensions', value: '3.9” x 3.9” x 3.5”' }
    ]
  },
  {
    id: 'prod-2',
    title: 'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
    description: 'The WH-1000XM5 headphones rewrite the rules for distraction-free listening. Two processors control 8 microphones for unprecedented noise canceling and exceptional call quality.',
    price: 348.00,
    originalPrice: 399.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    additionalImages: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.8,
    reviewsCount: 3824,
    category: 'Electronics',
    stock: 12,
    featured: true,
    primeEligible: true,
    brand: 'Sony',
    colors: ['Black', 'Silver', 'Midnight Blue'],
    specs: [
      { name: 'Battery Life', value: 'Up to 30 hours' },
      { name: 'Charging', value: 'USB-C quick charge (3 min for 3 hours)' },
      { name: 'Microphones', value: '8 Mics total for ANC & Voice' },
      { name: 'Bluetooth', value: 'Version 5.2' },
      { name: 'Weight', value: '250g' }
    ]
  },
  {
    id: 'prod-3',
    title: 'Apple iPhone 15 Pro, 128GB, Natural Titanium',
    description: 'Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action button, and a super-powerful iPhone camera system.',
    price: 999.00,
    image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=600',
    additionalImages: [
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.6,
    reviewsCount: 924,
    category: 'Electronics',
    stock: 8,
    featured: true,
    primeEligible: true,
    brand: 'Apple',
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
    specs: [
      { name: 'Display', value: '6.1-inch Super Retina XDR OLED' },
      { name: 'Processor', value: 'A17 Pro chip with 6-core GPU' },
      { name: 'Main Camera', value: '48MP Main | Ultra Wide | Telephoto' },
      { name: 'Connector', value: 'USB-C (supports USB 3)' },
      { name: 'Weight', value: '187g' }
    ]
  },
  {
    id: 'prod-4',
    title: 'Minimalist Premium Leather Men Wallet - RFID Blocking, Slim Bi-fold',
    description: 'Handcrafted from full-grain leather, this ultra-slim bifold wallet combines durability, sleek design, and active RFID blocking technology to safeguard your identity and cards.',
    price: 24.99,
    originalPrice: 35.00,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600',
    additionalImages: [
      'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.5,
    reviewsCount: 1205,
    category: 'Fashion',
    stock: 120,
    featured: false,
    primeEligible: true,
    brand: 'CraftLux',
    colors: ['Tan Brown', 'Classic Black', 'Vintage Cognac'],
    specs: [
      { name: 'Material', value: '100% Full Grain Cowhide Leather' },
      { name: 'Capacity', value: '8 Card Slots, 1 ID Window, 2 Bill Compartments' },
      { name: 'RFID Blocker', value: 'Yes, certified 13.56 MHz frequency' },
      { name: 'Dimensions', value: '4.2” x 3.1” x 0.4”' }
    ]
  },
  {
    id: 'prod-5',
    title: 'Original Canvas Vintage Unisex Travel Backpack with Laptop Sleeve',
    description: 'Perfect for weekend trips or daily commutes, this heavy-duty canvas backpack features genuine leather straps, padded shoulder pads, and multiple security pockets.',
    price: 45.99,
    originalPrice: 65.00,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600',
    rating: 4.4,
    reviewsCount: 542,
    category: 'Fashion',
    stock: 60,
    featured: true,
    primeEligible: true,
    brand: 'WindRover',
    colors: ['Army Green', 'Khaki', 'Charcoal Gray'],
    specs: [
      { name: 'Capacity', value: '25 Liters' },
      { name: 'Laptop Compatibility', value: 'Up to 15.6” laptops' },
      { name: 'Material', value: 'Water-resistant waxed canvas & cow leather' },
      { name: 'Pockets', value: '1 Main, 2 side, 1 front zipper, 2 internal' }
    ]
  },
  {
    id: 'prod-7',
    title: 'Modern Abstract Geometric Accent Throw Pillow Covers - Set of 4',
    description: 'Transform your living room space instantly with these thick linen-blend decorative covers. Designed with concealed premium zippers and modern mid-century prints.',
    price: 18.99,
    originalPrice: 24.99,
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&q=80&w=600',
    rating: 4.3,
    reviewsCount: 1650,
    category: 'Home & Kitchen',
    stock: 250,
    featured: false,
    primeEligible: true,
    brand: 'ModuDecor',
    colors: ['Mustard & Grey', 'Teal & Navy', 'Terracotta & Beige'],
    sizes: ['18x18 inches', '20x20 inches'],
    specs: [
      { name: 'Material', value: 'Thick organic cotton linen-blend' },
      { name: 'Closure Type', value: 'Hidden zipper' },
      { name: 'Care Instructions', value: 'Machine wash cold, lay flat to dry' }
    ]
  },
  {
    id: 'prod-8',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones',
    description: 'No matter your goals, Atomic Habits offers a proven framework for improving--every day. James Clear, one of the world\'s leading experts on habit formation, reveals practical strategies.',
    price: 14.39,
    originalPrice: 27.00,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
    rating: 4.9,
    reviewsCount: 125900,
    category: 'Books & Media',
    stock: 300,
    featured: true,
    primeEligible: true,
    brand: 'Penguin Publishing',
    specs: [
      { name: 'Author', value: 'James Clear' },
      { name: 'Format', value: 'Hardcover, Kindle, Audiobook' },
      { name: 'Language', value: 'English' },
      { name: 'Page Count', value: '320 pages' },
      { name: 'Dimensions', value: '6.1” x 1.1” x 9.1”' }
    ]
  },
  {
    id: 'prod-9',
    title: 'Designing Data-Intensive Applications: The Big Ideas Behind Reliable Systems',
    description: 'Want to understand how database engines work under the hood? Want to design web applications that are highly scalable, robust, and easy to maintain? Martin Kleppmann walks you through the trade-offs.',
    price: 36.50,
    originalPrice: 49.99,
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=600',
    rating: 4.8,
    reviewsCount: 4310,
    category: 'Books & Media',
    stock: 45,
    featured: true,
    primeEligible: true,
    brand: "O'Reilly Media",
    specs: [
      { name: 'Author', value: 'Martin Kleppmann' },
      { name: 'Format', value: 'Paperback, Kindle' },
      { name: 'Language', value: 'English' },
      { name: 'Page Count', value: '611 pages' }
    ]
  },
  {
    id: 'prod-10',
    title: 'Organic Vitamin C Glow Serum for Face with Hyaluronic Acid & Vitamin E',
    description: 'Achieve radiant, glowing skin with our dermatologist-tested Vitamin C serum. Designed to target dark spots, uneven texture, and fine lines while locking in intense hydration.',
    price: 19.99,
    originalPrice: 29.99,
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=600',
    rating: 4.6,
    reviewsCount: 5210,
    category: 'Beauty & Personal Care',
    stock: 95,
    featured: false,
    primeEligible: true,
    brand: 'DermaGlow',
    specs: [
      { name: 'Skin Type', value: 'All (Sensitive friendly)' },
      { name: 'Active Ingredients', value: '20% Vitamin C, Botanical Hyaluronic Acid, Vitamin E' },
      { name: 'Volume', value: '1 fl oz (30ml)' },
      { name: 'Cruelty-Free', value: 'Yes' }
    ]
  }
];
