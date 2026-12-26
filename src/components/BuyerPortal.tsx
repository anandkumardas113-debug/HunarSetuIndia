import React, { useState } from "react";
import { OrderItem, Product } from "../types";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "./LanguageSelector";
import {
  Search,
  Star,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  HeartHandshake,
  X,
  Plus,
  Minus,
  Heart,
  ShoppingCart,
  Crown,
  Gift,
  ChevronDown,
  UserRound,
  Package,
  MapPin,
  CreditCard,
  LogOut,
  Trash2,
  Save,
  Check,
} from "lucide-react";
import {
  createPaymentOrder,
  openRazorpayUpiCheckout,
  reportPaymentFailure,
  verifyPayment,
} from "../lib/razorpayService";
import {
  saveProductToCloud,
  updateOrderReviewStatus,
} from "../lib/cloudService";

interface BuyerPortalProps {
  products: Product[];
  orders: OrderItem[];
  activeUserEmail?: string;
  onPlaceOrder: (orderData: {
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
    paymentStatus?: OrderItem["paymentStatus"];
    paymentMethod?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paymentError?: string;
    orderDate?: string;
  }) => Promise<OrderItem>;
  onUpdateOrderPayment: (
    orderId: string,
    patch: Partial<
      Pick<
        OrderItem,
        | "paymentStatus"
        | "paymentMethod"
        | "razorpayOrderId"
        | "razorpayPaymentId"
        | "paymentError"
      >
    >,
  ) => Promise<void>;
  onDeleteOrder?: (orderId: string) => Promise<void>;
  onBackToHome: () => void;
}

export const BuyerPortal: React.FC<BuyerPortalProps> = ({
  products,
  orders,
  activeUserEmail,
  onPlaceOrder,
  onUpdateOrderPayment,
  onDeleteOrder,
  onBackToHome,
}) => {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [marketSection, setMarketSection] = useState<
    "premium" | "daily" | "general"
  >("premium");
  const [sortBy, setSortBy] = useState<string>("Featured");
  const [priceSort, setPriceSort] = useState<string>("Any");
  const [ratingFilter, setRatingFilter] = useState<string>("Any");
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string>("");
  const [meOpen, setMeOpen] = useState<boolean>(false);
  const [meView, setMeView] = useState<
    | "menu"
    | "cart"
    | "orders"
    | "wishlist"
    | "addresses"
    | "profile"
    | "payments"
  >("menu");

  const [isOpeningPayment, setIsOpeningPayment] = useState<boolean>(false);
  const [buyerName, setBuyerName] = useState<string>(
    () => localStorage.getItem("hunar-buyer-name") || "Ayush Raj",
  );
  const [buyerEmail] = useState<string>(
    activeUserEmail || "shopper@hunarsetu.org",
  );
  const [buyerPhone, setBuyerPhone] = useState<string>(
    () => localStorage.getItem("hunar-buyer-phone") || "+91 98765 43210",
  );
  const [buyerAddress, setBuyerAddress] = useState<string>(
    () =>
      localStorage.getItem("hunar-buyer-address") ||
      "B-402, Green Glen Heights, Outer Ring Road, Bangalore - 560103",
  );
  const [profileDraftName, setProfileDraftName] = useState<string>(buyerName);
  const [profileDraftPhone, setProfileDraftPhone] =
    useState<string>(buyerPhone);
  const [addressDraft, setAddressDraft] = useState<string>(buyerAddress);
  const [profileSaved, setProfileSaved] = useState<boolean>(false);
  const [addressSaved, setAddressSaved] = useState<boolean>(false);
  const [cart, setCart] = useState<
    Array<{ product: Product; quantity: number }>
  >([]);

  // Categories extracted dynamically
  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))),
  ];

  const sectionMatches = (p: Product) => {
    const productIndex = products.findIndex((product) => product.id === p.id);
    const sectionIndex =
      productIndex >= 0 ? productIndex % 3 : 0;

    if (marketSection === "premium") return sectionIndex === 0;
    if (marketSection === "daily") return sectionIndex === 1;
    return sectionIndex === 2;
  };

  const filteredProducts = products
    .filter((p) => {
      const matchesCategory =
        selectedCategory === "All" || p.category === selectedCategory;
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSection = sectionMatches(p);
      const matchesPrice =
        priceSort === "Any" ||
        (priceSort === "Under ₹500" && p.price < 500) ||
        (priceSort === "₹500 - ₹1,000" && p.price >= 500 && p.price <= 1000) ||
        (priceSort === "Over ₹1,000" && p.price > 1000);
      const matchesRating =
        ratingFilter === "Any" ||
        (ratingFilter === "4★ & above" && p.rating >= 4) ||
        (ratingFilter === "4.5★ & above" && p.rating >= 4.5);
      return (
        matchesCategory &&
        matchesSearch &&
        matchesSection &&
        matchesPrice &&
        matchesRating
      );
    })
    .sort((a, b) => {
      if (sortBy === "Price: Low to High") return a.price - b.price;
      if (sortBy === "Price: High to Low") return b.price - a.price;
      if (sortBy === "Top Rated") return b.rating - a.rating;
      if (sortBy === "Newest") return b.createdAt.localeCompare(a.createdAt);
      return b.boughtCount - a.boughtCount;
    });

  const handleOpenDetail = (product: Product) => {
    setSelectedProduct(product);
    setQuantity(1);
  };

  const addToCart = (product: Product, cartQuantity: number = 1) => {
    setCart((previous) => {
      const existing = previous.find((item) => item.product.id === product.id);
      if (existing) {
        return previous.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + cartQuantity }
            : item,
        );
      }
      return [...previous, { product, quantity: cartQuantity }];
    });
  };

  const updateCartQuantity = (productId: string, nextQuantity: number) => {
    setCart((previous) =>
      previous.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, nextQuantity) }
          : item,
      ),
    );
  };

  const saveProfileChanges = () => {
    const name = profileDraftName.trim();
    const phone = profileDraftPhone.trim();
    if (!name || !phone) return;
    setBuyerName(name);
    setBuyerPhone(phone);
    localStorage.setItem("hunar-buyer-name", name);
    localStorage.setItem("hunar-buyer-phone", phone);
    setProfileSaved(true);
  };

  const saveAddressChanges = () => {
    const address = addressDraft.trim();
    if (!address) return;
    setBuyerAddress(address);
    localStorage.setItem("hunar-buyer-address", address);
    setAddressSaved(true);
  };

  const submitOrderReview = async (order: OrderItem) => {
    if (order.paymentStatus !== "Paid" || reviewSubmitting) return;

    const comment = reviewComment.trim();
    if (!comment) {
      setReviewError("Please write a short review.");
      return;
    }

    const product = products.find((item) => item.id === order.productId);
    if (!product) {
      setReviewError("Product details are unavailable.");
      return;
    }

    const alreadySubmitted =
      order.reviewSubmitted ||
      product.reviews?.some((review) => review.orderId === order.id);
    if (alreadySubmitted) {
      setReviewError("You have already reviewed this order.");
      return;
    }

    setReviewSubmitting(true);
    setReviewError("");

    try {
      const nextReviews = [
        ...(product.reviews || []),
        {
          id: `review_${order.id}`,
          author: buyerName || "Verified Buyer",
          rating: reviewRating,
          date: new Date().toISOString(),
          comment,
          verifiedBuyer: true,
          orderId: order.id,
        },
      ];
      const averageRating =
        nextReviews.reduce((sum, review) => sum + review.rating, 0) /
        nextReviews.length;

      product.reviews = nextReviews;
      product.reviewsCount = nextReviews.length;
      product.rating = Number(averageRating.toFixed(1));

      await saveProductToCloud(product);
      await updateOrderReviewStatus(order.id);
      setReviewOrderId(null);
      setReviewComment("");
      setReviewRating(5);
    } catch (error) {
      console.error("Could not submit product review:", error);
      setReviewError("Could not submit your review. Please try again.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleDirectBuy = async (product: Product, buyQuantity: number = 1) => {
    if (isOpeningPayment) return;
    setIsOpeningPayment(true);
    const localOrderId = `order_${Date.now()}`;

    try {
      const orderResponse = await createPaymentOrder({
        orderId: localOrderId,
        productId: product.id,
        productTitle: product.title,
        productPrice: product.price,
        productImage: product.imageUrl,
        quantity: buyQuantity,
        artisanTip: 0,
        includeQr: true,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
      });

      await onPlaceOrder({
        id: orderResponse.orderId,
        product,
        quantity: buyQuantity,
        totalAmount: orderResponse.amountInInr,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
        paymentStatus: "Pending",
        paymentMethod: "upi",
        razorpayOrderId: orderResponse.razorpayOrderId,
        orderDate: orderResponse.orderDate,
      });

      await openRazorpayUpiCheckout({
        order: orderResponse,
        productTitle: product.title,
        quantity: buyQuantity,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        preferredMethod: "upi",
        onSuccess: async (payload) => {
          try {
            const verification = await verifyPayment({
              orderId: orderResponse.orderId,
              razorpay_order_id: payload.razorpay_order_id,
              razorpay_payment_id: payload.razorpay_payment_id,
              razorpay_signature: payload.razorpay_signature,
            });
            await onUpdateOrderPayment(orderResponse.orderId, {
              paymentStatus: verification.paymentStatus,
              razorpayOrderId: verification.razorpayOrderId,
              razorpayPaymentId: verification.razorpayPaymentId,
              paymentMethod: verification.method || "upi",
              paymentError: verification.error || "",
            });
            setSelectedProduct(null);
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "Unable to verify payment.";
            await onUpdateOrderPayment(orderResponse.orderId, {
              paymentStatus: "Processing",
              razorpayOrderId: payload.razorpay_order_id,
              razorpayPaymentId: payload.razorpay_payment_id,
              paymentMethod: "upi",
              paymentError: message,
            });
            setSelectedProduct(null);
          }
        },
        onFailure: async (payload) => {
          const errorDescription =
            payload.error?.description ||
            payload.error?.reason ||
            "Payment was cancelled or declined.";
          await reportPaymentFailure({
            orderId: orderResponse.orderId,
            razorpayOrderId:
              payload.error?.metadata?.order_id ||
              orderResponse.razorpayOrderId,
            razorpayPaymentId: payload.error?.metadata?.payment_id || "",
            errorCode: payload.error?.code,
            errorDescription,
            errorReason: payload.error?.reason,
          }).catch(() => undefined);
          await onUpdateOrderPayment(orderResponse.orderId, {
            paymentStatus: "Failed",
            razorpayPaymentId: payload.error?.metadata?.payment_id || "",
            paymentMethod: "upi",
            paymentError: errorDescription,
          });
        },
        onDismiss: () => undefined,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to open Razorpay checkout.";
      window.alert(message);
    } finally {
      setIsOpeningPayment(false);
    }
  };

  const handleBuyCart = async () => {
    if (isOpeningPayment || cart.length === 0) return;

    setIsOpeningPayment(true);
    const cartTotal = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const cartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartProduct = new Product({
      id: `cart_${Date.now()}`,
      title: `Hunar-Setu Cart - ${cartQuantity} item${cartQuantity === 1 ? "" : "s"}`,
      brand: "Hunar Artisan SHG",
      category: "Cart Order",
      shortDescription: cart
        .map((item) => `${item.quantity} x ${item.product.title}`)
        .join(", "),
      longDescription: "Combined purchase of all items in the buyer cart.",
      price: cartTotal,
      imageUrl: cart[0].product.imageUrl,
      materials: "Handcrafted artisan products",
      highlights: {
        "Cart Items": String(cart.length),
        "Total Quantity": String(cartQuantity),
      },
      reviews: [],
      reviewsCount: 0,
      rating: 0,
      boughtCount: 0,
      inStock: true,
    });
    const localOrderId = `order_cart_${Date.now()}`;

    try {
      const orderResponse = await createPaymentOrder({
        orderId: localOrderId,
        productId: cartProduct.id,
        productTitle: cartProduct.title,
        productPrice: cartTotal,
        productImage: cartProduct.imageUrl,
        quantity: 1,
        artisanTip: 0,
        includeQr: true,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
      });

      await onPlaceOrder({
        id: orderResponse.orderId,
        product: cartProduct,
        quantity: 1,
        totalAmount: orderResponse.amountInInr,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
        paymentStatus: "Pending",
        paymentMethod: "upi",
        razorpayOrderId: orderResponse.razorpayOrderId,
        orderDate: orderResponse.orderDate,
      });

      await openRazorpayUpiCheckout({
        order: orderResponse,
        productTitle: cartProduct.title,
        quantity: 1,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        preferredMethod: "upi",
        onSuccess: async (payload) => {
          try {
            const verification = await verifyPayment({
              orderId: orderResponse.orderId,
              razorpay_order_id: payload.razorpay_order_id,
              razorpay_payment_id: payload.razorpay_payment_id,
              razorpay_signature: payload.razorpay_signature,
            });
            await onUpdateOrderPayment(orderResponse.orderId, {
              paymentStatus: verification.paymentStatus,
              razorpayOrderId: verification.razorpayOrderId,
              razorpayPaymentId: verification.razorpayPaymentId,
              paymentMethod: verification.method || "upi",
              paymentError: verification.error || "",
            });
            setCart([]);
            setMeView("orders");
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "Unable to verify payment.";
            await onUpdateOrderPayment(orderResponse.orderId, {
              paymentStatus: "Processing",
              razorpayOrderId: payload.razorpay_order_id,
              razorpayPaymentId: payload.razorpay_payment_id,
              paymentMethod: "upi",
              paymentError: message,
            });
            setCart([]);
            setMeView("orders");
          }
        },
        onFailure: async (payload) => {
          const errorDescription =
            payload.error?.description ||
            payload.error?.reason ||
            "Payment was cancelled or declined.";
          await reportPaymentFailure({
            orderId: orderResponse.orderId,
            razorpayOrderId:
              payload.error?.metadata?.order_id ||
              orderResponse.razorpayOrderId,
            razorpayPaymentId: payload.error?.metadata?.payment_id || "",
            errorCode: payload.error?.code,
            errorDescription,
            errorReason: payload.error?.reason,
          }).catch(() => undefined);
          await onUpdateOrderPayment(orderResponse.orderId, {
            paymentStatus: "Failed",
            razorpayPaymentId: payload.error?.metadata?.payment_id || "",
            paymentMethod: "upi",
            paymentError: errorDescription,
          });
        },
        onDismiss: () => undefined,
      });
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to open Razorpay checkout.",
      );
    } finally {
      setIsOpeningPayment(false);
    }
  };

  return (
    <div className="hs-page-shell min-h-screen text-slate-800 flex flex-col">
      {/* Top Buyer Header */}
      <header className="hs-nav sticky top-0 z-40 border-b border-slate-200/80">
        <div className="h-[72px] px-5 lg:px-8 flex items-center gap-5">
          <button
            id="buyer-back-home-btn"
            onClick={onBackToHome}
            className="shrink-0 flex items-center"
          >
            <img
              src={`${import.meta.env.BASE_URL}hunar-setu-logo.png`}
              alt="Hunar-Setu"
              className="h-[54px] w-auto object-contain"
            />
          </button>

          <div className="relative flex-1 max-w-[510px] mx-auto">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              id="buyer-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("buyer.searchPlaceholder")}
              className="w-full h-11 pl-12 pr-4 rounded-full border border-slate-200 bg-slate-50/70 text-sm text-slate-800 placeholder-slate-400"
            />
          </div>

          <button
            id="buyer-wishlist-btn"
            onClick={() => {
              setMeOpen(true);
              setMeView("wishlist");
            }}
            className="relative p-2 text-slate-800 hover:text-rose-500"
            title="My Wishlist"
          >
            <Heart className="w-6 h-6" />
            {wishlist.size > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                {wishlist.size}
              </span>
            )}
          </button>
          <button
            id="buyer-cart-btn"
            onClick={() => {
              setMeOpen(true);
              setMeView("cart");
            }}
            className="relative p-2 text-slate-800"
            title="My Cart"
          >
            <ShoppingCart className="w-6 h-6" />
            {cart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              id="buyer-me-btn"
              onClick={() => {
                setMeOpen((v) => !v);
                setMeView("menu");
              }}
              className="h-11 px-4 rounded-xl bg-[#0e4f49] text-white text-sm font-bold flex items-center gap-2"
            >
              <UserRound className="w-5 h-5" /> Profile{" "}
              <ChevronDown
                className={`w-4 h-4 transition-transform ${meOpen ? "rotate-180" : ""}`}
              />
            </button>

            {meOpen && (
              <div className="absolute right-0 top-[52px] w-[300px] rounded-2xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,42,36,0.18)] overflow-hidden">
                {meView === "menu" ? (
                  <>
                    <div className="px-4 py-4 flex items-center gap-3 border-b border-slate-100">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                        <UserRound className="w-5 h-5 text-slate-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">{buyerName}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {buyerEmail}
                        </p>
                      </div>
                    </div>
                    <div className="p-2 text-sm">
                      {[
                        ["cart", ShoppingCart, "My Cart"],
                        ["orders", Package, t("buyer.meOrders")],
                        ["wishlist", Heart, t("buyer.meWishlist")],
                        ["addresses", MapPin, t("buyer.meAddresses")],
                        ["profile", UserRound, t("buyer.meProfile")],
                        ["payments", CreditCard, t("buyer.mePayments")],
                      ].map(([key, Icon, label]) => (
                        <button
                          key={String(key)}
                          onClick={() => setMeView(key as typeof meView)}
                          className="w-full px-3 py-2.5 rounded-lg flex items-center gap-3 hover:bg-slate-50 text-slate-700 text-left"
                        >
                          <Icon className="w-4 h-4" /> {String(label)}
                        </button>
                      ))}
                    </div>
                    <div className="px-3 pb-2">
                      <LanguageSelector variant="me" />
                    </div>
                    <button
                      onClick={onBackToHome}
                      className="w-full px-5 py-3 border-t border-slate-100 flex items-center gap-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" /> {t("common.logout")}
                    </button>
                  </>
                ) : (
                  <div className="p-4 max-h-[480px] overflow-y-auto">
                    <button
                      onClick={() => setMeView("menu")}
                      className="mb-3 text-xs font-bold text-slate-500 hover:text-slate-900"
                    >
                      ← {t("buyer.backToMe")}
                    </button>
                    {meView === "cart" && (
                      <div>
                        <h3 className="font-bold text-slate-900 mb-3">
                          My Cart (
                          {cart.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                          items)
                        </h3>
                        {cart.length === 0 ? (
                          <div className="text-center py-8">
                            <ShoppingCart className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-sm text-slate-500">
                              Your cart is empty
                            </p>
                          </div>
                        ) : (
                          cart.map((item) => (
                            <div
                              key={item.product.id}
                              className="mb-2 p-3 rounded-xl border border-slate-200"
                            >
                              <button
                                onClick={() => handleOpenDetail(item.product)}
                                className="w-full flex gap-3 text-left"
                              >
                                <img
                                  src={item.product.imageUrl}
                                  alt=""
                                  className="w-14 h-14 rounded-lg object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold truncate">
                                    {item.product.title}
                                  </p>
                                  <p className="text-sm font-bold text-emerald-700 mt-1">
                                    ₹
                                    {(
                                      item.product.price * item.quantity
                                    ).toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </button>
                              <div className="mt-2 flex items-center justify-between">
                                <div className="flex items-center rounded-lg border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product.id,
                                        item.quantity - 1,
                                      )
                                    }
                                    className="px-2 py-1"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2 text-xs font-bold">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product.id,
                                        item.quantity + 1,
                                      )
                                    }
                                    className="px-2 py-1"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCart((previous) =>
                                      previous.filter(
                                        (cartItem) =>
                                          cartItem.product.id !==
                                          item.product.id,
                                      ),
                                    )
                                  }
                                  className="p-1.5 text-slate-400 hover:text-rose-600"
                                  title="Remove from cart"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                        {cart.length > 0 && (
                          <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-xs font-medium text-slate-500">
                                  Cart Total
                                </p>
                                <p className="text-xl font-black text-slate-900">
                                  ₹
                                  {cart
                                    .reduce(
                                      (sum, item) =>
                                        sum +
                                        item.product.price * item.quantity,
                                      0,
                                    )
                                    .toLocaleString("en-IN")}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleBuyCart()}
                                disabled={isOpeningPayment}
                                className="h-11 px-5 rounded-xl bg-[#0e4f49] hover:bg-[#12675f] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 text-white text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-900/10 transition-all"
                              >
                                <ShoppingBag className="w-4 h-4" />
                                {isOpeningPayment
                                  ? "Opening Checkout..."
                                  : "Buy All Items"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    {meView === "orders" && (
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-bold text-slate-900">
                            {t("buyer.meOrders")}
                          </h3>
                          {orders.filter(
                            (o) =>
                              o.buyerEmail.toLowerCase() ===
                              buyerEmail.toLowerCase(),
                          ).length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    "Delete all your order history?",
                                  )
                                )
                                  return;
                                const userOrders = orders.filter(
                                  (o) =>
                                    o.buyerEmail.toLowerCase() ===
                                    buyerEmail.toLowerCase(),
                                );
                                void Promise.all(
                                  userOrders.map((order) =>
                                    onDeleteOrder?.(order.id),
                                  ),
                                );
                              }}
                              className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete History
                            </button>
                          )}
                        </div>
                        {orders.filter(
                          (o) =>
                            o.buyerEmail.toLowerCase() ===
                            buyerEmail.toLowerCase(),
                        ).length === 0 ? (
                          <p className="text-sm text-slate-500 py-6 text-center">
                            {t("buyer.noOrders")}
                          </p>
                        ) : (
                          orders
                            .filter(
                              (o) =>
                                o.buyerEmail.toLowerCase() ===
                                buyerEmail.toLowerCase(),
                            )
                            .map((order) => {
                              const progressIndex =
                                order.productionStatus === "Completed"
                                  ? 3
                                  : order.productionStatus === "In Production"
                                    ? 2
                                    : order.productionStatus === "Assigned"
                                      ? 1
                                      : 0;
                              const timelineLabels = [
                                "Order Placed",
                                "Assigned to SHG",
                                "In Production",
                                "Completed / Shipped",
                              ];
                              const reviewProduct = products.find(
                                (product) => product.id === order.productId,
                              );
                              const reviewSubmitted =
                                order.reviewSubmitted ||
                                reviewProduct?.reviews?.some(
                                  (review) => review.orderId === order.id,
                                );

                              return (
                                <div
                                  key={order.id}
                                  className="mb-3 p-3 rounded-xl border border-slate-200"
                                >
                                  <div className="flex gap-3">
                                    <img
                                      src={order.productImage}
                                      alt=""
                                      className="w-14 h-14 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-bold truncate">
                                        {order.productTitle}
                                      </p>
                                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                        <span
                                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                            order.productionStatus === "Completed"
                                              ? "bg-emerald-100 text-emerald-800"
                                              : order.productionStatus === "In Production"
                                                ? "bg-blue-100 text-blue-800"
                                                : order.productionStatus === "Cancelled"
                                                  ? "bg-rose-100 text-rose-800"
                                                  : "bg-amber-100 text-amber-800"
                                          }`}
                                        >
                                          {order.productionStatus}
                                        </span>
                                        <span className="text-[10px] font-medium text-slate-400">
                                          {order.paymentStatus}
                                        </span>
                                      </div>
                                      <p className="text-sm font-bold mt-1">
                                        ₹{order.totalAmount}
                                      </p>
                                      {order.tentativeShipDate && (
                                        <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                                          Tentative ship date:{" "}
                                          {new Date(`${order.tentativeShipDate}T00:00:00`).toLocaleDateString()}
                                        </p>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (
                                          window.confirm(
                                            `Delete order for ${order.productTitle}?`,
                                          )
                                        )
                                          void onDeleteOrder?.(order.id);
                                      }}
                                      className="self-start p-1.5 text-slate-400 hover:text-rose-600"
                                      title="Delete order history"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  {order.productionStatus === "Cancelled" ? (
                                    <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                                      This order was cancelled
                                    </div>
                                  ) : (
                                    <div className="mt-4 mb-2 px-1">
                                      <div className="relative flex justify-between">
                                        <div className="absolute left-[8%] right-[8%] top-2 h-1 rounded-full bg-slate-200" />
                                        <div
                                          className="absolute left-[8%] top-2 h-1 rounded-full bg-emerald-500 transition-all duration-500"
                                          style={{ width: `${progressIndex * 28}%` }}
                                        />
                                        {timelineLabels.map((label, index) => (
                                          <div
                                            key={label}
                                            className="relative z-10 w-1/4 flex flex-col items-center"
                                          >
                                            <div
                                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                                index <= progressIndex
                                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                                  : "border-slate-300 bg-white text-slate-300"
                                              }`}
                                            >
                                              {index < progressIndex ? (
                                                <Check className="w-3 h-3" />
                                              ) : (
                                                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                              )}
                                            </div>
                                            <span
                                              className={`mt-1.5 text-[9px] leading-tight text-center ${
                                                index <= progressIndex
                                                  ? "font-bold text-emerald-700"
                                                  : "font-medium text-slate-400"
                                              }`}
                                            >
                                              {label}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {order.paymentStatus === "Paid" && (
                                    <div className="mt-3 border-t border-slate-100 pt-3">
                                      {reviewSubmitted ? (
                                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                                          <Check className="w-4 h-4" />
                                          Review submitted
                                        </div>
                                      ) : reviewOrderId === order.id ? (
                                        <div className="rounded-xl bg-slate-50 p-3">
                                          <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-slate-700">
                                              Rate this purchase
                                            </span>
                                            <div className="flex gap-1">
                                              {[1, 2, 3, 4, 5].map((rating) => (
                                                <button
                                                  key={rating}
                                                  type="button"
                                                  onClick={() => setReviewRating(rating)}
                                                  className="p-0.5"
                                                  aria-label={`Rate ${rating} stars`}
                                                >
                                                  <Star
                                                    className={`w-5 h-5 ${
                                                      rating <= reviewRating
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "text-slate-300"
                                                    }`}
                                                  />
                                                </button>
                                              ))}
                                            </div>
                                          </div>
                                          <textarea
                                            value={reviewComment}
                                            onChange={(event) => {
                                              setReviewComment(event.target.value);
                                              setReviewError("");
                                            }}
                                            maxLength={500}
                                            placeholder="Share your experience..."
                                            className="w-full h-20 resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
                                          />
                                          <p className="mt-1 text-right text-[10px] text-slate-400">
                                            {reviewComment.length}/500
                                          </p>
                                          {reviewError && (
                                            <p className="mt-2 text-xs font-medium text-rose-600">
                                              {reviewError}
                                            </p>
                                          )}
                                          <div className="mt-2 flex justify-end gap-2">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setReviewOrderId(null);
                                                setReviewComment("");
                                                setReviewError("");
                                              }}
                                              className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-600"
                                            >
                                              Cancel
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => void submitOrderReview(order)}
                                              disabled={reviewSubmitting}
                                              className="h-8 px-3 rounded-lg bg-[#0e4f49] text-xs font-bold text-white disabled:opacity-60"
                                            >
                                              {reviewSubmitting ? "Submitting..." : "Submit Review"}
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setReviewOrderId(order.id);
                                            setReviewRating(5);
                                            setReviewComment("");
                                            setReviewError("");
                                          }}
                                          className="h-9 px-3 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                                        >
                                          Write a Review
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                        )}
                      </div>
                    )}
                    {meView === "wishlist" && (
                      <div>
                        <h3 className="font-bold text-slate-900 mb-3">
                          {t("buyer.meWishlist")}
                        </h3>
                        {wishlist.size === 0 ? (
                          <p className="text-sm text-slate-500 py-6 text-center">
                            {t("buyer.emptyWishlist")}
                          </p>
                        ) : (
                          products
                            .filter((p) => wishlist.has(p.id))
                            .map((p) => (
                              <button
                                key={p.id}
                                onClick={() => handleOpenDetail(p)}
                                className="w-full mb-2 p-2 rounded-xl border border-slate-200 flex gap-3 text-left"
                              >
                                <img
                                  src={p.imageUrl}
                                  alt=""
                                  className="w-14 h-14 rounded-lg object-cover"
                                />
                                <div>
                                  <p className="text-sm font-bold">{p.title}</p>
                                  <p className="text-sm text-emerald-700">
                                    ₹{p.price}
                                  </p>
                                </div>
                              </button>
                            ))
                        )}
                      </div>
                    )}
                    {meView === "addresses" && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center">
                            <MapPin className="w-4 h-4 text-emerald-700" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">
                              {t("buyer.deliveryAddress")}
                            </h3>
                            <p className="text-[11px] text-slate-500">
                              Update your delivery details
                            </p>
                          </div>
                        </div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                          Full address
                        </label>
                        <textarea
                          value={addressDraft}
                          onChange={(e) => {
                            setAddressDraft(e.target.value);
                            setAddressSaved(false);
                          }}
                          rows={4}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                        <button
                          type="button"
                          onClick={saveAddressChanges}
                          disabled={
                            !addressDraft.trim() ||
                            addressDraft.trim() === buyerAddress
                          }
                          className="mt-3 w-full h-10 rounded-xl bg-[#0e4f49] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                        >
                          {addressSaved ? (
                            <>
                              <Check className="w-4 h-4" /> Address saved
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" /> Save changes
                            </>
                          )}
                        </button>
                      </div>
                    )}
                    {meView === "profile" && (
                      <div>
                        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-4 mb-4 flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-[#0e4f49] text-white flex items-center justify-center text-lg font-bold">
                            {buyerName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {buyerName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {buyerEmail}
                            </p>
                          </div>
                        </div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                          {t("buyer.profileName")}
                        </label>
                        <input
                          value={profileDraftName}
                          onChange={(e) => {
                            setProfileDraftName(e.target.value);
                            setProfileSaved(false);
                          }}
                          className="w-full mb-3 h-10 px-3 rounded-lg border border-slate-200 text-sm"
                        />
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                          {t("buyer.profilePhone")}
                        </label>
                        <input
                          value={profileDraftPhone}
                          onChange={(e) => {
                            setProfileDraftPhone(e.target.value);
                            setProfileSaved(false);
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                        />
                        <button
                          type="button"
                          onClick={saveProfileChanges}
                          disabled={
                            !profileDraftName.trim() ||
                            !profileDraftPhone.trim()
                          }
                          className="mt-4 w-full h-10 rounded-xl bg-[#0e4f49] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                        >
                          {profileSaved ? (
                            <>
                              <Check className="w-4 h-4" /> Profile saved
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" /> Save changes
                            </>
                          )}
                        </button>
                      </div>
                    )}
                    {meView === "payments" && (
                      <div>
                        <h3 className="font-bold text-slate-900 mb-3">
                          {t("buyer.mePayments")}
                        </h3>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                          <CreditCard className="w-5 h-5 text-emerald-700" />
                          <div>
                            <p className="text-sm font-bold">
                              UPI / Cards / COD
                            </p>
                            <p className="text-xs text-slate-500">
                              {t("buyer.secureCheckout")}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="h-10 px-5 lg:px-8 flex items-center gap-2 overflow-x-auto border-t border-slate-100">
          {categories.map((cat) => (
            <button
              key={cat}
              id={`cat-filter-${cat.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full whitespace-nowrap text-xs font-semibold ${
                selectedCategory === cat
                  ? "bg-[#0e4f49] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat === "All"
                ? t("common.all")
                : t(`buyer.categories.${cat}`, { defaultValue: cat })}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative min-h-[230px] rounded-2xl overflow-hidden mb-5 bg-[#eef5ef] border border-slate-100">
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(238,245,239,1) 0%, rgba(238,245,239,.98) 42%, rgba(238,245,239,.15) 72%), url(https://images.unsplash.com/photo-1604881991720-f91add269bed?w=1200&auto=format&fit=crop&q=85) center 35%/cover no-repeat",
            }}
          />
          <div className="relative z-10 p-8 sm:p-10 max-w-xl">
            <h1 className="text-3xl sm:text-[38px] leading-tight font-extrabold text-[#0d514a] mb-3">
              {t("buyer.bannerTitle")}
            </h1>
            <p className="text-sm text-slate-700 font-medium max-w-md mb-5">
              {t("buyer.bannerDesc")}
            </p>
            <button className="h-10 px-5 rounded-full bg-[#0e4f49] text-white text-sm font-bold flex items-center gap-2">
              {t("buyer.shopPurpose")} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {[
            [
              "premium",
              Crown,
              t("buyer.sectionPremium"),
              t("buyer.sectionPremiumDesc"),
            ],
            [
              "daily",
              Gift,
              t("buyer.sectionDaily"),
              t("buyer.sectionDailyDesc"),
            ],
            [
              "general",
              Star,
              t("buyer.sectionGeneral"),
              t("buyer.sectionGeneralDesc"),
            ],
          ].map(([key, Icon, title, subtitle]) => {
            const isActive = marketSection === key;
            const styles =
              key === "premium"
                ? {
                    active: "border-amber-400 bg-gradient-to-r from-amber-50 to-yellow-100 shadow-md shadow-amber-100/70",
                    idle: "border-amber-200 bg-amber-50/80 hover:border-amber-400 hover:bg-amber-100",
                    icon: "text-amber-600",
                    arrow: "text-amber-600",
                  }
                : key === "daily"
                  ? {
                      active: "border-teal-500 bg-gradient-to-r from-teal-50 to-emerald-100 shadow-md shadow-teal-100/70",
                      idle: "border-teal-200 bg-teal-50/80 hover:border-teal-500 hover:bg-teal-100",
                      icon: "text-teal-700",
                      arrow: "text-teal-700",
                    }
                  : {
                      active: "border-orange-400 bg-gradient-to-r from-orange-50 to-rose-100 shadow-md shadow-orange-100/70",
                      idle: "border-orange-200 bg-orange-50/80 hover:border-orange-400 hover:bg-orange-100",
                      icon: "text-orange-600",
                      arrow: "text-orange-600",
                    };

            return (
              <button
                key={String(key)}
                onClick={() => setMarketSection(key as typeof marketSection)}
                className={`group h-[68px] px-5 rounded-xl border-2 flex items-center gap-3 text-left shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg ${
                  isActive ? styles.active : styles.idle
                }`}
              >
                <Icon className={`w-8 h-8 shrink-0 ${styles.icon}`} />
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-slate-900">
                    {String(title)}
                  </span>
                  <span className="block text-xs font-medium text-slate-600">
                    {String(subtitle)}
                  </span>
                </span>
                <ArrowRight className={`w-5 h-5 shrink-0 ml-auto transition-transform duration-300 group-hover:translate-x-1 ${styles.arrow}`} />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mb-5 overflow-x-auto no-scrollbar">
          <span className="text-sm font-bold text-slate-700 mr-1">
            {t("buyer.filterBy")}
          </span>
          <select
            value={priceSort}
            onChange={(e) => setPriceSort(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
          >
            <option value="Any">{t("common.all")}</option>
            <option value="Under ₹500">{t("buyer.under500")}</option>
            <option value="₹500 - ₹1,000">{t("buyer.range500")}</option>
            <option value="Over ₹1,000">{t("buyer.over1000")}</option>
          </select>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
          >
            <option value="Any">{t("common.all")}</option>
            <option value="4★ & above">4★ {t("buyer.andAbove")}</option>
            <option value="4.5★ & above">4.5★ {t("buyer.andAbove")}</option>
          </select>
          <div className="ml-auto flex items-center gap-2 shrink-0">
            <span className="text-sm font-bold text-slate-700">
              {t("buyer.sortBy")}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
            >
              <option value="Featured">{t("buyer.featured")}</option>
              <option value="Price: Low to High">{t("buyer.priceLow")}</option>
              <option value="Price: High to Low">{t("buyer.priceHigh")}</option>
              <option value="Top Rated">{t("buyer.topRated")}</option>
              <option value="Newest">{t("buyer.newest")}</option>
            </select>
          </div>
        </div>

        {/* Product Grid - Per requirements: outside buyer only sees product photo, title or brand in one line, and price */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            {t("buyer.catalogHeading", { count: filteredProducts.length })}
          </h2>
          <span className="text-xs text-slate-500">
            {t("buyer.clickToInspect")}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">
              {t("buyer.noProducts")}
            </p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-3 text-xs text-emerald-600 font-semibold hover:underline"
            >
              {t("buyer.resetFilters")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                id={`product-card-${product.id}`}
                onClick={() => handleOpenDetail(product)}
                className="group cursor-pointer bg-white rounded-xl border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
              >
                {/* Product Photo */}
                <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <button
                    id={`wishlist-${product.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setWishlist((prev) => {
                        const next = new Set(prev);
                        if (next.has(product.id)) next.delete(product.id);
                        else next.add(product.id);
                        return next;
                      });
                    }}
                    className="absolute top-2.5 left-2.5 w-9 h-9 rounded-full bg-white/95 text-slate-700 flex items-center justify-center shadow-sm"
                  >
                    <Heart
                      className={`w-4 h-4 ${wishlist.has(product.id) ? "fill-rose-500 text-rose-500" : ""}`}
                    />
                  </button>
                  <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-700 shadow-xs flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{product.rating}</span>
                  </div>
                </div>

                {/* Per Requirement: Outside buyer only see product photo and it title or brand in one line, price */}
                <div className="p-4 flex flex-col flex-1 justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide truncate">
                      {product.brand}
                    </p>
                    <h3
                      className="text-sm font-medium text-slate-900 truncate mt-0.5 group-hover:text-emerald-700 transition-colors"
                      title={product.title}
                    >
                      {product.title}
                    </h3>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-normal">
                        {t("buyer.priceLabel")}{" "}
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, 1);
                      }}
                      className="h-9 px-3 rounded-lg bg-[#0e4f49] text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* DETAILED PRODUCT MODAL (Opens on clicking anywhere in card) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden relative max-h-[92vh] flex flex-col">
            {/* Modal Header Bar */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/70">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-xs">
                  {selectedProduct.category}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {t("buyer.collectiveProduct")}
                </span>
              </div>
              <button
                id="close-product-detail-btn"
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="overflow-y-auto p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Image & Quick Guarantees */}
              <div className="space-y-4">
                <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <p className="text-[11px] font-semibold text-slate-700">
                      {t("buyer.authentic")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {t("buyer.ruralCertified")}
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <HeartHandshake className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <p className="text-[11px] font-semibold text-slate-700">
                      {t("buyer.directShg")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {t("buyer.zeroMiddlemen")}
                    </p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <Truck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <p className="text-[11px] font-semibold text-slate-700">
                      {t("buyer.safeShipping")}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {t("buyer.directPackaging")}
                    </p>
                  </div>
                </div>

                {/* Material Details */}
                <div className="bg-amber-50/60 border border-amber-200/60 rounded-xl p-4 text-xs">
                  <span className="font-semibold text-amber-900 block mb-1">
                    {t("buyer.madeOf")}
                  </span>
                  <p className="text-amber-800 leading-relaxed">
                    {selectedProduct.materials}
                  </p>
                </div>
              </div>

              {/* Right Column: Full Specifications, Highlights & Actions */}
              <div className="flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                      {selectedProduct.brand}
                    </p>
                    <span className="text-xs text-slate-500 font-medium">
                      {selectedProduct.boughtCount}+ bought this season
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug mb-3">
                    {selectedProduct.title}
                  </h2>

                  {/* Rating summary */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-slate-800">
                      {selectedProduct.rating}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({selectedProduct.reviewsCount} verified reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-5 flex items-baseline gap-3">
                    <span className="text-3xl font-extrabold text-slate-900">
                      ₹{selectedProduct.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-emerald-700 font-semibold bg-emerald-100 px-2 py-0.5 rounded-sm">
                      Inclusive of all rural craft cess
                    </span>
                  </div>

                  {/* Short & Long Description */}
                  <div className="space-y-3 mb-5">
                    <div>
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1">
                        {t("buyer.overview")}
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium">
                        {selectedProduct.shortDescription}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1">
                        {t("buyer.storyCraft")}
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {selectedProduct.longDescription}
                      </p>
                    </div>
                  </div>

                  {/* Product Highlights with different title/attributes */}
                  {selectedProduct.highlights &&
                    Object.keys(selectedProduct.highlights).length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-xs font-bold uppercase text-slate-900 tracking-wider mb-2 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />{" "}
                          Product Highlights
                        </h4>
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white text-xs">
                          {Object.entries(selectedProduct.highlights).map(
                            ([key, value]) => (
                              <div key={key} className="grid grid-cols-2 p-2.5">
                                <span className="font-semibold text-slate-700">
                                  {key}
                                </span>
                                <span className="text-slate-600">{value}</span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                  {/* Customer Reviews Section */}
                  <div className="mb-6">
                    <h4 className="text-xs font-bold uppercase text-slate-900 tracking-wider mb-2">
                      Customer Reviews ({selectedProduct.reviews?.length || 0})
                    </h4>
                    <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1">
                      {selectedProduct.reviews &&
                      selectedProduct.reviews.length > 0 ? (
                        selectedProduct.reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs"
                          >
                            <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-800">
                                {rev.author}
                              </span>
                              {rev.verifiedBuyer && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                                  <ShieldCheck className="w-3 h-3" />
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                              <div className="flex text-amber-400">
                                {[...Array(rev.rating)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className="w-3 h-3 fill-amber-400"
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-slate-600 italic font-normal">
                              "{rev.comment}"
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 italic">
                          {t("buyer.beFirstReview")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Quantity Selection & Buy Now CTA */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      {t("buyer.quantityToBuy")}
                    </span>
                    <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                      <button
                        id="decrease-quantity-btn"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 py-1 text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 py-1 text-xs font-bold text-slate-800">
                        {quantity}
                      </span>
                      <button
                        id="increase-quantity-btn"
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-3 py-1 text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => addToCart(selectedProduct, quantity)}
                      className="py-3 px-4 bg-white border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-semibold rounded-xl flex items-center justify-center gap-2 text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" /> Add to cart
                    </button>
                    <button
                      id="buyer-buy-now-btn"
                      onClick={() =>
                        void handleDirectBuy(selectedProduct, quantity)
                      }
                      disabled={isOpeningPayment}
                      className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {isOpeningPayment
                        ? t("buyer.openingRazorpay")
                        : t("buyer.buyNow", {
                            total: (
                              selectedProduct.price * quantity
                            ).toLocaleString("en-IN"),
                          })}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
