import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { AccountView } from './components/AccountView.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { OrderTrackingView } from './components/OrderTrackingView.tsx';
import { ProductDetailView } from './components/ProductDetailView.tsx';
import { ShopView } from './components/ShopView.tsx';
import { ContactView, LegalView, ProductionView, StoryView } from './components/StoryContactLegalViews.tsx';
import { TestPaymentGatewayView } from './components/TestPaymentGatewayView.tsx';

const RouterView: React.FC = () => {
  const { route, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#5B6358]">
        Oro Verde...
      </div>
    );
  }

  if (route === '/' || route === '') {
    return <HomeView />;
  }
  if (route === '/shop') {
    return <ShopView />;
  }
  if (route.startsWith('/product/')) {
    const slug = route.slice('/product/'.length);
    return <ProductDetailView slug={slug} />;
  }
  if (route === '/story') {
    return <StoryView />;
  }
  if (route === '/production') {
    return <ProductionView />;
  }
  if (route === '/contact') {
    return <ContactView />;
  }
  if (route === '/checkout') {
    return <CheckoutView />;
  }
  if (route.startsWith('/payment-gateway/')) {
    const sessionId = route.slice('/payment-gateway/'.length);
    return <TestPaymentGatewayView sessionId={sessionId} />;
  }
  if (route.startsWith('/order/')) {
    const orderNumber = route.slice('/order/'.length);
    return <OrderTrackingView initialOrderNumber={orderNumber} />;
  }
  if (route === '/track') {
    return <OrderTrackingView />;
  }
  if (route === '/account') {
    return <AccountView />;
  }
  if (route === '/admin') {
    return <AdminDashboardView />;
  }
  if (route.startsWith('/legal/')) {
    const slug = route.slice('/legal/'.length);
    return <LegalView slug={slug} />;
  }

  return <HomeView />;
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#182018]">
        <Header />
        <main className="flex-1">
          <RouterView />
        </main>
        <Footer />
        <CartDrawer />
      </div>
    </AppProvider>
  );
}
