import React, { useEffect, useRef, useState } from "react";
import {
  Users,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  HeartHandshake,
  Lock,
  KeyRound,
  Quote,
  TrendingUp,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Hammer,
  Handshake,
  Coins,
} from "lucide-react";
import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { RoleAuthModal } from "./RoleAuthModal";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "./LanguageSelector";

interface LandingHeroProps {
  onSelectRole: (role: "shg" | "buyer" | "admin", userEmail?: string) => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ onSelectRole }) => {
  const { t } = useTranslation();
  const [activeModal, setActiveModal] = useState<
    "shg" | "buyer" | "admin" | null
  >(null);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState("");
  const storyScrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finishRedirectSignIn = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!result) return;

        const role = sessionStorage.getItem("hunar_google_redirect_role");
        sessionStorage.removeItem("hunar_google_redirect_role");
        if (role === "shg" || role === "buyer") {
          setActiveModal(null);
          onSelectRole(role, result.user.email || undefined);
        }
      } catch (err: any) {
        const code = err?.code || "";
        setGoogleAuthError(
          code === "auth/unauthorized-domain"
            ? "Google sign-in is blocked on this domain. Add this website domain in Firebase Authentication authorized domains."
            : "Google sign-in could not be completed. Please try again.",
        );
      }
    };

    void finishRedirectSignIn();
  }, [onSelectRole]);

  useEffect(() => {
    setGoogleAuthError("");
  }, [activeModal]);

  const scrollSuccessStories = (direction: -1 | 1) => {
    storyScrollerRef.current?.scrollBy({
      left: direction * 360,
      behavior: "smooth",
    });
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const username = adminUsername.trim();
    const password = adminPassword.trim();

    if (!username) {
      setAdminError("Please enter the admin username.");
      return;
    }

    if (!password) {
      setAdminError("Please enter the admin password.");
      return;
    }

    if (username === "admin" && password === "admin123") {
      setAdminError("");
      setActiveModal(null);
      onSelectRole("admin");
    } else {
      setAdminError(
        "Invalid credentials. Use username: admin and password: admin123",
      );
    }
  };

  const handleGoogleAuth = async (role: "shg" | "buyer") => {
    setAuthLoading(true);
    setGoogleAuthError("");
    try {
      const res = await signInWithPopup(auth, googleProvider);
      setAuthLoading(false);
      setActiveModal(null);
      onSelectRole(role, res.user.email || undefined);
    } catch (err: any) {
      setAuthLoading(false);
      const code = err?.code || "";

      if (
        code === "auth/popup-blocked" ||
        code === "auth/popup-closed-by-user"
      ) {
        try {
          sessionStorage.setItem("hunar_google_redirect_role", role);
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: any) {
          const redirectCode = redirectErr?.code || "";
          setGoogleAuthError(
            redirectCode === "auth/unauthorized-domain"
              ? "Google sign-in is blocked on this domain. Add this website domain in Firebase Authentication authorized domains."
              : "Google sign-in could not open. Please allow popups or try again.",
          );
          return;
        }
      }

      if (code === "auth/cancelled-popup-request") return;

      setGoogleAuthError(
        code === "auth/unauthorized-domain"
          ? "Google sign-in is blocked on this domain. Add this website domain in Firebase Authentication authorized domains."
          : code === "auth/account-exists-with-different-credential"
            ? "This Google account is linked differently. Try signing in with its original sign-in method."
            : "Google sign-in failed. Please try again.",
      );
    }
  };

  return (
    <main className="hs-page-shell min-h-screen text-[#10201c] overflow-hidden">
      {/* =====================================================
        NAVBAR
    ===================================================== */}

      <nav className="hs-nav sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[76px] flex items-center justify-between">
            {/* Logo */}
            <a
              href="#"
              className="flex items-center"
              aria-label="Hunar Setu home"
            >
              <img
                src={`${import.meta.env.BASE_URL}hunar-setu-logo.png`}
                alt="Hunar Setu - Skills, Self-Reliance, A Better Tomorrow"
                className="h-[75px] w-[85px] object-contain"
              />
            </a>

            {/* Navigation */}
            <div className="hidden lg:flex items-center gap-9 text-lg font-semibold text-slate-600 ">
              <a
                href="#about"
                className="hover:text-teal-700 transition-colors"
              >
                {t("landing.navAbout")}
              </a>

              <a
                href="#how-it-works"
                className="hover:text-teal-700 transition-colors"
              >
                {t("landing.navHow")}
              </a>

              <a
                href="#roles"
                className="hover:text-teal-700 transition-colors"
              >
                {t("landing.navPortals")}
              </a>

              <a
                href="#success-stories"
                className="hover:text-teal-700 transition-colors"
              >
                {t("landing.navStories")}
              </a>
            </div>

            {/* Login & Language */}
            <div className="flex items-center gap-2">
              <LanguageSelector variant="navbar" />

              <button
                onClick={() => setActiveModal("shg")}
                className="hidden sm:flex hs-btn hs-btn-soft text-xs"
              >
                <Users className="w-4 h-4" />
                {t("landing.shgPortalBtn")}
              </button>

              <button
                onClick={() => setActiveModal("buyer")}
                className="hs-btn hs-btn-dark text-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {t("landing.buyerPortalBtn")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* =====================================================
        HERO
    ===================================================== */}

      <section id="about" className="relative hs-grid-bg overflow-hidden">
        <div className="hs-hero-glow left-[-180px] top-[-80px]" />
        <div className="hs-hero-glow right-[-160px] bottom-[-160px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT */}

            <div className="lg:col-span-7 relative z-10 hs-fade-up">
              <h1 className="px-1 pb-2 -mx-1 text-[44px] sm:text-[58px] lg:text-[60px] leading-[1.05] font-black tracking-[-0.03em]">
                <span className="block text-slate-900">
                  {t("landing.heroEmpowering")}
                </span>
                <span className="block text-slate-900">
                  {t("landing.heroWomen")}
                </span>
                <span className="block hs-gradient-text">
                  {t("landing.heroTransforming")}
                </span>
                <span className="block hs-gradient-text">
                  {t("landing.heroSkills")}
                </span>
                <span className="block text-slate-900">
                  {t("landing.heroFuture")}
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base sm:text-lg leading-7 sm:leading-8 text-slate-600">
                {t("landing.heroDescription")}
              </p>

              {/* CTA */}

              <div
                id="roles"
                className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3"
              >
                <button
                  onClick={() => setActiveModal("shg")}
                  className="hs-btn hs-btn-primary min-h-[55px] px-6"
                >
                  <Users className="w-5 h-5" />

                  {t("landing.joinShg")}

                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveModal("buyer")}
                  className="hs-btn hs-btn-dark min-h-[55px] px-6"
                >
                  <ShoppingBag className="w-5 h-5" />

                  {t("landing.exploreMarketplace")}

                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveModal("admin")}
                  className="hs-btn bg-yellow-500 border border-slate-400 text-slate-900 min-h-[55px] px-6"
                >
                  <ShieldCheck className="w-5 h-5 text-teal-700" />
                  {t("common.admin", { defaultValue: "Admin" })}
                </button>
              </div>

              {/* TRUST */}

              <div className="mt-8 flex flex-wrap gap-x-7 gap-y-5 text-lg text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-700" />
                  {t("landing.verifiedShgs")}
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-700" />
                  {t("landing.directMarket")}
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-700" />
                  {t("landing.skillLearning")}
                </div>
              </div>
            </div>

            {/* RIGHT VISUAL */}

            <div className="lg:col-span-5 relative">
              <div className="relative">
                {/* Decorative card */}

                <div className="absolute -top-6 -right-5 z-20 hs-glass rounded-2xl px-4 py-3 shadow-xl hs-float">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-200 flex items-center justify-center">
                      <PackageCheck className="w-5 h-5 text-amber-600" />
                    </div>

                    <div>
                      <div className="text-xs text-slate-800">
                        {t("landing.ordersConnected")}
                      </div>

                      <div className="font-extrabold text-slate-900">
                        {t("landing.directToMarket")}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main image */}

                <div className="relative overflow-hidden rounded-[28px] border-[6px] border-white shadow-[0_28px_70px_rgba(15,42,36,0.16)]">
                  <img
                    src={`${import.meta.env.BASE_URL}indian-artisans.png`}
                    alt="Indian women artisans crafting colorful traditional products"
                    className="hs-image w-full h-[460px] sm:h-[500px] lg:h-[520px] object-cover object-[center_38%]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#10201c]/85 via-transparent to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                    <div className="text-sm uppercase tracking-[0.18em] text-teal-500 font-bold">
                      HUNAR SETU
                    </div>

                    <h2 className="text-2xl font-extrabold mt-2">
                      {t("landing.heroImageTitle")}
                    </h2>

                    <p className="text-sm text-white/70 mt-2 max-w-md">
                      {t("landing.heroImageDesc")}
                    </p>
                  </div>
                </div>

                {/* Floating metric */}

                <div className="absolute -bottom-11 -left-6 z-20 hs-glass rounded-2xl px-5 py-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-teal-200 flex items-center justify-center">
                      <HeartHandshake className="w-5 h-5 text-teal-900" />
                    </div>

                    <div>
                      <div className="text-xl font-black text-slate-900">
                        SHG → Market
                      </div>

                      <div className="text-xs text-slate-500">
                        {t("landing.widerAudience")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
        VALUE STRIP
    ===================================================== */}

      <section className="relative z-20 -mt-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="hs-card relative bg-white px-3 py-5 sm:px-6 sm:py-7">
            <div className="absolute left-[12.5%] right-[12.5%] top-[49px] hidden md:block h-[2px] bg-slate-200" />
            <div className="absolute left-[12.5%] w-[56.25%] top-[49px] hidden md:block h-[2px] bg-gradient-to-r from-teal-600 via-teal-400 to-amber-400" />
            <div className="relative grid grid-cols-2 md:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-0">
              {[
                {
                  number: "01",
                  title: t("landing.valueLearn"),
                  desc: t("landing.valueLearnDesc"),
                  icon: GraduationCap,
                  color: "bg-teal-700 text-white",
                },
                {
                  number: "02",
                  title: t("landing.valueCreate"),
                  desc: t("landing.valueCreateDesc"),
                  icon: Hammer,
                  color: "bg-teal-600 text-white",
                },
                {
                  number: "03",
                  title: t("landing.valueConnect"),
                  desc: t("landing.valueConnectDesc"),
                  icon: Handshake,
                  color: "bg-teal-500 text-white",
                },
                {
                  number: "04",
                  title: t("landing.valueEarn"),
                  desc: t("landing.valueEarnDesc"),
                  icon: Coins,
                  color: "bg-amber-500 text-slate-950",
                },
              ].map(({ number, title, desc, icon: Icon, color }) => (
                <div
                  key={number}
                  className="relative min-h-[150px] flex flex-col items-center text-center px-2 md:px-5"
                >
                  <div
                    className={`relative z-10 w-14 h-14 rounded-2xl ${color} shadow-lg flex items-center justify-center border-4 border-white`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="mt-4 text-sm font-black tracking-[0.18em] text-slate-400">
                    Milestone {number}
                  </div>
                  <div className="mt-1 font-black text-slate-900 text-xl sm:text-[23px]">
                    {title}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-slate-500">
                    {desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
        HOW IT WORKS
    ===================================================== */}

      <section id="how-it-works" className="hs-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <div className="hs-badge hs-badge-amber mb-4">
              {t("landing.howBadge")}
            </div>

            <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
              {t("landing.onePlatform")}
              <span className="block text-teal-700">
                {t("landing.threeJourneys")}
              </span>
            </h2>

            <p className="mt-4 text-slate-600 leading-relaxed">
              {t("landing.howDescription")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* SHG */}

            <div className="hs-card p-7">
              <div className=" w-full h-14 rounded-2xl bg-teal-100 flex items-center justify-center mb-6 border border-teal-400">
                <Users className="w-7 h-7 text-teal-800" />
              </div>

              <div className="text-xl uppercase tracking-wider font-bold text-teal-700  flex gap-2 items-center">
                {t("landing.forShgs")}
              </div>

              <h2 className="text-2xl font-black mt-2">
                {t("landing.shgLearn")}
                <br />
                {t("landing.shgCreate")}
                <br />
                {t("landing.shgFuture")}
              </h2>

              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {t("landing.shgDescription")}
              </p>

              <button
                onClick={() => setActiveModal("shg")}
                className="mt-7 hs-btn hs-btn-soft w-full"
              >
                {t("landing.shgPortalBtn")}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* BUYER */}

            <div className="hs-card p-7">
              <div className=" w-full h-14 rounded-2xl bg-amber-100 flex items-center justify-center mb-6 border border-amber-400">
                <ShoppingBag className="w-7 h-7 text-amber-800" />
              </div>

              <div className="text-xl uppercase tracking-wider font-bold text-amber-700  flex gap-2 items-center ">
                {t("landing.forBuyers")}
              </div>

              <h2 className="text-2xl font-black mt-2">
                {t("landing.buyerDiscover")}
                <br />
                {t("landing.buyerQuality")}
                <br />
                {t("landing.buyerSupport")}
              </h2>

              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {t("landing.buyerDescription")}
              </p>

              <button
                onClick={() => setActiveModal("buyer")}
                className="mt-13 hs-btn bg-amber-400 hover:bg-amber-500 text-black w-full"
              >
                {t("landing.exploreMarketplace")}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* ADMIN */}

            <div className="hs-card p-7">
              <div className=" w-full h-14 rounded-2xl bg-slate-200 flex items-center justify-center mb-6 border border-slate-500">
                <ShieldCheck className="w-7 h-7 text-slate-800" />
              </div>

              <div className="text-xl uppercase tracking-wider font-bold text-slate-500  flex gap-2 items-center">
                {t("landing.forOperations")}
              </div>

              <h2 className="text-2xl font-black mt-2">
                {t("landing.operationsManage")}
                <br />
                {t("landing.operationsEmpower")}
                <br />
                {t("landing.operationsGrowth")}
              </h2>

              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {t("landing.operationsDescription")}
              </p>

              <button
                onClick={() => setActiveModal("admin")}
                className="mt-13 hs-btn hs-btn-dark w-full"
              >
                {t("landing.openAdmin")}
                <ShieldCheck className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
        SUCCESS STORIES
    ===================================================== */}

      <section id="success-stories" className="hs-section bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
            <div className="text-left max-w-3xl">
              <div className="hs-badge hs-badge-green mb-4 boarder-green-800">
                {t("landing.storiesBadge")}
              </div>

              <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
                {t("landing.storiesTitle")}
                <span className="block text-teal-700">
                  {t("landing.storiesHighlight")}
                </span>
              </h2>

              <p className="mt-4 text-slate-900 leading-relaxed">
                {t("landing.storiesDescription")}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollSuccessStories(-1)}
                className="w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-700 shadow-sm flex items-center justify-center transition-colors"
                aria-label="Scroll success stories left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollSuccessStories(1)}
                className="w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-700 shadow-sm flex items-center justify-center transition-colors"
                aria-label="Scroll success stories right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={storyScrollerRef}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-5"
            style={{ scrollbarWidth: "thin" }}
          >
            {[
              {
                initials: "AS",
                name: "Asha Sharma",
                role: t("landing.roleAsha"),
                story: t("landing.storyAsha"),
                metric: t("landing.incomeAsha"),
                avatar: "bg-teal-100 border-teal-200 text-teal-800",
                quote: "text-teal-600/40",
                metricColor: "text-teal-700",
              },
              {
                initials: "RM",
                name: "Rina Mandal",
                role: t("landing.roleRina"),
                story: t("landing.storyRina"),
                metric: t("landing.buyersRina"),
                avatar: "bg-amber-100 border-amber-200 text-amber-800",
                quote: "text-amber-600/40",
                metricColor: "text-amber-700",
              },
              {
                initials: "SK",
                name: "Sangita Kumari",
                role: t("landing.roleSangita"),
                story: t("landing.storySangita"),
                metric: t("landing.empoweredSangita"),
                avatar: "bg-slate-100 border-slate-200 text-slate-800",
                quote: "text-slate-500/40",
                metricColor: "text-slate-700",
              },
              {
                initials: "PD",
                name: "Priya Das",
                role: "Pottery Artisan • Odisha",
                story:
                  "The skill training helped our group improve quality and accept repeat orders with confidence.",
                metric: "Monthly income increased by 65%",
                avatar: "bg-rose-100 border-rose-200 text-rose-800",
                quote: "text-rose-500/40",
                metricColor: "text-rose-700",
              },
              {
                initials: "MN",
                name: "Meena Nanda",
                role: "Natural Fiber SHG • Assam",
                story:
                  "Hunar Setu connected our handmade baskets with buyers who value local craft and fair trade.",
                metric: "12 new buyers this season",
                avatar: "bg-violet-100 border-violet-200 text-violet-800",
                quote: "text-violet-500/40",
                metricColor: "text-violet-700",
              },
              {
                initials: "LG",
                name: "Lakshmi Goud",
                role: "Textile Weaving Group • Telangana",
                story:
                  "We learned packaging, pricing and market quality standards that made our products ready for export.",
                metric: "First bulk order delivered",
                avatar: "bg-cyan-100 border-cyan-200 text-cyan-800",
                quote: "text-cyan-500/40",
                metricColor: "text-cyan-700",
              },
            ].map((story) => (
              <article
                key={story.name}
                className="hs-card p-7 flex flex-col min-w-[300px] sm:min-w-[350px] lg:min-w-[390px] snap-start"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-12 h-12 rounded-full border flex items-center justify-center font-black ${story.avatar}`}
                  >
                    {story.initials}
                  </div>
                  <Quote className={`w-7 h-7 ${story.quote}`} />
                </div>

                <p className="mt-6 text-lg font-bold leading-8 text-slate-800 flex-1">
                  "{story.story}"
                </p>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <div className="font-black text-slate-900">{story.name}</div>
                  <div className="text-sm text-slate-500 mt-1">
                    {story.role}
                  </div>
                  <div
                    className={`mt-4 inline-flex items-center gap-2 text-xs font-bold ${story.metricColor}`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    {story.metric}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
        FINAL CTA
    ===================================================== */}

      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] bg-[#10201c] p-8 sm:p-12 lg:p-16 text-white">
            <div className="absolute w-80 h-80 bg-teal-500/20 rounded-full blur-3xl -right-20 -top-20" />
            <div className="absolute w-60 h-60 bg-amber-400/10 rounded-full blur-3xl -left-20 -bottom-20" />

            <div className="relative max-w-3xl">
              <div className="hs-badge hs-badge-dark">HUNAR SETU</div>

              <h2 className="mt-5 text-4xl sm:text-5xl font-black tracking-tight">
                {t("landing.ctaTitle")}
                <span className="block text-teal-300">
                  {t("landing.ctaHighlight")}
                </span>
              </h2>

              <p className="mt-5 text-white/65 leading-relaxed max-w-xl">
                {t("landing.ctaDescription")}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setActiveModal("shg")}
                  className="hs-btn bg-white text-[#10201c] hover:bg-teal-50"
                >
                  {t("landing.joinShg")}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveModal("buyer")}
                  className="hs-btn bg-white/10 border border-white/15 text-white hover:bg-white/15"
                >
                  {t("landing.becomeBuyer")}
                  <ShoppingBag className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
        FOOTER
    ===================================================== */}

      <footer id="faq" className="bg-[#10201c] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}hunar-setu-logo.png`}
                  alt="Hunar Setu"
                  className="h-16 w-16 rounded-xl object-contain bg-white"
                />
                <div>
                  <div className="text-xl font-black">Hunar Setu</div>
                  <div className="text-xs text-teal-200">
                    {t("landing.footerTagline")}
                  </div>
                </div>
              </div>

              <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
                {t("landing.footerDescription")}
              </p>

              <div
                className="mt-6 flex items-center gap-3"
                aria-label="Social media links"
              >
                <a
                  href="https://www.instagram.com/officialhunarsetu.india/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.facebook.com/officialhunarsetu.india/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="https://www.linkedin.com/company/hunar-setu/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-teal-600 flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">
                {t("landing.footerExplore")}
              </h3>
              <div className="mt-5 space-y-3 text-sm text-white/65">
                <a
                  href="#about"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.footerAbout")}
                </a>
                <a
                  href="#how-it-works"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.navHow")}
                </a>
                <a
                  href="#success-stories"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.navStories")}
                </a>
                <a
                  href="#roles"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.navPortals")}
                </a>
              </div>
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">
                {t("landing.footerSupport")}
              </h3>
              <div className="mt-5 space-y-3 text-sm text-white/65">
                <a
                  href="#/faq"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.footerFaq")}
                </a>
                <a
                  href="#/privacy"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.footerPrivacy")}
                </a>
                <a
                  href="#/terms"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.footerTerms")}
                </a>
                <a
                  href="#/refund"
                  className="block hover:text-white transition-colors"
                >
                  {t("landing.footerRefund")}
                </a>
              </div>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-black text-sm uppercase tracking-wider text-teal-300">
                {t("landing.footerContact")}
              </h3>
              <div className="mt-5 space-y-4 text-sm text-white/65">
                <a
                  href="mailto:hunarsetuindia@gmail.com"
                  className="flex items-start gap-3 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 mt-0.5 text-teal-300" />
                  hunarsetuindia@gmail.com
                </a>
                <a
                  href="tel:+917297993703"
                  className="flex items-start gap-3 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 mt-0.5 text-teal-300" />
                  +91 72979 93703
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-0.5 text-teal-300" />
                  <span>{t("landing.footerIndia")}</span>
                </div>4
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
            <p>
              © {new Date().getFullYear()} Hunar Setu.{" "}
              {t("landing.footerRights")}
            </p>
            <p>{t("landing.footerMade")}</p>
          </div>
        </div>
      </footer>

      {/* =====================================================
        AUTH MODAL
    ===================================================== */}

      {activeModal === "shg" && (
        <RoleAuthModal
          role="shg"
          onClose={() => setActiveModal(null)}
          onSuccess={(email) => {
            setActiveModal(null);
            onSelectRole("shg", email);
          }}
          onGoogleAuth={() => handleGoogleAuth("shg")}
          googleLoading={authLoading}
          googleError={googleAuthError}
        />
      )}

      {activeModal === "buyer" && (
        <RoleAuthModal
          role="buyer"
          onClose={() => setActiveModal(null)}
          onSuccess={(email) => {
            setActiveModal(null);
            onSelectRole("buyer", email);
          }}
          onGoogleAuth={() => handleGoogleAuth("buyer")}
          googleLoading={authLoading}
          googleError={googleAuthError}
        />
      )}

      {activeModal === "admin" && (
        <div className="fixed inset-0 z-[100] bg-[#10201c]/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-[28px] shadow-2xl overflow-hidden">
            <div className="p-7 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    {t("landing.adminSecureAccess")}
                  </div>

                  <h2 className="text-2xl font-black mt-1">
                    {t("landing.adminPortal")}
                  </h2>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            </div>

            <form onSubmit={handleAdminSubmit} className="p-7 space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-600">
                  {t("landing.adminUsername")}
                </label>

                <div className="relative mt-2">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                  <input
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 pl-10 pr-4 bg-slate-50"
                    placeholder={t("landing.enterUsername")}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600">
                  {t("landing.adminPassword")}
                </label>

                <div className="relative mt-2">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full h-12 rounded-xl border border-slate-200 pl-10 pr-4 bg-slate-50"
                    placeholder={t("landing.enterPassword")}
                  />
                </div>
              </div>

              {adminError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs font-medium">
                  {adminError}
                </div>
              )}

              <button
                type="submit"
                className="hs-btn hs-btn-primary w-full h-12"
              >
                <ShieldCheck className="w-4 h-4" />
                {t("landing.enterAdminPortal")}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
