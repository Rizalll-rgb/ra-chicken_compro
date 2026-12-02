import React, { useEffect } from 'react';
import { X, Briefcase, MapPin, ArrowRight } from 'lucide-react';

export default function CareerPopup({ isOpen, onClose, onApplyClick }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="career-popup-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="career-popup-title"
      onClick={onClose}
    >
      <div
        className="career-popup-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="career-popup-close"
          onClick={onClose}
          aria-label="Tutup banner lowongan kerja"
        >
          <X size={20} />
        </button>

        <div className="career-popup-grid">
          <div className="career-popup-media">
            <img
              src="/lowongan-karyawan.jpg"
              alt="Poster Lowongan Kerja RA Chicken Plaosan"
              className="career-popup-img"
            />
          </div>

          <div className="career-popup-body">
            <div className="career-popup-badge">
              <Briefcase size={14} />
              <span>INFO LOWONGAN KERJA</span>
            </div>

            <h2 id="career-popup-title" className="career-popup-title">
              Dibutuhkan Segera: Karyawan Jualan Ayam Potong
            </h2>

            <p className="career-popup-text">
              Gabung sekarang dan jadilah bagian dari perjalanan <strong>RA Chicken Plaosan</strong>! Interview langsung via WhatsApp tanpa syarat berkas khusus.
            </p>

            <div className="career-popup-highlights">
              <div className="career-popup-highlight-item">
                <MapPin size={16} />
                <span>Pasar Wisata Plaosan, Magetan</span>
              </div>
              <div className="career-popup-highlight-item">
                <span>Jam 05.00–12.00 WIB • Pembayaran Mingguan</span>
              </div>
            </div>

            <div className="career-popup-actions">
              <button
                type="button"
                className="career-popup-cta"
                onClick={onApplyClick}
              >
                <span>Lihat Detail & Lamar</span>
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="career-popup-dismiss"
                onClick={onClose}
              >
                Nanti Saja
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
