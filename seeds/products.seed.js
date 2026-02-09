require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");

// Realistic demo catalog (images via Unsplash hotlinks).
// IMPORTANT: seed categories first (seeds/categories.seed.js).

const products = [
  {
    name: "Apple iPhone 15 (128GB)",
    brand: "Apple",
    price: 469990,
    stockQuantity: 8,
    isAvailable: true,
    categorySlug: "smartphones",
    imageUrl: "https://source.unsplash.com/UOSZOyGAkMo/1200x900",
    description: "OLED display, fast chip and a great camera for photos and video.",
    specifications: {
      year: 2025,
      display: "6.1\" OLED",
      resolution: "2556×1179",
      matrix: "OLED",
      colors: ["Blue", "Black", "White"],
      storageOptions: ["128 GB", "256 GB", "512 GB"],
      camera: "48 MP",
      connectivity: "5G"
    }
  },
  {
    name: "Samsung Galaxy S24 (256GB)",
    brand: "Samsung",
    price: 489990,
    stockQuantity: 10,
    isAvailable: true,
    categorySlug: "smartphones",
    imageUrl: "https://source.unsplash.com/tXBXrc-6LuQ/1200x900",
    description: "Samsung flagship with a fast AMOLED display and strong camera.",
    specifications: {
      year: 2024,
      display: "6.2\" AMOLED 120Hz",
      resolution: "2340×1080",
      matrix: "AMOLED",
      colors: ["Gray", "Violet", "Green"],
      storageOptions: ["128 GB", "256 GB"],
      camera: "50 MP",
      connectivity: "5G"
    }
  },
  {
    name: "Xiaomi 14 (256GB)",
    brand: "Xiaomi",
    price: 379990,
    stockQuantity: 12,
    isAvailable: true,
    categorySlug: "smartphones",
    imageUrl: "https://source.unsplash.com/UOSZOyGAkMo/1200x900?sig=2",
    description: "Compact flagship with a 120Hz display and high performance.",
    specifications: {
      year: 2024,
      display: "6.36\" OLED 120Hz",
      resolution: "2670×1200",
      matrix: "OLED",
      colors: ["Black", "Green"],
      storageOptions: ["256 GB", "512 GB"],
      camera: "50 MP",
      connectivity: "5G"
    }
  },
  {
    name: "Google Pixel 8 (128GB)",
    brand: "Google",
    price: 349990,
    stockQuantity: 7,
    isAvailable: true,
    categorySlug: "smartphones",
    imageUrl: "https://source.unsplash.com/UOSZOyGAkMo/1200x900?sig=3",
    description: "Excellent camera and clean Android — a great pick for photography.",
    specifications: {
      year: 2023,
      display: "6.2\" OLED 120Hz",
      resolution: "2400×1080",
      matrix: "OLED",
      colors: ["Black", "Rose"],
      storageOptions: ["128 GB"],
      camera: "50 MP",
      connectivity: "5G"
    }
  },

  // Wearables
  {
    name: "Apple Watch Series 9 (45mm)",
    brand: "Apple",
    price: 219990,
    stockQuantity: 9,
    isAvailable: true,
    categorySlug: "wearables",
    imageUrl: "https://source.unsplash.com/1Z2niiBPg5A/1200x900",
    description: "Workouts, notifications and health metrics — on your wrist.",
    specifications: { case: "45mm", water: "50m", sensors: "HR, SpO2", connectivity: "Bluetooth/Wi‑Fi" }
  },
  {
    name: "Samsung Galaxy Watch 6",
    brand: "Samsung",
    price: 189990,
    stockQuantity: 11,
    isAvailable: true,
    categorySlug: "wearables",
    imageUrl: "https://source.unsplash.com/tVV-yJHR-MQ/1200x900",
    description: "Convenient sleep and activity tracking, notifications and sports modes.",
    specifications: { water: "5ATM", sensors: "HR, sleep", connectivity: "Bluetooth/Wi‑Fi" }
  },
  {
    name: "Xiaomi Smart Band 8",
    brand: "Xiaomi",
    price: 24990,
    stockQuantity: 25,
    isAvailable: true,
    categorySlug: "wearables",
    imageUrl: "https://source.unsplash.com/0bWg3v4k7Gk/1200x900",
    description: "Light fitness band: steps, sleep and workouts.",
    specifications: { display: "AMOLED", water: "5ATM", battery: "up to 16 days" }
  },

  // Audio
  {
    name: "Sony WH‑1000XM5",
    brand: "Sony",
    price: 219990,
    stockQuantity: 6,
    isAvailable: true,
    categorySlug: "audio",
    imageUrl: "https://source.unsplash.com/xuioQR0qrHY/1200x900",
    description: "Top-tier ANC and detailed sound for music and work.",
    specifications: { type: "Over‑ear", noiseCancel: "Yes", battery: "up to 30h", connectivity: "Bluetooth" }
  },
  {
    name: "Apple AirPods Pro (2nd gen)",
    brand: "Apple",
    price: 129990,
    stockQuantity: 14,
    isAvailable: true,
    categorySlug: "audio",
    imageUrl: "https://source.unsplash.com/PDX_a_82obo/1200x900",
    description: "Compact TWS earbuds with ANC and a comfortable fit.",
    specifications: { type: "TWS", noiseCancel: "Yes", charging: "MagSafe", connectivity: "Bluetooth" }
  },
  {
    name: "JBL Flip 6",
    brand: "JBL",
    price: 69990,
    stockQuantity: 13,
    isAvailable: true,
    categorySlug: "audio",
    imageUrl: "https://source.unsplash.com/cPgQB-RpQU8/1200x900",
    description: "Portable speaker with punchy bass and IP67 protection.",
    specifications: { power: "30W", water: "IP67", battery: "up to 12h", connectivity: "Bluetooth" }
  },
  {
    name: "Sonos Roam",
    brand: "Sonos",
    price: 89990,
    stockQuantity: 5,
    isAvailable: true,
    categorySlug: "audio",
    imageUrl: "https://source.unsplash.com/D7BNUjAS5zo/1200x900",
    description: "Smart speaker: Wi‑Fi at home, Bluetooth on the go.",
    specifications: { assistants: "Yes", wifi: "Yes", bluetooth: "Yes", battery: "up to 10h" }
  },

  // Tablets & laptops (kept in same category for the demo)
  {
    name: "Apple iPad 10.9 (64GB)",
    brand: "Apple",
    price: 199990,
    stockQuantity: 8,
    isAvailable: true,
    categorySlug: "tablets",
    imageUrl: "https://source.unsplash.com/1GppUFzhT24/1200x900",
    description: "A tablet for study, reading and entertainment with a large display.",
    specifications: { display: "10.9\"", memory: "64GB", connectivity: "Wi‑Fi" }
  },
  {
    name: "Samsung Galaxy Tab S9",
    brand: "Samsung",
    price: 339990,
    stockQuantity: 6,
    isAvailable: true,
    categorySlug: "tablets",
    imageUrl: "https://source.unsplash.com/vm3HWUcDoX8/1200x900",
    description: "Flagship tablet for work, drawing and multimedia.",
    specifications: { display: "AMOLED", pen: "S Pen", water: "IP68", connectivity: "Wi‑Fi" }
  },
  {
    name: "Xiaomi Pad 6",
    brand: "Xiaomi",
    price: 169990,
    stockQuantity: 10,
    isAvailable: true,
    categorySlug: "tablets",
    imageUrl: "https://source.unsplash.com/Ku4hV4Dmows/1200x900",
    description: "A balanced choice for study and content — great value for money.",
    specifications: { display: "11\" 144Hz", memory: "128GB", battery: "8840mAh" }
  },
  {
    name: "MacBook Air 13\" (M2)",
    brand: "Apple",
    price: 599990,
    stockQuantity: 4,
    isAvailable: true,
    categorySlug: "tablets",
    imageUrl: "https://source.unsplash.com/VVhX8WvZ7a0/1200x900",
    description: "Light laptop for study and work with an excellent display and battery life.",
    specifications: { cpu: "Apple M2", ram: "8GB", storage: "256GB SSD", display: "13.6\"" }
  },

  // Accessories
  {
    name: "Logitech MX Master 3S",
    brand: "Logitech",
    price: 59990,
    stockQuantity: 9,
    isAvailable: true,
    categorySlug: "accessories",
    imageUrl: "https://source.unsplash.com/x02zblevcqs/1200x900",
    description: "Ergonomics, precision and quiet clicks — built for productivity.",
    specifications: { dpi: "8000", connectivity: "Bluetooth/USB", features: "Silent clicks" }
  },
  {
    name: "Razer DeathAdder V2",
    brand: "Razer",
    price: 34990,
    stockQuantity: 11,
    isAvailable: true,
    categorySlug: "accessories",
    imageUrl: "https://source.unsplash.com/nbd3ch2ZsLI/1200x900",
    description: "Gaming mouse with a precise sensor and comfortable shape.",
    specifications: { sensor: "Optical", dpi: "20000", weight: "~82g" }
  },
  {
    name: "Keychron K2 Mechanical Keyboard",
    brand: "Keychron",
    price: 54990,
    stockQuantity: 7,
    isAvailable: true,
    categorySlug: "accessories",
    imageUrl: "https://source.unsplash.com/oB48_OfrXlU/1200x900",
    description: "Mechanical keyboard for typing and work: satisfying feel and reliability.",
    specifications: { layout: "75%", switches: "Mechanical", connectivity: "BT/USB‑C" }
  },
  {
    name: "Anker USB‑C Charger 65W",
    brand: "Anker",
    price: 24990,
    stockQuantity: 20,
    isAvailable: true,
    categorySlug: "accessories",
    imageUrl: "https://source.unsplash.com/OJJhibC7cEM/1200x900",
    description: "Compact charger for phone/tablet/laptop (USB‑C).",
    specifications: { power: "65W", ports: "USB‑C", tech: "PD" }
  },
  {
    name: "USB‑C Cable (2m) braided",
    brand: "Baseus",
    price: 4990,
    stockQuantity: 40,
    isAvailable: true,
    categorySlug: "accessories",
    imageUrl: "https://source.unsplash.com/OJJhibC7cEM/1200x900?sig=9",
    description: "Braided cable for charging and data transfer.",
    specifications: { length: "2m", type: "USB‑C", material: "Braided" }
  },

  // Smart home
  {
    name: "Smart LED Bulb (E27) RGB",
    brand: "Philips",
    price: 12990,
    stockQuantity: 18,
    isAvailable: true,
    categorySlug: "smart-home",
    imageUrl: "https://source.unsplash.com/VVgwHjNHuT8/1200x900",
    description: "Smart bulb: control brightness and color from the app.",
    specifications: { socket: "E27", colors: "RGB", control: "App/Voice" }
  },
  {
    name: "Smart Plug Wi‑Fi",
    brand: "TP‑Link",
    price: 10990,
    stockQuantity: 22,
    isAvailable: true,
    categorySlug: "smart-home",
    imageUrl: "https://source.unsplash.com/jlNOLJNjijo/1200x900",
    description: "Smart plug: timers, schedules and remote control.",
    specifications: { wifi: "2.4GHz", voice: "Alexa/Google", maxLoad: "~16A" }
  }
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const categories = await Category.find();
  const bySlug = new Map(categories.map((c) => [String(c.slug), c]));

  // Clear only products so your users/orders can remain if needed.
  await Product.deleteMany();

  const docs = products.map((p) => {
    const cat = bySlug.get(String(p.categorySlug));
    if (!cat) {
      throw new Error(`Unknown category slug in seed: ${p.categorySlug}`);
    }
    const { categorySlug, ...rest } = p;
    return { ...rest, categoryId: cat._id, reviews: [] };
  });

  await Product.insertMany(docs);
  console.log(`Products seeded: ${docs.length}`);
  process.exit();
})();
