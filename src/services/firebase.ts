import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged as fbOnAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { User, Product, CartItem, Order, Review } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';

// Check if Firebase configuration is provided and valid (not default placeholder)
const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || "",
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID || ""
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "MY_FIREBASE_API_KEY" &&
  firebaseConfig.projectId
);

let app;
let auth: any = null;
let db: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    console.log("Firebase initialized successfully");
  } catch (err) {
    console.warn("Failed to initialize Firebase, falling back to Local Storage Storage:", err);
  }
} else {
  console.log("Using Local Storage Fallback engine for development");
}

// ==========================================
// LOCAL STORAGE DATABASE AND AUTH FALLBACK
// ==========================================

const LOCAL_STORAGE_KEYS = {
  USERS: 'amazon_mock_users',
  PRODUCTS: 'amazon_mock_products',
  ORDERS: 'amazon_mock_orders',
  REVIEWS: 'amazon_mock_reviews',
  CART: 'amazon_mock_cart',
  WISHLIST: 'amazon_mock_wishlist',
  CURRENT_USER: 'amazon_mock_current_user'
};

// Initialize default local store
const initLocalStorage = () => {
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.USERS)) {
    // Seed default admin and user
    const defaultUsers: Record<string, User> = {
      'admin-id': {
        uid: 'admin-id',
        email: 'admin@amazon.com',
        displayName: 'Amazon Admin',
        role: 'admin'
      },
      'customer-id': {
        uid: 'customer-id',
        email: 'user@gmail.com',
        displayName: 'Sadhana Kushwaha',
        role: 'customer',
        address: {
          fullName: 'Sadhana Kushwaha',
          street: '102 Tech Enclave, Sector V',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India',
          phone: '+91 98765 43210'
        }
      }
    };
    localStorage.setItem(LOCAL_STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.REVIEWS)) {
    // Seed initial reviews
    const defaultReviews: Review[] = [
      {
        id: 'rev-1',
        productId: 'prod-1',
        userName: 'Sadhana K.',
        rating: 5,
        comment: 'Amazing sound! Deep bass and Alexa works instantly. Highly recommended.',
        date: '2026-07-15',
        verifiedPurchase: true
      },
      {
        id: 'rev-2',
        productId: 'prod-1',
        userName: 'John Doe',
        rating: 4,
        comment: 'Great speaker but the power adapter is slightly bulky.',
        date: '2026-07-12',
        verifiedPurchase: true
      },
      {
        id: 'rev-3',
        productId: 'prod-2',
        userName: 'Aarav M.',
        rating: 5,
        comment: 'The noise cancellation is witchcraft. Unbelievably silent and sounds so full.',
        date: '2026-07-20',
        verifiedPurchase: true
      },
      {
        id: 'rev-4',
        productId: 'prod-8',
        userName: 'Riya Sen',
        rating: 5,
        comment: 'Life changing book. If you want to build habits, read this.',
        date: '2026-06-18',
        verifiedPurchase: true
      }
    ];
    localStorage.setItem(LOCAL_STORAGE_KEYS.REVIEWS, JSON.stringify(defaultReviews));
  }

  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(LOCAL_STORAGE_KEYS.ORDERS, JSON.stringify([]));
  }
};

initLocalStorage();

// Fallback Helper Functions
const getLocalData = <T>(key: string): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};

const setLocalData = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// State Change Listeners list
const authListeners: ((user: User | null) => void)[] = [];

// Expose actual APIs
export const authService = {
  async register(email: string, password: string, displayName: string, role: 'customer' | 'admin' = 'customer'): Promise<User> {
    if (isFirebaseConfigured && auth) {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      await updateProfile(fbUser, { displayName });
      
      const userData: User = {
        uid: fbUser.uid,
        email: fbUser.email!,
        displayName,
        role
      };
      
      // Save in firestore
      if (db) {
        await setDoc(doc(db, "users", fbUser.uid), userData);
      }
      return userData;
    } else {
      // Local implementation
      const users = getLocalData<Record<string, User>>(LOCAL_STORAGE_KEYS.USERS) || {};
      
      // Check if user exists
      if (Object.values(users).some(u => u.email === email)) {
        throw new Error("Email already in use");
      }
      
      const newUid = 'uid-' + Math.random().toString(36).substr(2, 9);
      const newUser: User = {
        uid: newUid,
        email,
        displayName,
        role
      };
      
      users[newUid] = newUser;
      setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
      setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, newUser);
      
      // Trigger listeners
      authListeners.forEach(listener => listener(newUser));
      return newUser;
    }
  },

  async login(email: string, password: string): Promise<User> {
    if (isFirebaseConfigured && auth) {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      
      // Get user details from firestore
      let userData: User = {
        uid: fbUser.uid,
        email: fbUser.email!,
        displayName: fbUser.displayName || "",
        role: 'customer'
      };
      
      if (db) {
        const docRef = doc(db, "users", fbUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          userData = docSnap.data() as User;
        } else {
          // Save a default
          await setDoc(docRef, userData);
        }
      }
      return userData;
    } else {
      // Local implementation
      const users = getLocalData<Record<string, User>>(LOCAL_STORAGE_KEYS.USERS) || {};
      const foundUser = Object.values(users).find(u => u.email === email);
      
      if (!foundUser) {
        throw new Error("Invalid email or password");
      }
      
      // For simple local mock login, password is any string of length > 4
      if (password.length < 4) {
        throw new Error("Password must be at least 4 characters");
      }

      setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, foundUser);
      authListeners.forEach(listener => listener(foundUser));
      return foundUser;
    }
  },

  async logout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, null);
      authListeners.forEach(listener => listener(null));
    }
  },

  getCurrentUser(): User | null {
    if (isFirebaseConfigured && auth) {
      const fbUser = auth.currentUser;
      if (!fbUser) return null;
      // Ideally fetched from async store. We prioritize local storage for direct retrieval
    }
    return getLocalData<User | null>(LOCAL_STORAGE_KEYS.CURRENT_USER);
  },

  onAuthStateChanged(callback: (user: User | null) => void) {
    if (isFirebaseConfigured && auth) {
      return fbOnAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          let userData: User = {
            uid: fbUser.uid,
            email: fbUser.email!,
            displayName: fbUser.displayName || "",
            role: 'customer'
          };
          if (db) {
            try {
              const docSnap = await getDoc(doc(db, "users", fbUser.uid));
              if (docSnap.exists()) {
                userData = docSnap.data() as User;
              }
            } catch (e) {
              console.error("Error reading user details", e);
            }
          }
          setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, userData);
          callback(userData);
        } else {
          setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, null);
          callback(null);
        }
      });
    } else {
      authListeners.push(callback);
      // Trigger initial callback
      const curr = getLocalData<User | null>(LOCAL_STORAGE_KEYS.CURRENT_USER);
      callback(curr);
      
      // Return unsubscriber
      return () => {
        const idx = authListeners.indexOf(callback);
        if (idx !== -1) authListeners.splice(idx, 1);
      };
    }
  },

  async updateAddress(userId: string, address: any): Promise<User> {
    if (isFirebaseConfigured && db) {
      const docRef = doc(db, "users", userId);
      await updateDoc(docRef, { address });
      const docSnap = await getDoc(docRef);
      return docSnap.data() as User;
    } else {
      const users = getLocalData<Record<string, User>>(LOCAL_STORAGE_KEYS.USERS) || {};
      if (users[userId]) {
        users[userId].address = address;
        setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
        
        const curr = getLocalData<User | null>(LOCAL_STORAGE_KEYS.CURRENT_USER);
        if (curr && curr.uid === userId) {
          curr.address = address;
          setLocalData(LOCAL_STORAGE_KEYS.CURRENT_USER, curr);
          authListeners.forEach(l => l(curr));
        }
        return users[userId];
      }
      throw new Error("User not found");
    }
  }
};

export const productsService = {
  async getProducts(): Promise<Product[]> {
    let list: Product[] = [];
    if (isFirebaseConfigured && db) {
      const coll = collection(db, "products");
      const snap = await getDocs(coll);
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Product);
      });
      if (list.length === 0) {
        // Feed the Firestore if empty
        for (const p of INITIAL_PRODUCTS) {
          await setDoc(doc(db, "products", p.id), p);
          list.push(p);
        }
      }
    } else {
      list = getLocalData<Product[]>(LOCAL_STORAGE_KEYS.PRODUCTS) || INITIAL_PRODUCTS;
    }
    // Filter out dishes / cookware products
    return list.filter(p => p.id !== 'prod-6' && !p.title.toLowerCase().includes('cookware') && !p.title.toLowerCase().includes('dish'));
  },

  async addProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const id = 'prod-' + Math.random().toString(36).substr(2, 9);
    const newProduct: Product = { ...product, id };
    
    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, "products", id), newProduct);
    } else {
      const list = getLocalData<Product[]>(LOCAL_STORAGE_KEYS.PRODUCTS) || [];
      list.push(newProduct);
      setLocalData(LOCAL_STORAGE_KEYS.PRODUCTS, list);
    }
    return newProduct;
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, "products", id), product as any);
      const docSnap = await getDoc(doc(db, "products", id));
      return { id, ...docSnap.data() } as Product;
    } else {
      const list = getLocalData<Product[]>(LOCAL_STORAGE_KEYS.PRODUCTS) || [];
      const idx = list.findIndex(p => p.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...product };
        setLocalData(LOCAL_STORAGE_KEYS.PRODUCTS, list);
        return list[idx];
      }
      throw new Error("Product not found");
    }
  },

  async deleteProduct(id: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, "products", id));
    } else {
      let list = getLocalData<Product[]>(LOCAL_STORAGE_KEYS.PRODUCTS) || [];
      list = list.filter(p => p.id !== id);
      setLocalData(LOCAL_STORAGE_KEYS.PRODUCTS, list);
    }
  }
};

export const ordersService = {
  async getOrders(userId: string): Promise<Order[]> {
    if (isFirebaseConfigured && db) {
      const q = query(collection(db, "orders"), where("userId", "==", userId));
      const snap = await getDocs(q);
      const list: Order[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Order);
      });
      return list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      const list = getLocalData<Order[]>(LOCAL_STORAGE_KEYS.ORDERS) || [];
      return list
        .filter(o => o.userId === userId)
        .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  async getAllOrders(): Promise<Order[]> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, "orders"));
      const list: Order[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Order);
      });
      return list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      const list = getLocalData<Order[]>(LOCAL_STORAGE_KEYS.ORDERS) || [];
      return list.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  },

  async createOrder(userId: string, orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'userId'>): Promise<Order> {
    const id = 'ord-' + Math.random().toString(36).substr(2, 9);
    const orderNumber = 'OD' + Math.floor(Math.random() * 9000000000 + 1000000000);
    const createdAt = new Date().toISOString();
    
    const newOrder: Order = {
      ...(orderData as any),
      id,
      orderNumber,
      createdAt,
      userId
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, "orders", id), newOrder);
    } else {
      const list = getLocalData<Order[]>(LOCAL_STORAGE_KEYS.ORDERS) || [];
      list.push(newOrder);
      setLocalData(LOCAL_STORAGE_KEYS.ORDERS, list);
    }
    return newOrder;
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, "orders", orderId), { status });
      const docSnap = await getDoc(doc(db, "orders", orderId));
      return { id: orderId, ...docSnap.data() } as Order;
    } else {
      const list = getLocalData<Order[]>(LOCAL_STORAGE_KEYS.ORDERS) || [];
      const idx = list.findIndex(o => o.id === orderId);
      if (idx !== -1) {
        list[idx].status = status;
        setLocalData(LOCAL_STORAGE_KEYS.ORDERS, list);
        return list[idx];
      }
      throw new Error("Order not found");
    }
  }
};

export const reviewsService = {
  async getReviews(productId: string): Promise<Review[]> {
    if (isFirebaseConfigured && db) {
      const q = query(collection(db, "reviews"), where("productId", "==", productId));
      const snap = await getDocs(q);
      const list: Review[] = [];
      snap.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Review);
      });
      return list;
    } else {
      const list = getLocalData<Review[]>(LOCAL_STORAGE_KEYS.REVIEWS) || [];
      return list.filter(r => r.productId === productId);
    }
  },

  async addReview(review: Omit<Review, 'id' | 'date'>): Promise<Review> {
    const id = 'rev-' + Math.random().toString(36).substr(2, 9);
    const date = new Date().toISOString().split('T')[0];
    const newReview: Review = { ...review, id, date };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, "reviews", id), newReview);
    } else {
      const list = getLocalData<Review[]>(LOCAL_STORAGE_KEYS.REVIEWS) || [];
      list.push(newReview);
      setLocalData(LOCAL_STORAGE_KEYS.REVIEWS, list);
    }
    return newReview;
  }
};
