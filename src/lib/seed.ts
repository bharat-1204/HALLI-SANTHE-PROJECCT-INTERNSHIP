import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase';

const MOCK_PRODUCTS = [
  {
    name: "Golden Handloom Saree",
    price: 4500,
    category: "Textiles",
    imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_1",
    artisanName: "Lakshmi Weaver",
  },
  {
    name: "Terracotta Horse Figurine",
    price: 850,
    category: "Pottery",
    imageUrl: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_2",
    artisanName: "Arjun Potter",
  },
  {
    name: "Hand-ground Turmeric",
    price: 250,
    category: "Spices",
    imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_3",
    artisanName: "Radha's Spices",
  },
  {
    name: "Antique Silver Jhumkas",
    price: 1200,
    category: "Jewelry",
    imageUrl: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_1",
    artisanName: "Lakshmi Weaver",
  },
  {
    name: "Hand-woven Bamboo Basket",
    price: 450,
    category: "Art",
    imageUrl: "https://images.unsplash.com/photo-1590422443831-7e78680696eb?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_4",
    artisanName: "Kiran Crafts",
  },
  {
    name: "Farm Fresh Alphonso Mangoes",
    price: 1200,
    category: "Produce",
    imageUrl: "https://images.unsplash.com/photo-1553279761-07707e7784ca?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_6",
    artisanName: "Krishi Farms",
  },
  {
    name: "Organic Baby Spinach",
    price: 45,
    category: "Produce",
    imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_6",
    artisanName: "Krishi Farms",
  },
  {
    name: "Premium Kashmiri Walnut Kernels",
    price: 1400,
    category: "Groceries",
    imageUrl: "https://images.unsplash.com/photo-1585238341267-1cfda217112e?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_7",
    artisanName: "Himalayan Harvest",
  },
  {
    name: "Fresh Catch Rohu Fish",
    price: 350,
    category: "Meat & Fish",
    imageUrl: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_8",
    artisanName: "Fisherman's Wharf",
  },
  {
    name: "Free Range Country Chicken",
    price: 450,
    category: "Meat & Fish",
    imageUrl: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_9",
    artisanName: "Village Poultry",
  },
  {
    name: "Red Winter Carrots",
    price: 60,
    category: "Produce",
    imageUrl: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_6",
    artisanName: "Krishi Farms",
  },
  {
    name: "Pure A2 Desi Cow Milk",
    price: 90,
    category: "Produce",
    imageUrl: "https://images.unsplash.com/photo-1550583724-125581cc2a72?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_11",
    artisanName: "Gokul Dairy",
  },
  {
    name: "Premium Mamra Almonds",
    price: 1800,
    category: "Groceries",
    imageUrl: "https://images.unsplash.com/photo-1508817628294-5a453fa658fb?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_7",
    artisanName: "Himalayan Harvest",
  },
  {
    name: "Tender Goat Meat (Curry Cut)",
    price: 750,
    category: "Meat & Fish",
    imageUrl: "https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_9",
    artisanName: "Village Poultry",
  },
  {
    name: "Pure Bilona Cow Ghee",
    price: 1100,
    category: "Groceries",
    imageUrl: "https://images.unsplash.com/photo-1589927986089-35812388d1f4?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_11",
    artisanName: "Gokul Dairy",
  },
  {
    name: "Artisanal Sourdough Bread",
    price: 180,
    category: "Groceries",
    imageUrl: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_12",
    artisanName: "The Local Bakery",
  },
  {
    name: "Organic Farm Eggs (Dozen)",
    price: 120,
    category: "Produce",
    imageUrl: "https://images.unsplash.com/photo-1582722134903-b02c5de7df9c?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_6",
    artisanName: "Krishi Farms",
  },
  {
    name: "Cold-Pressed Groundnut Oil",
    price: 450,
    category: "Groceries",
    imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_10",
    artisanName: "Annapurna Grains",
  },
  {
    name: "Grade-A Green Cardamom",
    price: 350,
    category: "Spices",
    imageUrl: "https://images.unsplash.com/photo-1599330154284-82a932204481?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_3",
    artisanName: "Radha's Spices",
  },
  {
    name: "Traditional Brass Filter Coffee Maker",
    price: 1450,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1544350353-80970b519e99?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_13",
    artisanName: "Modern Metals",
  },
  {
    name: "Bluetooth Bamboo Speaker",
    price: 3200,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_13",
    artisanName: "Modern Metals",
  },
  {
    name: "Pure Lakadong Turmeric Powder",
    price: 450,
    category: "Spices",
    imageUrl: "https://images.unsplash.com/photo-1615485290382-441e4d0c9cb5?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_3",
    artisanName: "Radha's Spices",
  },
  {
    name: "Silk Banarasi Scarf",
    price: 2400,
    category: "Textiles",
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_1",
    artisanName: "Lakshmi Weaver",
  },
  {
    name: "Jaipur Blue Pottery Vase",
    price: 1850,
    category: "Pottery",
    imageUrl: "https://images.unsplash.com/photo-1612196808214-b7e239e5f6b7?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_2",
    artisanName: "Manoj Kumhar",
  },
  {
    name: "Silver Filigree Earrings",
    price: 3800,
    category: "Jewelry",
    imageUrl: "https://images.unsplash.com/photo-1535633302703-9420414421b1?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_14",
    artisanName: "Rajat Crafts",
  },
  {
    name: "Terracotta Statement Necklace",
    price: 1200,
    category: "Jewelry",
    imageUrl: "https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?q=80&w=800&auto=format&fit=crop",
    artisanId: "mock_artisan_2",
    artisanName: "Manoj Kumhar",
  }
];

export async function seedMarketplace(artisanProfile: { uid: string, name: string }) {
  try {
    const productsCol = collection(db, 'products');
    const snapshot = await getDocs(productsCol);
    
    // If we have very few products, it's likely an unseeded or partially seeded state
    if (snapshot.size < 5) {
      console.log("Seeding marketplace with treasures...");
      for (const product of MOCK_PRODUCTS) {
        // Check if this product already exists by name to avoid duplicates
        const exists = snapshot.docs.some(doc => doc.data().name === product.name);
        if (!exists) {
          await addDoc(productsCol, {
            ...product,
            artisanId: artisanProfile.uid,
            artisanName: artisanProfile.name,
            createdAt: serverTimestamp()
          });
        }
      }
      console.log("Seed complete!");
    }
  } catch (error) {
    console.warn("Seed skipped: ", error);
  }
}
