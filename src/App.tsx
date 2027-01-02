import { useState, useEffect } from 'react';
import { LandingHero } from './components/LandingHero';
import { SHGPortal } from './components/SHGPortal';
import { BuyerPortal } from './components/BuyerPortal';
import { AdminPortal } from './components/AdminPortal';
import { SupportPage, SupportPageType } from './components/SupportPage';
import { Product, SHGProfile, OrderItem, SHGAllocation, LectureCourse } from './types';
import {
  initializeCloudProducts,
  saveProductToCloud,
  deleteProductFromCloud,
  subscribeToProducts,
  getAllSHGs,
  saveSHGProfile,
  deleteSHGProfileFromCloud,
  subscribeToSHGs,
  getAllOrders,
  createOrder,
  updateOrderPaymentDetails,
  subscribeToOrders,
  updateOrderAllocations,
  updateOrderProductionStatus,
  updateOrderShippingDate,
  deleteOrderFromCloud,
  deleteSHGOrderAssignment,
  deduplicateOrders,
  initializeCloudTrainingVideos,
  saveTrainingVideoToCloud,
  deleteTrainingVideoFromCloud,
  subscribeToTrainingVideos
} from './lib/cloudService';
import { INITIAL_PRODUCTS, SHG_COURSES } from './data/seedData';

export default function App() {
  // Navigation Role state: null (Landing page) | 'shg' | 'buyer' | 'admin'
  // Per requirement: "also it has three login things ..for all three login completely separate the page and make everything fromm newly started page after each three login"
  const [currentRole, setCurrentRole] = useState<'shg' | 'buyer' | 'admin' | null>(null);
  const [activeUserEmail, setActiveUserEmail] = useState<string>('');
  const [supportPage, setSupportPage] = useState<SupportPageType | null>(() => {
    const hash = window.location.hash;
    const match = /^#\/(faq|privacy|terms|refund)$/.exec(hash);
    return match ? (match[1] as SupportPageType) : null;
  });

  useEffect(() => {
    const handleHashChange = () => {
      const match = /^#\/(faq|privacy|terms|refund)$/.exec(window.location.hash);
      setSupportPage(match ? (match[1] as SupportPageType) : null);
      if (match) setCurrentRole(null);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Data states synced with Cloud Firestore
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [shgList, setShgList] = useState<SHGProfile[]>([]);
  const [courses, setCourses] = useState<LectureCourse[]>(SHG_COURSES);
  const [currentSHG, setCurrentSHG] = useState<SHGProfile | null>(null);

  // Initialize and subscribe to Firestore on mount
  useEffect(() => {
    let unsubscribeProducts: (() => void) | undefined;
    let unsubscribeOrders: (() => void) | undefined;
    let unsubscribeSHGs: (() => void) | undefined;
    let unsubscribeCourses: (() => void) | undefined;

    async function initDatabase() {
      try {
        // Ensure products are in cloud
        const initialProds = await initializeCloudProducts();
        setProducts(initialProds);

        // Fetch initial orders & SHGs
        const initialOrders = await getAllOrders();
        setOrders(initialOrders);

        const initialSHGs = await getAllSHGs();
        setShgList(initialSHGs);

        // Initialize and fetch training videos
        const initialCourses = await initializeCloudTrainingVideos();
        setCourses(initialCourses);

        // Realtime Firestore listeners
        unsubscribeProducts = subscribeToProducts((cloudProds) => {
          setProducts(cloudProds);
        });

        unsubscribeOrders = subscribeToOrders((cloudOrders) => {
          setOrders(cloudOrders);
        });

        unsubscribeSHGs = subscribeToSHGs((cloudSHGs) => {
          setShgList(cloudSHGs);
        });

        unsubscribeCourses = subscribeToTrainingVideos((cloudCourses) => {
          setCourses(cloudCourses);
        });
      } catch (err) {
        console.warn('Database initialization caught error, using local fallback:', err);
      }
    }

    initDatabase();

    return () => {
      if (unsubscribeProducts) unsubscribeProducts();
      if (unsubscribeOrders) unsubscribeOrders();
      if (unsubscribeSHGs) unsubscribeSHGs();
      if (unsubscribeCourses) unsubscribeCourses();
    };
  }, []);

  // Update current SHG when shgList changes or email changes
  useEffect(() => {
    if (activeUserEmail) {
      const clean = activeUserEmail.trim().toLowerCase();
      const found = shgList.find(
        (s) => s.leaderEmail && s.leaderEmail.trim().toLowerCase() === clean
      );
      if (found) {
        setCurrentSHG(found);
      } else {
        // Critical: When logging in with a new SHG email, currentSHG MUST be null
        // so that the old SHG data is NOT visible and a fresh registration page opens.
        setCurrentSHG(null);
      }
    } else {
      setCurrentSHG(null);
    }
  }, [shgList, activeUserEmail]);

  // Role selection from landing page
  const handleSelectRole = (role: 'shg' | 'buyer' | 'admin', userEmail?: string) => {
    if (userEmail) {
      const clean = userEmail.trim().toLowerCase();
      setActiveUserEmail(clean);
      if (role === 'shg') {
        const found = shgList.find(
          (s) => s.leaderEmail && s.leaderEmail.trim().toLowerCase() === clean
        );
        setCurrentSHG(found || null);
      }
    } else {
      setActiveUserEmail('');
      setCurrentSHG(null);
    }
    setCurrentRole(role);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setCurrentRole(null);
    setSupportPage(null);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Buyer placing order (Cloud synchronized with Razorpay payment metadata)
  const handlePlaceOrder = async (orderData: {
    id?: string;
    product: Product;
    quantity: number;
    artisanTip?: number;
    couponCode?: string;
    discountAmount?: number;
    totalAmount?: number;
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    buyerAddress: string;
    paymentStatus?: OrderItem['paymentStatus'];
    paymentMethod?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paymentError?: string;
    orderDate?: string;
  }): Promise<OrderItem> => {
    const artisanTip = Number(orderData.artisanTip || 0);
    const discountAmount = Number(orderData.discountAmount || 0);
    const totalAmount =
      typeof orderData.totalAmount === 'number'
        ? orderData.totalAmount
        : Math.max(1, orderData.product.price * orderData.quantity + artisanTip - discountAmount);

    const newOrder: OrderItem = {
      id: orderData.id || 'order_' + Date.now(),
      productId: orderData.product.id,
      productTitle: orderData.product.title,
      productImage: orderData.product.imageUrl,
      productPrice: orderData.product.price,
      quantity: orderData.quantity,
      artisanTip,
      couponCode: orderData.couponCode || '',
      discountAmount,
      totalAmount,
      buyerEmail: orderData.buyerEmail,
      buyerName: orderData.buyerName,
      buyerAddress: orderData.buyerAddress,
      buyerPhone: orderData.buyerPhone,
      paymentStatus: orderData.paymentStatus || 'Pending',
      paymentMethod: orderData.paymentMethod || 'upi',
      razorpayOrderId: orderData.razorpayOrderId || '',
      razorpayPaymentId: orderData.razorpayPaymentId || '',
      paymentError: orderData.paymentError || '',
      productionStatus: 'Unassigned',
      orderDate: orderData.orderDate || new Date().toISOString()
    };

    // Save to Firestore so admin gets the order live
    await createOrder(newOrder);

    // Also update locally with strict deduplication
    setOrders((prev) => deduplicateOrders([newOrder, ...prev]));
    return newOrder;
  };

  // Update payment state of an existing order after Razorpay verification / reconciliation
  const handleUpdateOrderPayment = async (
    orderId: string,
    patch: Partial<
      Pick<
        OrderItem,
        'paymentStatus' | 'paymentMethod' | 'razorpayOrderId' | 'razorpayPaymentId' | 'paymentError'
      >
    >
  ) => {
    await updateOrderPaymentDetails(orderId, patch);
    setOrders((prev) =>
      deduplicateOrders(
        prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o))
      )
    );
  };

  const handleDeleteOrder = async (orderId: string) => {
    await deleteOrderFromCloud(orderId);
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const handleDeleteSHG = async (shgId: string) => {
    await deleteSHGProfileFromCloud(shgId);
    setShgList((prev) => prev.filter((shg) => shg.id !== shgId));
  };

  const handleDeleteSHGOrderAssignment = async (orderId: string, shgId: string) => {
    await deleteSHGOrderAssignment(orderId, shgId);
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        if (order.allocations && order.allocations.length > 0) {
          const allocations = order.allocations.filter((allocation) => allocation.shgId !== shgId);
          return {
            ...order,
            allocations,
            assignedShgId: allocations[0]?.shgId,
            assignedShgName: allocations[0]?.shgName,
            productionStatus: allocations.length === 0 ? 'Unassigned' : order.productionStatus
          };
        }
        if (order.assignedShgId === shgId) {
          return { ...order, assignedShgId: undefined, assignedShgName: undefined, productionStatus: 'Unassigned' };
        }
        return order;
      })
    );
  };

  // SHG profile save
  const handleSaveSHGProfile = async (profile: SHGProfile) => {
    await saveSHGProfile(profile);
    setCurrentSHG(profile);
    setShgList((prev) => {
      const idx = prev.findIndex((s) => s.id === profile.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = profile;
        return updated;
      }
      return [...prev, profile];
    });
  };

  // SHG order status change (Complete or Cancel) - supports per-SHG allocation status
  const handleUpdateOrderStatus = async (
    orderId: string,
    status: 'In Production' | 'Completed' | 'Cancelled',
    shgId?: string
  ) => {
    await updateOrderProductionStatus(orderId, status, shgId);
    setOrders((prev) =>
      deduplicateOrders(
        prev.map((o) => {
          if (o.id !== orderId) return o;
          if (shgId && o.allocations && o.allocations.length > 0) {
            const updatedAllocations = o.allocations.map((a) =>
              a.shgId === shgId ? { ...a, productionStatus: status } : a
            );
            const allCompleted = updatedAllocations.every((a) => a.productionStatus === 'Completed');
            const allCancelled = updatedAllocations.every((a) => a.productionStatus === 'Cancelled');
            const anyInProd = updatedAllocations.some((a) => a.productionStatus === 'In Production');
            return {
              ...o,
              allocations: updatedAllocations,
              productionStatus: allCompleted
                ? 'Completed'
                : allCancelled
                ? 'Cancelled'
                : anyInProd
                ? 'In Production'
                : 'Assigned'
            };
          }
          return { ...o, productionStatus: status };
        })
      )
    );
  };

  const handleUpdateShippingDate = async (
    orderId: string,
    shgId: string,
    tentativeShipDate: string
  ) => {
    await updateOrderShippingDate(orderId, shgId, tentativeShipDate);
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const allocations = order.allocations?.map((allocation) =>
          allocation.shgId === shgId
            ? { ...allocation, tentativeShipDate }
            : allocation
        );
        const dates =
          allocations
            ?.map((allocation) => allocation.tentativeShipDate)
            .filter((date): date is string => Boolean(date))
            .sort() || [];
        return {
          ...order,
          allocations,
          tentativeShipDate: dates.length > 0 ? dates[dates.length - 1] : tentativeShipDate
        };
      })
    );
  };

  // Admin save product
  const handleAdminSaveProduct = async (product: Product) => {
    await saveProductToCloud(product);
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = product;
        return updated;
      }
      return [product, ...prev];
    });
  };

  const handleAdminDeleteProduct = async (productId: string) => {
    await deleteProductFromCloud(productId);
    setProducts((prev) => prev.filter((product) => product.id !== productId));
  };

  // Admin distribute order to SHG (supports distributing to single or multiple SHGs)
  const handleDistributeOrder = async (orderId: string, allocations: SHGAllocation[]) => {
    await updateOrderAllocations(orderId, allocations);
    const primaryName =
      allocations.length === 1
        ? allocations[0].shgName
        : allocations.map((a) => `${a.shgName} (${a.quantity} pcs)`).join(', ');
    const primaryId = allocations[0]?.shgId || '';

    setOrders((prev) =>
      deduplicateOrders(
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                allocations,
                assignedShgId: primaryId,
                assignedShgName: primaryName,
                productionStatus: allocations.length > 0 ? 'Assigned' : 'Unassigned'
              }
            : o
        )
      )
    );
  };

  // Admin save training course video
  const handleAdminSaveCourse = async (course: LectureCourse) => {
    await saveTrainingVideoToCloud(course);
    setCourses((prev) => {
      const idx = prev.findIndex((c) => c.id === course.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = course;
        return updated;
      }
      return [course, ...prev];
    });
  };

  // Admin delete training course video
  const handleAdminDeleteCourse = async (courseId: string) => {
    await deleteTrainingVideoFromCloud(courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  };

  // Completely separate page view routing per requirement
  if (supportPage) {
    return (
      <SupportPage
        page={supportPage}
        onBackToHome={handleBackToHome}
      />
    );
  }

  if (currentRole === 'shg') {
    return (
      <SHGPortal
        currentSHG={currentSHG}
        activeUserEmail={activeUserEmail}
        orders={orders}
        courses={courses}
        onSaveProfile={handleSaveSHGProfile}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdateShippingDate={handleUpdateShippingDate}
        onDeleteOrderAssignment={handleDeleteSHGOrderAssignment}
        onBackToHome={handleBackToHome}
      />
    );
  }

  if (currentRole === 'buyer') {
    return (
      <BuyerPortal
        products={products}
        orders={orders}
        activeUserEmail={activeUserEmail}
        onPlaceOrder={handlePlaceOrder}
        onUpdateOrderPayment={handleUpdateOrderPayment}
        onDeleteOrder={handleDeleteOrder}
        onBackToHome={handleBackToHome}
      />
    );
  }

  if (currentRole === 'admin') {
    return (
      <AdminPortal
        products={products}
        orders={orders}
        shgList={shgList}
        courses={courses}
        onSaveProduct={handleAdminSaveProduct}
        onDeleteProduct={handleAdminDeleteProduct}
        onDistributeOrder={handleDistributeOrder}
        onDeleteOrder={handleDeleteOrder}
        onDeleteSHG={handleDeleteSHG}
        onSaveCourse={handleAdminSaveCourse}
        onDeleteCourse={handleAdminDeleteCourse}
        onBackToHome={handleBackToHome}
      />
    );
  }

  // Default: Landing Page of Hunar-Setu with Hero image and 3 separate login gateways
  return <LandingHero onSelectRole={handleSelectRole} />;
}
