import React from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { TIKTOK_SHOP_URL } from '../config/links';

export default function Navbar({ cartCount, onCartClick, currentView, onNavigateToSection, onCareersClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [logoError, setLogoError] = React.useState(false);

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigateToSection) {
      onNavigateToSection(sectionId);
    }
  };

  const handleCareers = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onCareersClick) {
      onCareersClick();
    }
  };

  return (
    <header className="header">
      <div className="container navbar">
        {/* Logo RA Chicken */}
        <a href="#home" onClick={(e) => handleSectionClick(e, 'home')} className="logo-container">
          {logoError ? (
            <div className="logo-icon">RA</div>
          ) : (
            <img 
              src="/logo.png" 
              alt="RA Chicken Logo" 
              style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '12px' }} 
              onError={() => setLogoError(true)} 
            />
          )}
          <div className="logo-text">
            <span className="logo-name" style={{ display: 'block', fontSize: '20px', fontWeight: 800, color: 'var(--color-dark)', letterSpacing: '-0.5px' }}>RA CHICKEN</span>
            <p>Fresh & Halal</p>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="nav-links">
          <a href="#home" onClick={(e) => handleSectionClick(e, 'home')} className={`nav-link ${currentView === 'store' ? 'active' : ''}`}>Beranda</a>
          <a href="#about" onClick={(e) => handleSectionClick(e, 'about')} className="nav-link">Tentang Kami</a>
          <a href="#products" onClick={(e) => handleSectionClick(e, 'products')} className="nav-link">Produk Kami</a>
          <a href="#branches" onClick={(e) => handleSectionClick(e, 'branches')} className="nav-link">Cabang</a>
          <a
            href="?lowongan"
            onClick={handleCareers}
            className={`nav-link nav-link-careers ${currentView === 'careers' ? 'active' : ''}`}
          >
            Lowongan
            <span className="nav-careers-badge">Baru</span>
          </a>
          <a
            href={TIKTOK_SHOP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-tiktok-btn"
            aria-label="Kunjungi TikTok Shop RA Chicken"
          >
            {/* Ikon TikTok — SVG inline, tidak memerlukan dependensi baru */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              width="15"
              height="15"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.84a8.23 8.23 0 0 0 4.82 1.54V6.93a4.85 4.85 0 0 1-1.05-.24z" />
            </svg>
            TikTok Shop
          </a>
        </nav>

        {/* Actions (Cart & Toggle Mobile Menu) */}
        <div className="nav-actions">
          <button 
            className="cart-icon-btn" 
            onClick={onCartClick}
            aria-label="Keranjang Belanja"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          <button 
            className="menu-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: 'white',
          borderBottom: '1px solid var(--color-light-gray)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          <a href="#home" className="nav-link" onClick={(e) => handleSectionClick(e, 'home')}>Beranda</a>
          <a href="#about" className="nav-link" onClick={(e) => handleSectionClick(e, 'about')}>Tentang Kami</a>
          <a href="#products" className="nav-link" onClick={(e) => handleSectionClick(e, 'products')}>Produk Kami</a>
          <a href="#branches" className="nav-link" onClick={(e) => handleSectionClick(e, 'branches')}>Cabang</a>
          <a href="?lowongan" className="nav-link nav-link-careers" onClick={handleCareers}>
            Lowongan Kerja
            <span className="nav-careers-badge">Baru</span>
          </a>
          <a
            href={TIKTOK_SHOP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-tiktok-btn nav-tiktok-btn--mobile"
            aria-label="Kunjungi TikTok Shop RA Chicken"
            onClick={() => setMobileMenuOpen(false)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              width="15"
              height="15"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.84a8.23 8.23 0 0 0 4.82 1.54V6.93a4.85 4.85 0 0 1-1.05-.24z" />
            </svg>
            TikTok Shop
          </a>
        </div>
      )}
    </header>
  );
}
