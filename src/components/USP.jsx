import React from 'react';
import { Award, ShieldCheck, Heart, Truck } from 'lucide-react';

export default function USP() {
  return (
    <section className="section" style={{ backgroundColor: 'white' }}>
      <div className="container">
        <div className="section-title-wrapper">
          <span className="section-subtitle">Mengapa Memilih Kami</span>
          <h2 className="section-title">Keunggulan RA Chicken</h2>
          <p className="section-desc">
            Kami mengutamakan kesegaran, kebersihan, dan kehalalan produk untuk menjamin kepuasan serta kesehatan Anda sekeluarga.
          </p>
        </div>

        <div className="usp-grid">
          {/* Card 1 */}
          <div className="usp-card">
            <div className="usp-icon">
              <Award size={28} />
            </div>
            <h3>Segar & Berkualitas</h3>
            <p>Setiap produk dipotong segar dan dipilih secara teliti menggunakan standar higienis yang tinggi untuk rasa terbaik.</p>
          </div>

          {/* Card 2 */}
          <div className="usp-card">
            <div className="usp-icon">
              <ShieldCheck size={28} />
            </div>
            <h3>100% Alami</h3>
            <p>Daging ayam kami bebas dari bahan pengawet kimia berbahaya serta tanpa suntikan hormon pertumbuhan.</p>
          </div>

          {/* Card 3 */}
          <div className="usp-card">
            <div className="usp-icon">
              <Heart size={28} />
            </div>
            <h3>Jaminan Halal</h3>
            <p>Seluruh proses pemotongan dan penanganan ayam dilakukan sesuai dengan syariat Islam demi kebaikan konsumen.</p>
          </div>

          {/* Card 4 */}
          <div className="usp-card">
            <div className="usp-icon">
              <Truck size={28} />
            </div>
            <h3>Delivery Order</h3>
            <p>Melayani pengantaran kurir internal untuk wilayah Kabupaten Magetan (Syarat & Ketentuan berlaku).</p>
          </div>
        </div>
      </div>
    </section>
  );
}
