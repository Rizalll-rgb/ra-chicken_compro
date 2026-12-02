import React from 'react';
import { MapPin, Phone } from 'lucide-react';
import { TIKTOK_SHOP_URL } from '../config/links';

export default function Footer({ onNavigateToSection, onCareersClick }) {
  const handleSectionClick = (e, sectionId) => {
    if (onNavigateToSection) {
      e.preventDefault();
      onNavigateToSection(sectionId);
    }
  };

  const handleCareers = (e) => {
    if (onCareersClick) {
      e.preventDefault();
      onCareersClick();
    }
  };

  return (
    <footer className="footer">
      <div className="container footer-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {/* Brand Info */}
        <div className="footer-brand">
          <h2>RA CHICKEN</h2>
          <p>
            Penyedia daging ayam karkas, ayam hidup, dan ayam frozen segar berkualitas tinggi sejak 2005. Mengutamakan jaminan higienitas dan halal untuk keluarga Anda.
          </p>
          <div style={{ color: '#94a3b8', fontSize: '13px', marginTop: '16px' }}>
            © {new Date().getFullYear()} RA Chicken Plaosan. <br />
            All Rights Reserved.
          </div>
        </div>

        {/* Links */}
        <div className="footer-links">
          <h3>Navigasi Cepat</h3>
          <ul>
            <li><a href="#home" onClick={(e) => handleSectionClick(e, 'home')}>Beranda</a></li>
            <li><a href="#about" onClick={(e) => handleSectionClick(e, 'about')}>Tentang Kami</a></li>
            <li><a href="#products" onClick={(e) => handleSectionClick(e, 'products')}>Katalog Belanja</a></li>
            <li><a href="#branches" onClick={(e) => handleSectionClick(e, 'branches')}>Cabang Outlet</a></li>
            <li><a href="?lowongan" onClick={handleCareers}>Lowongan Kerja</a></li>
            <li>
              <a
                href={TIKTOK_SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-tiktok-link"
                aria-label="Kunjungi TikTok Shop RA Chicken"
              >
                {/* Ikon TikTok — SVG inline */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  width="13"
                  height="13"
                  aria-hidden="true"
                  focusable="false"
                  style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px', flexShrink: 0 }}
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.84a8.23 8.23 0 0 0 4.82 1.54V6.93a4.85 4.85 0 0 1-1.05-.24z" />
                </svg>
                TikTok Shop RA Chicken
              </a>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="footer-contact">
          <h3>Kontak & Kantor Utama</h3>
          <ul>
            <li>
              <MapPin className="footer-contact-icon" size={18} />
              <span>Plaosan, Magetan, Jawa Timur</span>
            </li>
            <li>
              <Phone className="footer-contact-icon" size={18} />
              <div>
                <strong>Ayam Hidup:</strong> <br />
                <span>0812-3456-7890</span>
              </div>
            </li>
            <li>
              <Phone className="footer-contact-icon" size={18} />
              <div>
                <strong>Karkas & Frozen:</strong> <br />
                <span>0898-7654-3210</span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom" style={{ marginTop: '40px' }}>
        <div>
          Dikembangkan secara profesional dengan performa akses instan.
        </div>
        <div>
          Mitra Terpercaya Kuliner Madiun
        </div>
      </div>
    </footer>
  );
}
