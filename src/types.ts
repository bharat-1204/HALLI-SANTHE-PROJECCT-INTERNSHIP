export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  artisanId: string;
  artisanName: string;
  createdAt: any; // Firestore Timestamp
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'artisan' | 'buyer';
  name: string;
}

export interface CartItem extends Product {
  quantity: number;
}
