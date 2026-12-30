import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { Product, SHGProfile, OrderItem, SHGAllocation, UserAccount, LectureCourse } from '../types';
import { INITIAL_PRODUCTS, SHG_COURSES } from '../data/seedData';

const PRODUCTS_COLLECTION = 'products';
const SHG_COLLECTION = 'shg_profiles';
const ORDERS_COLLECTION = 'orders';
const USER_ACCOUNTS_COLLECTION = 'user_accounts';
const TRAINING_VIDEOS_COLLECTION = 'training_videos';

// Order deduplication helper to ensure no duplicate rows appear across screens
export function deduplicateOrders(orderList: OrderItem[]): OrderItem[] {
  const map = new Map<string, OrderItem>();
  for (const o of orderList) {
    if (!o || !o.id) continue;
    if (map.has(o.id)) {
      const existing = map.get(o.id)!;
      const hasAllocations = (o.allocations && o.allocations.length > 0) || (o.assignedShgId && o.productionStatus !== 'Unassigned');
      const existingHas = (existing.allocations && existing.allocations.length > 0) || (existing.assignedShgId && existing.productionStatus !== 'Unassigned');
      if (hasAllocations && !existingHas) {
        map.set(o.id, o);
      } else if (!existingHas && !hasAllocations) {
        map.set(o.id, o);
      }
    } else {
      map.set(o.id, o);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
  );
}

// Ensure cloud products are initialized so buyer and admin share real Firestore state
export async function initializeCloudProducts(): Promise<Product[]> {
  try {
    const querySnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const existingIds = new Set<string>();
    querySnapshot.forEach((snap) => existingIds.add(snap.id));

    for (const prod of INITIAL_PRODUCTS) {
      const productRef = doc(db, PRODUCTS_COLLECTION, prod.id);
      if (existingIds.has(prod.id)) {
        await setDoc(productRef, prod.toJSON(), { merge: true });
      } else {
        await setDoc(productRef, prod.toJSON());
      }
    }

    if (querySnapshot.empty) {
      return INITIAL_PRODUCTS;
    } else {
      const prods: Product[] = [];
      querySnapshot.forEach((snap) => {
        const seedProduct = INITIAL_PRODUCTS.find((product) => product.id === snap.id);
        prods.push(new Product({
          id: snap.id,
          ...snap.data(),
          price: seedProduct?.price ?? snap.data().price,
        }));
      });
      for (const prod of INITIAL_PRODUCTS) {
        if (!existingIds.has(prod.id)) {
          prods.push(prod);
        }
      }
      return prods;
    }
  } catch (err) {
    console.error('Error in initializeCloudProducts:', err);
    return INITIAL_PRODUCTS;
  }
}

// Fetch all products from Firestore
// Admin: Save or update product in Firestore
export async function saveProductToCloud(product: Product): Promise<void> {
  const prodRef = doc(db, PRODUCTS_COLLECTION, product.id);
  await setDoc(prodRef, product.toJSON(), { merge: true });
}

// Subscribe to real-time products
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const q = collection(db, PRODUCTS_COLLECTION);
  return onSnapshot(q, (snapshot) => {
    const prods: Product[] = [];
    snapshot.forEach((docSnap) => {
      const seedProduct = INITIAL_PRODUCTS.find((product) => product.id === docSnap.id);
      prods.push(new Product({
        id: docSnap.id,
        ...docSnap.data(),
        price: seedProduct?.price ?? docSnap.data().price,
      }));
    });
    callback(prods.length > 0 ? prods : INITIAL_PRODUCTS);
  }, (err) => {
    console.warn('Real-time snapshot error, falling back:', err);
    callback(INITIAL_PRODUCTS);
  });
}

// SHG Profiles API
export async function saveSHGProfile(profile: SHGProfile): Promise<void> {
  const docRef = doc(db, SHG_COLLECTION, profile.id);
  await setDoc(docRef, profile, { merge: true });
}

export async function deleteSHGProfileFromCloud(shgId: string): Promise<void> {
  await deleteDoc(doc(db, SHG_COLLECTION, shgId));
}

export async function getAllSHGs(): Promise<SHGProfile[]> {
  try {
    const snapshot = await getDocs(collection(db, SHG_COLLECTION));
    const list: SHGProfile[] = [];
    snapshot.forEach((snap) => {
      list.push({ id: snap.id, ...snap.data() } as SHGProfile);
    });
    return list;
  } catch (err) {
    console.error('Error fetching SHGs:', err);
    return [];
  }
}

// Subscribe to all SHGs
export function subscribeToSHGs(callback: (shgs: SHGProfile[]) => void) {
  return onSnapshot(collection(db, SHG_COLLECTION), (snapshot) => {
    const list: SHGProfile[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as SHGProfile);
    });
    callback(list);
  }, (err) => {
    console.warn('SHG subscription error:', err);
  });
}

// Orders API
export async function createOrder(order: OrderItem): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, order.id);
  await setDoc(docRef, order, { merge: true });
}

export async function updateOrderPaymentDetails(
  orderId: string,
  patch: Partial<
    Pick<
      OrderItem,
      'paymentStatus' | 'paymentMethod' | 'razorpayOrderId' | 'razorpayPaymentId' | 'paymentError'
    >
  >
): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  await setDoc(docRef, patch, { merge: true });
}

export async function deleteOrderFromCloud(orderId: string): Promise<void> {
  await deleteDoc(doc(db, ORDERS_COLLECTION, orderId));
}

export async function updateOrderReviewStatus(orderId: string): Promise<void> {
  await setDoc(
    doc(db, ORDERS_COLLECTION, orderId),
    { reviewSubmitted: true },
    { merge: true },
  );
}

export async function deleteSHGOrderAssignment(orderId: string, shgId: string): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) return;

  const order = snapshot.data() as OrderItem;
  if (order.allocations && order.allocations.length > 0) {
    const remainingAllocations = order.allocations.filter((allocation) => allocation.shgId !== shgId);
    if (remainingAllocations.length === 0) {
      await updateDoc(docRef, {
        allocations: [],
        assignedShgId: null,
        assignedShgName: null,
        productionStatus: 'Unassigned'
      });
    } else {
      await updateDoc(docRef, {
        allocations: remainingAllocations,
        assignedShgId: remainingAllocations[0]?.shgId || null,
        assignedShgName: remainingAllocations[0]?.shgName || null
      });
    }
    return;
  }

  if (order.assignedShgId === shgId) {
    await updateDoc(docRef, {
      assignedShgId: null,
      assignedShgName: null,
      productionStatus: 'Unassigned'
    });
  }
}

export async function getAllOrders(): Promise<OrderItem[]> {
  try {
    const snapshot = await getDocs(collection(db, ORDERS_COLLECTION));
    const list: OrderItem[] = [];
    snapshot.forEach((snap) => {
      list.push({ id: snap.id, ...snap.data() } as OrderItem);
    });
    return deduplicateOrders(list);
  } catch (err) {
    console.error('Error getting orders:', err);
    return [];
  }
}

export function subscribeToOrders(callback: (orders: OrderItem[]) => void) {
  return onSnapshot(collection(db, ORDERS_COLLECTION), (snapshot) => {
    const list: OrderItem[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as OrderItem);
    });
    callback(deduplicateOrders(list));
  }, (err) => {
    console.warn('Orders subscription error:', err);
  });
}

// Update single SHG assignment
// Distribute the same order to multiple SHGs with custom split quantities
export async function updateOrderAllocations(
  orderId: string,
  allocations: SHGAllocation[]
): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const totalAllocated = allocations.reduce((sum, a) => sum + (Number(a.quantity) || 0), 0);
  
  let overallStatus: OrderItem['productionStatus'] = 'Assigned';
  if (allocations.length === 0 || totalAllocated === 0) {
    overallStatus = 'Unassigned';
  } else if (allocations.every((a) => a.productionStatus === 'Completed')) {
    overallStatus = 'Completed';
  } else if (allocations.every((a) => a.productionStatus === 'Cancelled')) {
    overallStatus = 'Cancelled';
  } else if (allocations.some((a) => a.productionStatus === 'In Production')) {
    overallStatus = 'In Production';
  }

  const primaryName = allocations.length === 1 
    ? allocations[0].shgName 
    : allocations.map((a) => `${a.shgName} (${a.quantity} pcs)`).join(', ');
  const primaryId = allocations.length === 1 ? allocations[0].shgId : (allocations[0]?.shgId || '');

  await updateDoc(docRef, {
    allocations,
    assignedShgId: primaryId || null,
    assignedShgName: primaryName || null,
    productionStatus: overallStatus
  });
}

// Update order status - supports updating a specific SHG's allocation
export async function updateOrderProductionStatus(
  orderId: string,
  status: 'In Production' | 'Completed' | 'Cancelled',
  specificShgId?: string
): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  if (specificShgId) {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as OrderItem;
      let allocations = data.allocations || [];
      if (allocations.length > 0) {
        allocations = allocations.map((a) =>
          a.shgId === specificShgId ? { ...a, productionStatus: status } : a
        );
        let overallStatus: OrderItem['productionStatus'] = 'Assigned';
        if (allocations.every((a) => a.productionStatus === 'Completed')) {
          overallStatus = 'Completed';
        } else if (allocations.every((a) => a.productionStatus === 'Cancelled')) {
          overallStatus = 'Cancelled';
        } else if (allocations.some((a) => a.productionStatus === 'In Production')) {
          overallStatus = 'In Production';
        }

        await updateDoc(docRef, {
          allocations,
          productionStatus: overallStatus
        });
        return;
      }
    }
  }

  // General update if not multi-SHG specific
  await updateDoc(docRef, {
    productionStatus: status
  });
}

export async function updateOrderShippingDate(
  orderId: string,
  shgId: string,
  tentativeShipDate: string
): Promise<void> {
  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return;

  const data = snap.data() as OrderItem;
  const allocations = data.allocations || [];
  if (allocations.length === 0) {
    await updateDoc(docRef, { tentativeShipDate });
    return;
  }

  const updatedAllocations = allocations.map((allocation) =>
    allocation.shgId === shgId
      ? { ...allocation, tentativeShipDate }
      : allocation
  );
  const dates = updatedAllocations
    .map((allocation) => allocation.tentativeShipDate)
    .filter((date): date is string => Boolean(date))
    .sort();

  await updateDoc(docRef, {
    allocations: updatedAllocations,
    tentativeShipDate: dates.length > 0 ? dates[dates.length - 1] : tentativeShipDate
  });
}

// ==================== SHG TRAINING VIDEOS / CURRICULUM ====================

// Initialize training videos in Firestore if not already present
export async function initializeCloudTrainingVideos(): Promise<LectureCourse[]> {
  try {
    const querySnapshot = await getDocs(collection(db, TRAINING_VIDEOS_COLLECTION));
    if (querySnapshot.empty) {
      for (const course of SHG_COURSES) {
        await setDoc(doc(db, TRAINING_VIDEOS_COLLECTION, course.id), course);
      }
      return SHG_COURSES;
    } else {
      const courses: LectureCourse[] = [];
      querySnapshot.forEach((snap) => {
        courses.push({ id: snap.id, ...snap.data() } as LectureCourse);
      });
      return courses;
    }
  } catch (err) {
    console.error('Error in initializeCloudTrainingVideos:', err);
    return SHG_COURSES;
  }
}

// Fetch all training videos from Firestore
// Save or update a training video in Firestore
export async function saveTrainingVideoToCloud(video: LectureCourse): Promise<void> {
  const docRef = doc(db, TRAINING_VIDEOS_COLLECTION, video.id);
  await setDoc(docRef, video, { merge: true });
}

// Delete a training video from Firestore
export async function deleteTrainingVideoFromCloud(videoId: string): Promise<void> {
  const docRef = doc(db, TRAINING_VIDEOS_COLLECTION, videoId);
  await deleteDoc(docRef);
}

// Subscribe to real-time updates for training videos
export function subscribeToTrainingVideos(callback: (courses: LectureCourse[]) => void): () => void {
  return onSnapshot(collection(db, TRAINING_VIDEOS_COLLECTION), (snapshot) => {
    if (snapshot.empty) {
      // If collection was cleared or not yet seeded
      callback(SHG_COURSES);
      return;
    }
    const list: LectureCourse[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ id: docSnap.id, ...docSnap.data() } as LectureCourse);
    });
    callback(list);
  }, (err) => {
    console.warn('Training videos subscription error, using local fallback:', err);
    callback(SHG_COURSES);
  });
}

// ==================== USER ACCOUNTS (EMAIL & PASSWORD) ====================

const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc_demo_shg',
    email: 'shg.leader@hunarsetu.org',
    password: 'shg123',
    role: 'shg',
    name: 'Pratibha Mahila SHG',
    createdAt: new Date().toISOString()
  },
  {
    id: 'acc_demo_buyer',
    email: 'shopper@hunarsetu.org',
    password: 'buyer123',
    role: 'buyer',
    name: 'Handicraft Enthusiast',
    createdAt: new Date().toISOString()
  }
];

function getLocalAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem('hunarsetu_accounts');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // Ignore localStorage errors
  }
  return DEFAULT_ACCOUNTS;
}

function saveLocalAccount(acc: UserAccount) {
  try {
    const current = getLocalAccounts();
    const filtered = current.filter(
      (a) => !(a.email.toLowerCase() === acc.email.toLowerCase() && a.role === acc.role)
    );
    filtered.push(acc);
    localStorage.setItem('hunarsetu_accounts', JSON.stringify(filtered));
  } catch (e) {
    // Ignore
  }
}

/**
 * Find user account by email and role in Firestore (with local fallback)
 */
export async function findUserAccount(
  email: string,
  role: 'shg' | 'buyer'
): Promise<UserAccount | null> {
  const cleanEmail = email.trim().toLowerCase();
  const docId = `${role}_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;

  try {
    const snap = await getDoc(doc(db, USER_ACCOUNTS_COLLECTION, docId));
    if (snap.exists()) {
      return snap.data() as UserAccount;
    }
  } catch (err) {
    console.warn('Firestore findUserAccount fetch error, checking local store:', err);
  }

  // Fallback to local accounts
  const localList = getLocalAccounts();
  const match = localList.find(
    (a) => a.email.toLowerCase() === cleanEmail && a.role === role
  );
  return match || null;
}

/**
 * Save new user account to Firestore and local storage without requiring email verification
 */
export async function registerUserAccount(
  email: string,
  password: string,
  role: 'shg' | 'buyer',
  name?: string
): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();
  const docId = `${role}_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;
  const newAccount: UserAccount = {
    id: 'acc_' + Date.now(),
    email: cleanEmail,
    password,
    role,
    name: name?.trim() || (role === 'shg' ? 'Self-Help Group Leader' : 'Artisan Supporter'),
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, USER_ACCOUNTS_COLLECTION, docId), newAccount);
  } catch (err) {
    console.warn('Firestore setDoc error for user account:', err);
  }

  saveLocalAccount(newAccount);
  return newAccount;
}

/**
 * Validate credentials: checks if email exists and if password is correct
 */
export async function authenticateUserWithPassword(
  email: string,
  password: string,
  role: 'shg' | 'buyer'
): Promise<{ success: boolean; account?: UserAccount; error?: string; isNewUser?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 3) {
    return { success: false, error: 'Password must be at least 3 characters.' };
  }

  const existingAccount = await findUserAccount(cleanEmail, role);

  if (!existingAccount) {
    return {
      success: false,
      isNewUser: true,
      error: `No ${role.toUpperCase()} account found with "${cleanEmail}". Click "Create Account" below to register instantly.`
    };
  }

  if (existingAccount.password !== password) {
    return {
      success: false,
      error: 'Incorrect password. Please verify and try again.'
    };
  }

  return { success: true, account: existingAccount };
}

