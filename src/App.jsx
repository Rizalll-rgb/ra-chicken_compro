import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import USP from './components/USP';
import About from './components/About';
import Catalog from './components/Catalog';
import Branches from './components/Branches';
import Footer from './components/Footer';
import Cart from './components/Cart';
import AdminPanel from './components/AdminPanel';
import CareersPage from './components/CareersPage';
import CareerPopup from './components/CareerPopup';
import { useProducts } from './hooks/useProducts';
import { ShoppingBag } from 'lucide-react';

export default function App() {
  // Deteksi otomatis jika URL mengandung parameter '?admin' atau '?lowongan'
  const [view, setView] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('admin')) return 'admin';
    if (params.has('lowongan')) return 'careers';
    return 'store';
  });

  // Popup lowongan kerja muncul saat pertama kali mengunjungi toko dalam satu sesi
  const [careerPopupOpen, setCareerPopupOpen] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('admin') || params.has('lowongan')) return false;
    return sessionStorage.getItem('ra_chicken_career_popup_dismissed') !== '1';
  });

  // Muat data keranjang dari localStorage jika ada
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('ra_chicken_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [cartOpen, setCartOpen] = useState(false);

  // Ambil data produk harian dari database MySQL (dengan fallback data lokal)
  const { products, loading, error, refetch } = useProducts();

  // Simpan keranjang ke localStorage setiap kali ada perubahan
  useEffect(() => {
    localStorage.setItem('ra_chicken_cart', JSON.stringify(cart));
  }, [cart]);

  // Handler tambah ke keranjang
  const handleAddToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item => 
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { ...product, qty: 1 }];
    });
    setCartOpen(true); // Langsung buka keranjang untuk UX yang baik
  };

  // Handler ubah quantity item
  const handleUpdateQty = (productId, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart(prevCart => 
      prevCart.map(item => 
        item.id === productId ? { ...item, qty: newQty } : item
      )
    );
  };

  // Handler hapus item
  const handleRemoveItem = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  // Handler kosongkan keranjang
  const handleClearCart = () => {
    if (window.confirm("Apakah Anda yakin ingin mengosongkan keranjang?")) {
      setCart([]);
    }
  };

  // Kembali ke Toko dan bersihkan parameter URL
  const handleBackToStore = () => {
    setView('store');
    window.history.pushState({}, document.title, window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Buka halaman khusus Lowongan Kerja
  const handleOpenCareers = () => {
    setCareerPopupOpen(false);
    sessionStorage.setItem('ra_chicken_career_popup_dismissed', '1');
    setView('careers');
    window.history.pushState({}, document.title, `${window.location.pathname}?lowongan`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigasi ke section tertentu di halaman utama
  const handleNavigateToSection = (sectionId) => {
    if (view !== 'store') {
      setView('store');
      window.history.pushState({}, document.title, window.location.pathname);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCloseCareerPopup = () => {
    setCareerPopupOpen(false);
    sessionStorage.setItem('ra_chicken_career_popup_dismissed', '1');
  };

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.has('admin')) setView('admin');
      else if (params.has('lowongan')) setView('careers');
      else setView('store');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // JIKA SEDANG DI HALAMAN ADMIN
  if (view === 'admin') {
    return (
      <AdminPanel 
        products={products} 
        onProductChange={refetch} 
        onBackToStore={handleBackToStore} 
      />
    );
  }

  // TAMPILAN TOKO/STOREFRONT UTAMA & HALAMAN LOWONGAN
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Navigation */}
      <Navbar 
        cartCount={cart.reduce((sum, item) => sum + item.qty, 0)} 
        onCartClick={() => setCartOpen(true)} 
        currentView={view}
        onNavigateToSection={handleNavigateToSection}
        onCareersClick={handleOpenCareers}
      />

      <main style={{ flexGrow: 1 }}>
        {view === 'careers' ? (
          <CareersPage onBackToStore={handleBackToStore} />
        ) : (
          <>
            {/* Hero Banner */}
            <Hero />

            {/* Brand USP */}
            <USP />

            {/* About Company */}
            <About />

            {/* Catalog List */}
            <Catalog 
              products={products} 
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateQty={handleUpdateQty}
            />

            {/* 3 Outlet Cabang */}
            <Branches />
          </>
        )}
      </main>

      {/* Footer (Tanpa Link Akses Admin di UI) */}
      <Footer 
        onNavigateToSection={handleNavigateToSection}
        onCareersClick={handleOpenCareers}
      />

      {/* Popup Banner Lowongan Kerja */}
      <CareerPopup
        isOpen={view === 'store' && careerPopupOpen}
        onClose={handleCloseCareerPopup}
        onApplyClick={handleOpenCareers}
      />

      {/* Cart Drawer Overlay */}
      <Cart 
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Floating Cart Button for Mobile/Scroll convenience */}
      {cart.length > 0 && !cartOpen && (
        <button 
          className="floating-cart-btn"
          onClick={() => setCartOpen(true)}
          aria-label="Buka Keranjang"
        >
          <ShoppingBag size={24} />
          <span className="floating-cart-badge">
            {cart.reduce((sum, item) => sum + item.qty, 0)}
          </span>
        </button>
      )}
    </div>
  );
}
