import React from 'react';
import { Check } from 'lucide-react';

export default function About() {
  return (
    <section id="about" className="section" style={{ backgroundColor: 'var(--color-light)' }}>
      <div className="container about-grid">
        {/* Left: Images Collage */}
        <div className="about-images-collage">
          <img 
            src="/ayam_karkas.png" 
            alt="Proses Pemotongan Ayam Higienis RA Chicken" 
            className="collage-img-main"
          />
          <img 
            src="/ayam_hidup.png" 
            alt="Daging Ayam Fresh RA Chicken" 
            className="collage-img-sub"
          />
          <div className="collage-badge">
            <span>20+</span>
            <p>Tahun Pengalaman</p>
          </div>
        </div>

        {/* Right: Content Text */}
        <div className="about-content">
          <span className="section-subtitle">Tentang Kami</span>
          <h2>Dirintis Sejak 2005 Oleh Pak Purwanto & Ibu Murni</h2>
          <p className="about-text">
            RA Chicken adalah sebuah Usaha Mikro Kecil Menengah (UMKM) yang telah berdiri sejak tahun 2005 di Plaosan. Kami berdedikasi tinggi untuk menyediakan daging ayam segar, sehat, dan aman dikonsumsi bagi seluruh keluarga di Kabupaten Magetan.
          </p>
          <p className="about-text" style={{ marginBottom: '32px' }}>
            Kami sangat percaya bahwa pangan yang berkulitas berawal dari pemilihan bahan baku yang sehat. Oleh karena itu, seluruh pasokan kami dipantau secara ketat dari peternakan hingga sampai di tangan Anda secara alami tanpa modifikasi kimiawi.
          </p>

          <div className="about-features">
            <div className="about-feat-item">
              <span className="about-feat-icon">✓</span>
              <span>100% Ayam Pilihan</span>
            </div>
            <div className="about-feat-item">
              <span className="about-feat-icon">✓</span>
              <span>Higienitas Terjamin</span>
            </div>
            <div className="about-feat-item">
              <span className="about-feat-icon">✓</span>
              <span>Harga Grosir Bersaing</span>
            </div>
            <div className="about-feat-item">
              <span className="about-feat-icon">✓</span>
              <span>Pelayanan Kekeluargaan</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
