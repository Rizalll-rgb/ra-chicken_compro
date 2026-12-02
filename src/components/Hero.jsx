import React from 'react';
import { ShoppingBag, PhoneCall, CheckCircle } from 'lucide-react';
import { TIKTOK_SHOP_URL } from '../config/links';

export default function Hero() {
  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        {/* Left Content */}
        <div className="hero-content">
          <div className="hero-tagline-badge">
            <span></span> Supplier Ayam Segar Kabupaten Magetan
          </div>
          <h1 className="hero-title">
            Daging Ayam Segar, <br />
            <span className="text-gradient">Higienis & 100% Halal</span>
          </h1>
          <p className="hero-desc">
            RA Chicken menyediakan kebutuhan daging ayam hidup, karkas (potong), serta ayam frozen berkualitas tinggi untuk kebutuhan rumah tangga (B2C) maupun restoran, katering, dan bisnis kuliner Anda (B2B).
          </p>
          <div className="hero-actions">
            <a href="#products" className="btn btn-primary">
              <ShoppingBag size={18} /> Lihat Produk
            </a>
            <a href="#branches" className="btn btn-secondary">
              <PhoneCall size={18} /> Hubungi Kami
            </a>
            <a
              href={TIKTOK_SHOP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-tiktok"
              aria-label="Kunjungi TikTok Shop RA Chicken"
            >
              {/* Ikon TikTok — SVG inline */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                width="18"
                height="18"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.84a8.23 8.23 0 0 0 4.82 1.54V6.93a4.85 4.85 0 0 1-1.05-.24z" />
              </svg>
              Kunjungi TikTok Shop
            </a>
          </div>
          
          {/* Stats Row */}
          <div className="hero-stats">
            <div className="stat-item">
              <h3>2005</h3>
              <p>Rintisan Usaha</p>
            </div>
            <div className="stat-item">
              <h3>3</h3>
              <p>Cabang Outlet</p>
            </div>
            <div className="stat-item">
              <h3>100%</h3>
              <p>Halal & Alami</p>
            </div>
          </div>
        </div>

        {/* Right Image Container */}
        <div className="hero-image-container">
          <div className="hero-image-bg"></div>
          {/* Foto Supplier Ayam Berkualitas */}
          <img 
            src="/ayam_karkas.png" 
            alt="Penyedia Daging Ayam Segar RA Chicken" 
            className="hero-img"
          />
          {/* Floating badge info */}
          <div className="hero-floating-card">
            <div className="floating-icon">✓</div>
            <div className="floating-info">
              <h4>Jaminan Mutu</h4>
              <p>Tanpa Pengawet & Hormon</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
