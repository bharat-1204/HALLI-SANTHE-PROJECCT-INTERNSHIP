import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  getDoc, 
  doc, 
  setDoc,
  orderBy
} from 'firebase/firestore';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { db, auth } from './firebase';
import { Product, UserProfile, CartItem } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Store, 
  Plus, 
  Minus,
  X,
  CheckCircle,
  Search, 
  User as UserIcon, 
  LogOut, 
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Zap,
  ShoppingCart,
  Trash2,
  Heart
} from 'lucide-react';
import { getSmartSearchSuggestions, getProductRecommendations } from './lib/gemini';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
}

// --- Components ---

const Logo = ({ className = "", size = "md", onClick }: { className?: string, size?: 'sm' | 'md' | 'lg', onClick?: () => void }) => {
  const sizes = {
    sm: "size-8",
    md: "size-10",
    lg: "size-16"
  };
  
  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl"
  };

  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-3 cursor-pointer group ${className}`}
    >
      <div className={`relative ${sizes[size]}`}>
        <svg viewBox="0 0 40 40" className="size-full overflow-visible">
          <circle cx="20" cy="20" r="19" className="fill-white stroke-market-olive/10 stroke-1" />
          {/* Abstract S woven strand representing the marketplace and craftsmanship */}
          <motion.path
            d="M12 12C12 12 18 8 24 12C30 16 30 24 24 28C18 32 12 28 12 28"
            stroke="var(--color-market-terracotta)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
          <motion.path
            d="M28 28C28 28 22 32 16 28C10 24 10 16 16 12C22 8 28 12 28 12"
            stroke="var(--color-market-olive)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
          />
          <motion.circle 
            cx="20" cy="20" r="3" 
            className="fill-market-saffron"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </svg>
      </div>
      <span className={`serif font-black tracking-tighter text-market-ink group-hover:text-market-terracotta transition-colors ${textSizes[size]}`}>
        SANTHE
      </span>
    </div>
  );
};

const CheckoutModal = ({ items, isOpen, onClose, onComplete }: { 
  items: CartItem[], 
  isOpen: boolean, 
  onClose: () => void,
  onComplete: () => void
}) => {
  const [isOrdering, setIsOrdering] = useState(false);

  if (!isOpen) return null;

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    setIsOrdering(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsOrdering(false);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-market-ink/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl relative"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-market-bg transition-colors"
        >
          <X className="size-6 text-market-olive/40" />
        </button>

        <div className="p-10">
          <h3 className="serif text-3xl font-bold mb-2">Finalize Order</h3>
          <p className="text-market-olive/60 mb-8 font-medium">Securing your selections from local artisans.</p>

          <div className="max-h-60 overflow-y-auto space-y-4 mb-8 pr-2">
            {items.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-4 bg-market-bg/50 rounded-2xl border border-market-olive/5">
                <img 
                  src={item.imageUrl} 
                  className="size-14 rounded-xl object-cover shadow-sm" 
                  alt={item.name}
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{item.name}</p>
                  <p className="text-xs text-market-olive/60">{item.quantity} x ₹{item.price.toLocaleString()}</p>
                </div>
                <p className="font-serif font-bold text-market-terracotta">₹{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="space-y-6 pt-6 border-t border-market-olive/5">
            <div className="flex justify-between items-center text-2xl font-bold">
              <span>Total Amount</span>
              <span className="text-market-terracotta font-serif text-3xl">₹{total.toLocaleString()}</span>
            </div>
            
            <button 
              disabled={isOrdering || items.length === 0}
              onClick={handlePlaceOrder}
              className="w-full py-5 bg-market-olive text-white rounded-2xl font-bold text-xl shadow-xl shadow-market-olive/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isOrdering ? (
                <>
                  <div className="size-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing Order...
                </>
              ) : (
                <>Confirm Purchase <ChevronRight className="size-6" /></>
              )}
            </button>
            <p className="text-center text-xs text-market-olive/40 italic">
              Artisans will be notified immediately to prepare your items.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const SuccessModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-market-ink/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-sm rounded-[3rem] p-12 text-center shadow-2xl"
      >
        <div className="size-24 bg-market-saffron/20 text-market-terracotta rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle className="size-12" />
        </div>
        <h3 className="serif text-3xl font-bold mb-4">Reservation Sent!</h3>
        <p className="text-market-olive/60 mb-10 leading-relaxed">
          The artisan has been notified. They will contact you shortly to confirm pickup or delivery details.
        </p>
        <button 
          onClick={onClose}
          className="w-full py-4 bg-market-olive text-white rounded-2xl font-bold shadow-xl shadow-market-olive/20 transition-all hover:scale-[1.02]"
        >
          Return to Santhe
        </button>
      </motion.div>
    </div>
  );
};

const CartModal = ({ 
  isOpen, 
  onClose, 
  cart, 
  onUpdateQuantity, 
  onRemove, 
  onCheckout 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  cart: CartItem[], 
  onUpdateQuantity: (id: string, delta: number) => void,
  onRemove: (id: string) => void,
  onCheckout: () => void
}) => {
  if (!isOpen) return null;

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-end bg-market-ink/60 backdrop-blur-md">
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        className="bg-market-bg w-full max-w-md h-full shadow-2xl flex flex-col"
      >
        <div className="p-8 border-b border-market-olive/10 flex items-center justify-between">
          <h3 className="serif text-2xl font-bold">Your Cart</h3>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white transition-colors"
          >
            <X className="size-6 text-market-olive/40" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {cart.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="size-16 text-market-olive/10 mx-auto mb-6" />
              <p className="text-market-olive/40 font-medium">Your cart is empty.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-4 p-4 bg-white rounded-3xl border border-market-olive/5">
                <img 
                  src={item.imageUrl} 
                  className="size-20 rounded-2xl object-cover shadow-sm" 
                  alt={item.name} 
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold truncate">{item.name}</p>
                  <p className="text-market-terracotta font-serif">₹{item.price.toLocaleString()}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="size-8 rounded-full border border-market-olive/10 flex items-center justify-center hover:bg-market-bg transition-all"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="font-bold w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="size-8 rounded-full border border-market-olive/10 flex items-center justify-center hover:bg-market-bg transition-all"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <button 
                      onClick={() => onRemove(item.id)}
                      className="p-2 text-market-olive/40 hover:text-market-terracotta transition-colors"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-8 bg-white border-t border-market-olive/10 space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-market-olive/60 font-medium">Subtotal</span>
              <span className="text-2xl font-bold serif text-market-terracotta">₹{total.toLocaleString()}</span>
            </div>
            <button 
              onClick={onCheckout}
              className="w-full py-5 bg-market-olive text-white rounded-2xl font-bold text-xl shadow-xl shadow-market-olive/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              Checkout Now <ChevronRight className="size-6" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

const Navbar = ({ user, profile, cartCount, onLogout, onNavigate, onOpenCart }: { 
  user: FirebaseUser | null, 
  profile: UserProfile | null, 
  cartCount: number,
  onLogout: () => void,
  onNavigate: (screen: string) => void,
  onOpenCart: () => void
}) => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-market-bg/80 backdrop-blur-md border-b border-market-olive/10 px-6 py-4 flex justify-between items-center">
    <Logo onClick={() => onNavigate('home')} />
    
    <div className="flex items-center gap-4">
      {user && (
        <button 
          onClick={onOpenCart}
          className="relative p-2 rounded-full hover:bg-market-olive/5 transition-colors group"
        >
          <ShoppingCart className="size-6 text-market-olive/70 group-hover:text-market-olive" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-market-terracotta text-white text-[10px] font-bold size-5 flex items-center justify-center rounded-full shadow-lg border-2 border-white">
              {cartCount}
            </span>
          )}
        </button>
      )}
      {user ? (
        <>
          {profile?.role === 'artisan' && (
            <button 
              onClick={() => onNavigate('add')}
              className="bg-market-olive text-white p-2 rounded-full hover:bg-market-olive/90 transition-colors"
            >
              <Plus className="size-5" />
            </button>
          )}
          <div className="flex items-center gap-2 group relative cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-market-terracotta/20 flex items-center justify-center border border-market-terracotta/30 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="text-market-terracotta size-5" />
              )}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium leading-none">{profile?.name || 'User'}</p>
              <p className="text-xs text-market-olive/60 mt-1 uppercase tracking-wider">{profile?.role}</p>
            </div>
            
            {/* Dropdown */}
            <div className="absolute top-12 right-0 bg-white border border-market-olive/10 rounded-xl shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <button 
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="size-4" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      ) : (
        <button 
          onClick={() => onNavigate('auth')}
          className="bg-market-olive text-white px-6 py-2 rounded-full font-medium shadow-lg shadow-market-olive/20 hover:scale-105 transition-transform"
        >
          Sign In
        </button>
      )}
    </div>
  </nav>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center p-12 text-center">
    <div className="bg-market-terracotta/10 p-6 rounded-full mb-6">
      <ShoppingBag className="text-market-terracotta size-12" />
    </div>
    <h3 className="serif text-2xl font-semibold mb-2">No products available</h3>
    <p className="text-market-olive/60 max-w-xs">Be the first to bring the marketplace to life by adding local artisanal treasures.</p>
  </div>
);

// --- Artisan Spotlight Component ---
const ArtisanSpotlight = () => {
  const artisans = [
    {
      name: "Ravi Shankar",
      craft: "Master Potter",
      image: "https://images.unsplash.com/photo-1541216970279-affbfdd55aa8?q=80&w=400&auto=format&fit=crop",
      quote: "My wheel has turned for 40 years, and each piece carries the clay of my forest."
    },
    {
      name: "Lakshmi Devi",
      craft: "Handloom Weaver",
      image: "https://images.unsplash.com/photo-1590736962385-d603e83952ba?q=80&w=400&auto=format&fit=crop",
      quote: "Every thread is a story of my ancestors. We weave the patterns of the stars."
    }
  ];

  return (
    <div className="my-24 py-16 bg-white rounded-[4rem] border border-market-olive/5 shadow-xl overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-market-saffron/10 rounded-full blur-3xl -mr-32 -mt-32" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-market-terracotta/10 rounded-full blur-3xl -ml-32 -mb-32" />
      
      <div className="px-8 md:px-16 relative z-10">
        <div className="max-w-2xl mb-12">
          <span className="text-market-terracotta font-black uppercase tracking-[0.2em] text-xs mb-4 block underline decoration-market-saffron underline-offset-8">Featured Artisans</span>
          <h2 className="serif text-5xl font-bold text-market-ink mt-8">Faces of the <span className="italic-serif text-market-terracotta">Santhe</span></h2>
        </div>

        <div className="grid md:grid-cols-2 gap-16">
          {artisans.map((artisan, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex flex-col md:flex-row gap-8 items-center bg-market-bg/30 p-8 rounded-[3rem] border border-white"
            >
              <div className="size-48 shrink-0 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl rotate-3 translate-y-[-20px]">
                <img src={artisan.image} alt={artisan.name} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-4">
                <div className="p-3 bg-white/80 backdrop-blur rounded-2xl border border-white shadow-sm inline-block">
                  <h4 className="font-bold text-2xl serif text-market-ink">{artisan.name}</h4>
                  <p className="text-sm text-market-terracotta font-medium tracking-wide uppercase">{artisan.craft}</p>
                </div>
                <p className="text-market-olive/70 italic leading-relaxed text-lg">"{artisan.quote}"</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  const addToCart = (product: Product) => {
    if (!product || !product.id) return;
    setCart(prev => {
      const items = Array.isArray(prev) ? prev : [];
      const existing = items.find(item => item.id === product.id);
      if (existing) {
        return items.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...items, { ...product, quantity: 1 }];
    });
    setShowCart(true);
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Listen for Auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const profileDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (profileDoc.exists()) {
          setProfile(profileDoc.data() as UserProfile);
        } else {
          // Profile handled in handleLogin logic for new users
        }
        
        // Seed if empty - only once someone is in
        if (profileDoc.exists()) {
          const profileData = profileDoc.data() as UserProfile;
          try {
            const { seedMarketplace } = await import('./lib/seed');
            await seedMarketplace(profileData);
          } catch (e) {
            console.log("Seeding skipped/failed");
          }
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Listen for Products
  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'products');
    });
    return unsubscribe;
  }, []);

  // AI Search Suggestions
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length > 2) {
        const suggestions = await getSmartSearchSuggestions(searchQuery);
        setAiSuggestions(suggestions);
      } else {
        setAiSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // AI Product Recommendations
  useEffect(() => {
    if (products.length > 0 && user && recommendations.length === 0) {
      const fetchRecs = async () => {
        const recData = await getProductRecommendations("handcrafted items for a modern home");
        setRecommendations(recData.recommendations);
      };
      fetchRecs();
    }
  }, [products, user]);

  const handleLogin = async (role: 'artisan' | 'buyer') => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if profile exists
      const profileDoc = await getDoc(doc(db, 'users', user.uid));
      let userProfile: UserProfile;
      
      if (!profileDoc.exists()) {
        userProfile = {
          uid: user.uid,
          email: user.email || '',
          role: role,
          name: user.displayName || 'Anonymous User'
        };
        await setDoc(doc(db, 'users', user.uid), userProfile);
      } else {
        userProfile = profileDoc.data() as UserProfile;
        // If the user explicitly chose a role but it's different, we might want to update it
        // Or if they are testing both roles, let's allow updating for this demo app.
        if (userProfile.role !== role) {
          userProfile.role = role;
          await setDoc(doc(db, 'users', user.uid), userProfile, { merge: true });
        }
      }
      
      setProfile(userProfile);
      
      // Auto-seed if it's an artisan and marketplace is empty
      if (role === 'artisan') {
        try {
          const { seedMarketplace } = await import('./lib/seed');
          await seedMarketplace(userProfile);
        } catch (e) {
          console.log("Seeding failed in login");
        }
      }

      setCurrentScreen('home');
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        alert("Authentication popup was blocked by your browser. Please allow popups for this site to continue.");
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Just ignore if they cancelled
      } else {
        console.error(error);
        alert("Login failed: " + error.message);
      }
    }
  };

  const handleLogout = () => {
    signOut(auth);
    setProfile(null);
    setCurrentScreen('home');
    // Clear user-specific states
    setRecommendations([]);
    setAiSuggestions([]);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen bg-market-bg flex flex-col items-center justify-center gap-6">
      <Logo size="lg" className="animate-pulse" />
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        className="size-12 border-4 border-market-olive border-t-transparent rounded-full opacity-20"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-market-bg text-market-ink selection:bg-market-saffron/30 overflow-x-hidden">
      {currentScreen !== 'auth' && (
        <Navbar 
          user={user} 
          profile={profile} 
          cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
          onLogout={handleLogout} 
          onNavigate={setCurrentScreen} 
          onOpenCart={() => setShowCart(true)}
        />
      )}

      <main className={currentScreen !== 'auth' ? "pt-24 pb-12 px-6 max-w-7xl mx-auto" : "min-h-screen p-0"}>
        <AnimatePresence mode="wait">
          {currentScreen === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Hero */}
              <div className="mb-12 relative overflow-hidden rounded-[2.5rem] bg-market-olive/90 p-8 md:p-16 text-white shadow-2xl">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-0">
                  <img 
                    src="https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=2000&auto=format&fit=crop" 
                    alt="Marketplace Background" 
                    className="w-full h-full object-cover opacity-30 grayscale mix-blend-overlay"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-market-olive/80 to-market-terracotta/40" />
                </div>

                <div className="relative z-10">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-market-saffron/20 border border-market-saffron/30 text-market-saffron text-xs font-bold uppercase tracking-widest mb-6">
                      Hyperlocal Artisan Network
                    </span>
                    <h2 className="serif text-4xl md:text-7xl font-bold mb-6 leading-[1.1]">
                      Preserving Craft, <br />
                      Connecting <span className="italic-serif text-market-saffron">Communities.</span>
                    </h2>
                    <p className="text-xl text-white/80 max-w-xl mb-10 leading-relaxed font-light">
                      A curated digital santhe for the modern world. Buy directly from authentic local artisans and support traditional livelihoods.
                    </p>
                  </motion.div>
                  
                  {/* Smart Search */}
                  <div className="relative max-w-2xl">
                    <div className="flex items-center bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-2 shadow-2xl">
                      <div className="pl-4">
                        <Search className="text-white/40 size-5" />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Search artisanal treasures..."
                        className="flex-1 px-4 py-3 bg-transparent outline-none text-white placeholder:text-white/40"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <div className="hidden md:flex flex-wrap gap-2 pr-4">
                        {aiSuggestions.slice(0, 2).map((s, i) => (
                          <span 
                            key={i}
                            onClick={() => setSearchQuery(s)}
                            className="bg-white/10 text-market-saffron text-xs px-3 py-1.5 rounded-full cursor-pointer hover:bg-white/20 transition-colors flex items-center gap-1 border border-white/10"
                          >
                            <Sparkles className="size-3" /> {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    {aiSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-3 bg-white border border-market-olive/10 rounded-2xl shadow-2xl z-20 overflow-hidden">
                        <div className="p-3 border-b border-market-olive/5 bg-market-saffron/5 flex items-center gap-2">
                          <Zap className="size-4 text-market-terracotta" />
                          <span className="text-xs font-semibold uppercase tracking-wider text-market-terracotta">AI Smart Search</span>
                        </div>
                        {aiSuggestions.map((s, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setSearchQuery(s);
                              setAiSuggestions([]);
                            }}
                            className="w-full text-left px-6 py-4 hover:bg-market-bg transition-colors flex items-center justify-between group border-b border-market-olive/5 last:border-0"
                          >
                            <span className="text-market-olive">{s}</span>
                            <ChevronRight className="size-4 text-market-olive/20 group-hover:text-market-olive/60 group-hover:translate-x-1 transition-all" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              {user && recommendations.length > 0 && products.length > 0 && (
                <div className="mb-16">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-market-saffron/20 rounded-lg">
                      <Sparkles className="text-market-terracotta size-5" />
                    </div>
                    <h3 className="serif text-3xl font-bold">Curated for Your Taste</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {recommendations.map((rec: any, i) => (
                      <motion.div 
                        key={i}
                        whileHover={{ y: -8 }}
                        onClick={() => setSearchQuery(rec.title)}
                        className="bg-white p-8 rounded-[2rem] border border-market-olive/5 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                      >
                        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:scale-110 transition-transform">
                          <Sparkles className="size-12 text-market-terracotta" />
                        </div>
                        <h4 className="font-bold text-market-terracotta text-xl mb-3 pr-8">{rec.title}</h4>
                        <p className="text-market-olive/70 leading-relaxed">{rec.description}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              <ArtisanSpotlight />

              {/* Product Grid */}
              <div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                  <div>
                    <h3 className="serif text-4xl font-bold mb-2">Marketplace</h3>
                    <p className="text-market-olive/60 font-medium">Authenticity at your fingertips.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {['All', 'Produce', 'Meat & Fish', 'Groceries', 'Spices', 'Textiles', 'Pottery', 'Art', 'Jewelry', 'Electronics'].map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setSearchQuery(cat === 'All' ? '' : cat)}
                        className={`text-sm px-6 py-2.5 rounded-full transition-all border whitespace-nowrap ${
                          (cat === 'All' && !searchQuery) || searchQuery === cat 
                          ? 'bg-market-olive text-white border-market-olive shadow-xl shadow-market-olive/20' 
                          : 'bg-white border-market-olive/10 text-market-olive/70 hover:border-market-olive hover:text-market-olive'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <EmptyState />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                    {filteredProducts.map((product) => (
                      <ProductCard 
                        key={product.id} 
                        product={product} 
                        isWishlisted={wishlist.includes(product.id || '')}
                        onWishlist={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id || '');
                        }}
                        onClick={() => {
                          setSelectedProduct(product);
                          setCurrentScreen('details');
                        }} 
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {currentScreen === 'details' && selectedProduct && (
            <motion.div 
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto"
            >
              <button 
                onClick={() => setCurrentScreen('home')}
                className="flex items-center gap-2 text-market-olive/50 hover:text-market-olive mb-12 transition-colors group"
              >
                <ArrowLeft className="size-5 group-hover:-translate-x-1 transition-transform" /> Back to Market
              </button>

              <div className="grid md:grid-cols-2 gap-16">
                <div className="space-y-8">
                  <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white group relative">
                    <img 
                      src={selectedProduct.imageUrl} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                  </div>
                </div>
                
                <div className="py-4">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-market-saffron/10 border border-market-saffron/30 text-market-terracotta text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
                      {selectedProduct.category}
                    </span>
                  </div>
                  <h2 className="serif text-6xl font-bold mb-6 leading-tight">{selectedProduct.name}</h2>
                  <div className="serif text-5xl text-market-terracotta font-medium mb-12 flex items-baseline gap-2">
                    <span className="text-2xl font-sans">₹</span>{selectedProduct.price.toLocaleString()}
                  </div>
                  
                  <div className="p-8 bg-white rounded-[2.5rem] border border-market-olive/5 mb-10 shadow-sm">
                    <div className="flex items-center gap-5">
                      <div className="size-16 bg-market-olive text-white rounded-2xl flex items-center justify-center shadow-lg shadow-market-olive/20 rotate-3">
                        <Store className="size-8" />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-widest text-market-olive/40 font-black mb-1">Master Artisan</p>
                        <p className="font-bold text-2xl serif">{selectedProduct.artisanName}</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xl text-market-olive/70 leading-relaxed mb-12 font-light">
                    Every detail of the <span className="font-semibold text-market-ink">{selectedProduct.name}</span> tells a story 
                    of patience and craft. Direct from our local cooperative, this piece represents the pinnacle of 
                    traditional {selectedProduct.category.toLowerCase()} making.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      onClick={() => addToCart(selectedProduct!)}
                      className="w-full bg-white border-2 border-market-olive text-market-olive py-6 rounded-[2rem] font-bold text-xl hover:bg-market-olive hover:text-white transition-all flex items-center justify-center gap-3"
                    >
                      Add to Cart <ShoppingCart className="size-6" />
                    </button>
                    <button 
                      onClick={() => {
                        addToCart(selectedProduct!);
                        setShowCart(true);
                      }}
                      className="w-full bg-market-olive text-white py-6 rounded-[2rem] font-bold text-xl shadow-2xl shadow-market-olive/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                    >
                      Buy Now <ChevronRight className="size-6" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentScreen === 'add' && profile?.role === 'artisan' && (
            <AddProductFlow onBack={() => setCurrentScreen('home')} artisanProfile={profile} />
          )}

          {currentScreen === 'auth' && (
            <motion.div 
              key="auth"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative min-h-screen grid lg:grid-cols-2"
            >
              {/* Left Side: Immersive Visual */}
              <div className="hidden lg:block relative overflow-hidden bg-market-ink">
                <img 
                  src="https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=2000&auto=format&fit=crop" 
                  alt="Craftsmanship" 
                  className="w-full h-full object-cover opacity-60"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-market-ink via-transparent to-transparent" />
                <div className="absolute bottom-12 left-12 right-12 text-white">
                  <h1 className="serif text-6xl font-bold mb-6">Traditional Craft, <br/>Modern Trade.</h1>
                  <p className="text-xl text-white/70 max-w-md font-light leading-relaxed">
                    Connecting local masters with global appreciators. Join the hyperlocal movement today.
                  </p>
                </div>
              </div>

              {/* Right Side: Auth Logic */}
              <div className="flex flex-col items-center justify-center bg-market-bg p-8 md:p-16">
                <div className="w-full max-w-md">
                  <div className="mb-12 text-center lg:text-left">
                    <div className="bg-market-terracotta text-white size-16 rounded-3xl flex items-center justify-center mb-8 mx-auto lg:mx-0 shadow-2xl shadow-market-terracotta/30 rotate-12">
                      <Store className="size-8" />
                    </div>
                    <h2 className="serif text-5xl font-bold mb-4">Join the Santhe</h2>
                    <p className="text-market-olive/60">Choose your path in our growing community.</p>
                  </div>

                  <div className="grid gap-6">
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLogin('artisan')}
                      className="group flex flex-col items-start p-8 bg-market-olive text-white rounded-[2.5rem] shadow-xl hover:shadow-2xl transition-all text-left relative overflow-hidden"
                    >
                      <div className="relative z-10">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-bold uppercase tracking-widest mb-4">For Creators</span>
                        <h3 className="text-3xl font-bold mb-2 serif">I am an Artisan</h3>
                        <p className="text-white/60 font-light">List your products, manage orders, and reach local buyers directly.</p>
                      </div>
                      <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">
                        <Store className="size-48" />
                      </div>
                    </motion.button>

                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleLogin('buyer')}
                      className="group flex flex-col items-start p-8 bg-white border border-market-olive/10 text-market-ink rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all text-left relative overflow-hidden"
                    >
                      <div className="relative z-10">
                        <span className="inline-block px-3 py-1 rounded-full bg-market-olive/5 text-xs font-bold uppercase tracking-widest mb-4 text-market-olive">For Explorers</span>
                        <h3 className="text-3xl font-bold mb-2 serif">I am a Buyer</h3>
                        <p className="text-market-olive/60 font-light">Discover unique treasures and support your local community craftsmen.</p>
                      </div>
                      <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">
                        <ShoppingBag className="size-48" />
                      </div>
                    </motion.button>
                  </div>

                  <p className="mt-12 text-center text-market-olive/40 text-sm">
                    Protected by secure cloud encryption. <br/>
                    By signing in, you agree to our Market Terms.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-24 border-t border-market-olive/10 bg-white py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-12">
          <div>
            <Logo className="mb-6" />
            <p className="text-market-olive/60 max-w-sm leading-relaxed mb-8">
              Santhe is a hyper-local marketplace dedicated to preserving traditional crafts 
              and supporting artisanal livelihoods across Bharat.
            </p>
            <div className="max-w-md">
              <h4 className="text-xs font-bold uppercase tracking-widest text-market-olive/50 mb-4">Sustain our Story</h4>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="name@email.com" 
                  className="bg-market-olive/5 border border-market-olive/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-market-terracotta transition-colors flex-1" 
                />
                <button className="bg-market-olive text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-market-terracotta transition-colors shadow-lg shadow-market-olive/10">JOIN</button>
              </div>
            </div>
          </div>
          <div className="flex gap-16">
            <div className="space-y-4">
              <h4 className="font-bold text-market-olive uppercase text-xs tracking-widest">Connect</h4>
              <ul className="space-y-2 text-sm text-market-olive/60">
                <li className="hover:text-market-terracotta cursor-pointer transition-colors">Our Story</li>
                <li className="hover:text-market-terracotta cursor-pointer transition-colors">Artisan Network</li>
                <li className="hover:text-market-terracotta cursor-pointer transition-colors">Local Co-ops</li>
              </ul>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Logo size="sm" />
                <h4 className="font-bold text-market-olive uppercase text-xs tracking-widest">Support</h4>
              </div>
              <ul className="space-y-2 text-sm text-market-olive/60">
                <li className="hover:text-market-terracotta transition-colors flex items-center gap-2">
                  <span className="font-medium text-market-olive">Help Center:</span>
                  <a href="mailto:bharatnaik1204@gmail.com" className="hover:underline">bharatnaik1204@gmail.com</a>
                </li>
                <li className="hover:text-market-terracotta cursor-pointer transition-colors">Livelihood Impact</li>
                <li className="hover:text-market-terracotta cursor-pointer transition-colors">Contact Us</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-market-olive/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-market-olive/40 uppercase tracking-widest font-black">
          <p>© 2026 Santhe Artisanal Marketplace</p>
          <p>Hand-crafted with code by Santhe Devs</p>
        </div>
      </footer>

      <AnimatePresence>
        {showCart && (
          <CartModal 
            isOpen={showCart} 
            onClose={() => setShowCart(false)} 
            cart={cart}
            onUpdateQuantity={updateCartQuantity}
            onRemove={removeFromCart}
            onCheckout={() => {
              setShowCart(false);
              setShowOrderModal(true);
            }}
          />
        )}
      </AnimatePresence>

      <CheckoutModal 
        items={cart}
        isOpen={showOrderModal}
        onClose={() => setShowOrderModal(false)}
        onComplete={() => {
          setShowOrderModal(false);
          setShowSuccessModal(true);
          setCart([]);
        }}
      />

      <SuccessModal 
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          setCurrentScreen('home');
        }}
      />
    </div>
  );
}

const ProductCard = ({ product, onClick, onWishlist, isWishlisted }: { 
  product: Product, 
  onClick: () => void, 
  onWishlist: (e: React.MouseEvent<Element, MouseEvent>) => void,
  isWishlisted: boolean,
  key?: React.Key
}) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className="group cursor-pointer relative"
    onClick={onClick}
  >
    <div className="relative aspect-[3/4] rounded-3xl overflow-hidden mb-4 shadow-lg border-2 border-white group-hover:border-market-saffron group-hover:shadow-2xl transition-all duration-300">
      <img 
        src={product.imageUrl} 
        alt={product.name} 
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        referrerPolicy="no-referrer"
        loading="lazy"
      />
      <button 
        onClick={onWishlist}
        className={`absolute top-4 left-4 size-10 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 z-10 ${
          isWishlisted ? 'bg-market-terracotta text-white' : 'bg-white/90 backdrop-blur-sm text-market-terracotta hover:bg-market-terracotta hover:text-white'
        }`}
      >
        <Heart className={`size-5 ${isWishlisted ? 'fill-current' : ''}`} />
      </button>
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-market-terracotta">
        {product.category}
      </div>
    </div>
    <h4 className="serif text-2xl font-bold mb-1">{product.name}</h4>
    <div className="flex justify-between items-center text-market-olive/60">
      <p className="font-medium text-market-terracotta font-sans">₹{product.price.toLocaleString()}</p>
      <p className="text-xs italic serif">by {product.artisanName}</p>
    </div>
  </motion.div>
);

const AddProductFlow = ({ onBack, artisanProfile }: { onBack: () => void, artisanProfile: UserProfile }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Produce');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !imageUrl) return;
    
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'products'), {
        name,
        price: parseFloat(price),
        category,
        imageUrl,
        artisanId: artisanProfile.uid,
        artisanName: artisanProfile.name,
        createdAt: serverTimestamp()
      });
      onBack();
    } catch (error) {
      console.error(error);
      alert("Error adding product. Check security rules.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-market-olive/60 hover:text-market-olive mb-8 group"
      >
        <ArrowLeft className="size-5 group-hover:-translate-x-1 transition-transform" /> Cancel
      </button>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-market-olive/5">
        <h2 className="serif text-4xl font-bold mb-8">List New Product</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-market-olive/40 px-1">Product Name</label>
            <input 
              required
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-market-bg/50 border border-market-olive/10 rounded-2xl px-6 py-4 outline-none focus:border-market-terracotta transition-colors"
              placeholder="e.g. Hand-painted Terracotta Pot"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-market-olive/40 px-1">Price (₹)</label>
              <input 
                required
                type="number" 
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full bg-market-bg/50 border border-market-olive/10 rounded-2xl px-6 py-4 outline-none focus:border-market-terracotta transition-colors"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-market-olive/40 px-1">Category</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-market-bg/50 border border-market-olive/10 rounded-2xl px-6 py-4 outline-none focus:border-market-terracotta transition-colors appearance-none"
              >
                <option>Produce</option>
                <option>Meat & Fish</option>
                <option>Groceries</option>
                <option>Pottery</option>
                <option>Textiles</option>
                <option>Art</option>
                <option>Jewelry</option>
                <option>Spices</option>
                <option>Electronics</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-market-olive/40 px-1">Image URL</label>
            <input 
              required
              type="url" 
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              className="w-full bg-market-bg/50 border border-market-olive/10 rounded-2xl px-6 py-4 outline-none focus:border-market-terracotta transition-colors"
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <button 
            type="submit"
            disabled={submitting}
            className="w-full bg-market-terracotta text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-market-terracotta/20 hover:scale-[1.02] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {submitting ? "Publishing..." : <>Publish to Marketplace <Store className="size-5" /></>}
          </button>
        </form>
      </div>
    </motion.div>
  );
};
