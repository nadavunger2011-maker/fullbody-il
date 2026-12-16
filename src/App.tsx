import { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { initGA4, trackGA4PageView } from "@/lib/ga4";
import ScrollToTop from "@/components/ScrollToTop";
import CookieNotice from "@/components/CookieNotice";
import { trackPageView, trackEvent } from "@/lib/analytics";
import { classifyOutbound } from "@/lib/outboundClicks";
import { cookbookTelegramDestination } from "@/lib/cookbookTelegram";
import { isLandingPath } from "@/lib/landingPages";
import { hasHerbalifeCta } from "@/lib/herbalifeWhatsApp";
import { trackPageView as trackFBPageView } from "@/lib/fbPixel";

// Eager: landing page user typically hits first
import ProIndex from "./pages/ProIndex";
import StarterStack from "./pages/StarterStack";

// Lazy: everything else
const NotFound = lazy(() => import("./pages/NotFound"));
const ThankYou = lazy(() => import("./pages/ThankYou"));
const FAQ = lazy(() => import("./pages/FAQ"));
const SleepGuide = lazy(() => import("./pages/SleepGuide"));
const WhatsAppButton = lazy(() => import("./components/WhatsAppButton"));
const TelegramCouponPopup = lazy(() => import("./components/TelegramCouponPopup"));
const LegacyProductRedirect = lazy(() => import("./components/LegacyProductRedirect").then(m => ({ default: m.LegacyProductRedirect })));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ProContact = lazy(() => import("./pages/ProContact"));
const ProBlog = lazy(() => import("./pages/ProBlog"));
const ProBlogPost = lazy(() => import("./pages/ProBlogPost"));
const ProShippingPolicy = lazy(() => import("./pages/ProShippingPolicy"));
const ProReturnPolicy = lazy(() => import("./pages/ProReturnPolicy"));
const ProPrivacyPolicy = lazy(() => import("./pages/ProPrivacyPolicy"));
const ProTerms = lazy(() => import("./pages/ProTerms"));
const ProAbout = lazy(() => import("./pages/ProAbout"));
const ProAccessibility = lazy(() => import("./pages/ProAccessibility"));
const ProProducts = lazy(() => import("./pages/ProProducts"));
const ProBundles = lazy(() => import("./pages/ProBundles"));
const ProteinCalculator = lazy(() => import("./pages/ProteinCalculator"));
const Recipes = lazy(() => import("./pages/Recipes"));
const ProtocolLanding = lazy(() => import("./pages/ProtocolLanding"));
const ProtocolThankYou = lazy(() => import("./pages/ProtocolThankYou"));
const ChocolateCakeProtocol = lazy(() => import("./pages/ChocolateCakeProtocol"));
const StoreRedirect = lazy(() => import("./components/StoreRedirect"));
const ProductStoreRedirect = lazy(() => import("./components/ProductStoreRedirect"));
const PlanWizard = lazy(() => import("./pages/PlanWizard"));
const DailyDashboard = lazy(() => import("./pages/DailyDashboard"));
const CarouselStudio = lazy(() => import("./pages/CarouselStudio"));
const IherbCoupon = lazy(() => import("./pages/IherbCoupon"));
const ProteinDesserts = lazy(() => import("./pages/ProteinDesserts"));
const ProteinCookbookThanks = lazy(() => import("./pages/ProteinCookbookThanks"));
const ProteinCookbook = lazy(() => import("./pages/ProteinCookbook"));
const DealsLanding = lazy(() => import("./pages/landing/DealsLanding"));
const HerbalifeLanding = lazy(() => import("./pages/landing/HerbalifeLanding"));
const FirstVisitModal = lazy(() => import("@/components/FirstVisitModal"));


// Sweets sub-site
const SweetsHome = lazy(() => import("./pages/sweets/SweetsHome"));
const SweetsStory = lazy(() => import("./pages/sweets/SweetsStory"));
const SweetsShipping = lazy(() => import("./pages/sweets/SweetsShipping"));
const SweetsContact = lazy(() => import("./pages/sweets/SweetsContact"));

const queryClient = new QueryClient();

const GA4_MEASUREMENT_ID = "G-FJ5SDNJCE1";

function AnalyticsListener() {
  const location = useLocation();

  useEffect(() => {
    void initGA4(GA4_MEASUREMENT_ID);
  }, []);

  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const kind = classifyOutbound(a.href);
      if (!kind || window.location.pathname.startsWith('/admin')) return;
      trackEvent({
        event_type: kind,
        page_path: window.location.pathname,
        exit_destination: (kind === 'telegram_click' ? cookbookTelegramDestination(a.href, window.location.pathname, a.getAttribute('data-cookbook-telegram-source')) : a.href).slice(0, 500),
        product_title: (a.textContent || '').trim().slice(0, 120) || undefined,
      });
      if (kind === 'telegram_click' && a.hasAttribute('data-telegram-popup-join')) {
        trackEvent({ event_type: 'telegram_popup_click', page_path: window.location.pathname, exit_destination: a.href });
      }
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);

  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    const t = window.setTimeout(() => {
      trackGA4PageView(path);
      if (!path.startsWith('/admin')) {
        trackPageView(path);
        trackFBPageView();
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [location.pathname, location.search]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isCalculator = location.pathname === "/calculator" || location.pathname === "/protein-calculator";
  const isRecipes = location.pathname === "/recipes";
  const isCookbook = location.pathname === "/protein-recipes" || location.pathname === "/protein-recipes/thanks" || location.pathname === "/protein-desserts";
  const isProtocol = location.pathname === "/protocol";
  const isChocolateCake = location.pathname === "/blog/chocolate-cake-protocol";
  const isSweets = location.pathname.startsWith("/sweets");
  const isLanding = isLandingPath(location.pathname);

  return (
    <>
      <AnalyticsListener />
      <Suspense fallback={null}>
        <Routes>
          {/* PRO (Herbalife) — root site */}
          <Route path="/" element={<ProIndex />} />
          <Route path="/products" element={<ProductStoreRedirect />} />
          <Route path="/bundles" element={<ProBundles />} />
          <Route path="/starter-stack" element={<StarterStack />} />
          <Route path="/calculator" element={<ProteinCalculator />} />
          <Route path="/protein-calculator" element={<ProteinCalculator />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/protein-recipes" element={<ProteinCookbook />} />
          <Route path="/protein-desserts" element={<ProteinDesserts />} />
          <Route path="/protein-recipes/thanks" element={<ProteinCookbookThanks />} />
          <Route path="/iherb-coupon" element={<IherbCoupon />} />
          <Route path="/deals" element={<DealsLanding />} />
          <Route path="/herbalife" element={<HerbalifeLanding />} />
          <Route path="/protocol" element={<ProtocolLanding />} />
          <Route path="/protocol-thank-you" element={<ProtocolThankYou />} />
          <Route path="/blog/chocolate-cake-protocol" element={<ChocolateCakeProtocol />} />
          <Route path="/cart" element={<StoreRedirect />} />
          <Route path="/checkout" element={<StoreRedirect />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/plan" element={<PlanWizard />} />
          <Route path="/dashboard" element={<DailyDashboard />} />
          <Route path="/carousel-studio" element={<CarouselStudio />} />



          {/* Sweets sub-site (ready for sweets.fullbody.co.il) */}
          <Route path="/sweets" element={<SweetsHome />} />
          <Route path="/sweets/products" element={<StoreRedirect />} />
          <Route path="/sweets/category/:categoryId" element={<StoreRedirect />} />
          <Route path="/sweets/product/:handle" element={<StoreRedirect />} />
          <Route path="/sweets/story" element={<SweetsStory />} />
          <Route path="/sweets/shipping" element={<SweetsShipping />} />
          <Route path="/sweets/contact" element={<SweetsContact />} />

          <Route path="/articles" element={<Navigate to="/blog" replace />} />
          <Route path="/product" element={<ProductStoreRedirect />} />
          <Route path="/product/:slug" element={<ProductStoreRedirect />} />
          <Route path="/product/*" element={<ProductStoreRedirect />} />
          <Route path="/blog" element={<ProBlog />} />
          <Route path="/blog/:slug" element={<ProBlogPost />} />
          <Route path="/contact" element={<ProContact />} />
          <Route path="/shipping-policy" element={<ProShippingPolicy />} />
          <Route path="/return-policy" element={<ProReturnPolicy />} />
          <Route path="/refund-policy" element={<ProReturnPolicy />} />

          <Route path="/privacy-policy" element={<ProPrivacyPolicy />} />
          <Route path="/terms-of-use" element={<ProTerms />} />
          <Route path="/about" element={<ProAbout />} />
          <Route path="/accessibility" element={<ProAccessibility />} />
          <Route path="/products/:handle" element={<LegacyProductRedirect />} />

          {/* NAVA — original FullBody site */}
          <Route path="/nava" element={<Navigate to="/" replace />} />
          <Route path="/nava/product/:handle" element={<LegacyProductRedirect />} />
          <Route path="/nava/products/:handle" element={<LegacyProductRedirect />} />
          <Route path="/nava/products" element={<StoreRedirect />} />
          <Route path="/nava/blog" element={<Navigate to="/blog" replace />} />
          <Route path="/nava/blog/:slug" element={<Navigate to="/blog" replace />} />
          <Route path="/nava/thank-you" element={<ThankYou />} />
          <Route path="/nava/terms" element={<ProTerms />} />
          <Route path="/nava/shipping" element={<ProShippingPolicy />} />
          <Route path="/nava/returns" element={<ProReturnPolicy />} />
          <Route path="/nava/privacy" element={<ProPrivacyPolicy />} />
          <Route path="/nava/faq" element={<FAQ />} />
          <Route path="/nava/contact" element={<ProContact />} />
          <Route path="/nava/about" element={<ProAbout />} />
          <Route path="/nava/accessibility" element={<ProAccessibility />} />
          <Route path="/nava/sleep-guide" element={<SleepGuide />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        {!isCookbook && !isLanding && !isCalculator && !isRecipes && !isProtocol && !isChocolateCake && !isSweets && !hasHerbalifeCta(location.pathname.replace(/^\/blog\//, '').replace(/\/$/, '')) && <WhatsAppButton />}
        {!isCookbook && !isLanding && <TelegramCouponPopup />}
        <CookieNotice compact={isCookbook} />
      </Suspense>
    </>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <AppContent />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
