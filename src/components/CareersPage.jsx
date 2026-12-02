import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  Clock,
  Calendar,
  Wallet,
  CheckCircle2,
  Send,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { CAREER_WHATSAPP_NUMBER } from '../config/links';

const QUALIFICATIONS = [
  'Mampu melayani pembeli, memotong ayam, dan mengemas pesanan',
  'Rajin, cekatan, dan jujur',
  'Pengalaman berjualan menjadi nilai tambah',
  'Domisili Plaosan dan sekitarnya',
];

export default function CareersPage({ onBackToStore }) {
  const [fullName, setFullName] = useState('');
  const [domicile, setDomicile] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = fullName.trim();
    const trimmedDomicile = domicile.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedDomicile || !trimmedPhone) {
      setFormError('Mohon lengkapi Nama Lengkap, Domisili, dan Nomor WhatsApp Anda.');
      return;
    }

    const lines = [
      'Halo Admin RA Chicken Plaosan, saya ingin melamar pekerjaan:',
      '',
      '*Posisi:* Karyawan Jualan Ayam Potong',
      `*Nama Lengkap:* ${trimmedName}`,
      `*Domisili:* ${trimmedDomicile}`,
      `*No. WhatsApp:* ${trimmedPhone}`,
    ];

    if (experience.trim()) {
      lines.push(`*Pengalaman Berjualan:* ${experience.trim()}`);
    }
    if (notes.trim()) {
      lines.push(`*Catatan Tambahan:* ${notes.trim()}`);
    }

    lines.push('', 'Saya siap mengikuti proses interview melalui WhatsApp. Terima kasih.');

    const whatsappUrl = `https://wa.me/${CAREER_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  return (
    <section className="careers-page section" aria-labelledby="careers-heading">
      <div className="container">
        <button
          type="button"
          className="careers-back-btn"
          onClick={onBackToStore}
        >
          <ArrowLeft size={18} />
          <span>Kembali ke Beranda</span>
        </button>

        {/* Header */}
        <div className="careers-header">
          <div className="careers-badge">
            <Sparkles size={15} />
            <span>LOWONGAN KERJA TERBUKA</span>
          </div>
          <h1 id="careers-heading" className="careers-title">
            Gabung Bersama <span className="text-gradient">RA Chicken Plaosan</span>
          </h1>
          <p className="careers-subtitle">
            Jadilah bagian dari perjalanan kami! Proses pendaftaran mudah, tanpa syarat berkas khusus, dan interview langsung melalui WhatsApp.
          </p>
        </div>

        <div className="careers-grid">
          {/* Kolom Kiri: Poster & Detail Lowongan */}
          <div className="careers-info-col">
            <div className="careers-poster-card">
              <img
                src="/lowongan-karyawan.jpg"
                alt="Poster Lowongan Kerja RA Chicken Plaosan - Karyawan Jualan Ayam Potong"
                className="careers-poster-img"
              />
            </div>

            <div className="careers-detail-card">
              <div className="careers-position-header">
                <div className="careers-position-icon">
                  <Briefcase size={22} />
                </div>
                <div>
                  <span className="careers-position-label">Posisi yang Dibutuhkan</span>
                  <h2 className="careers-position-title">Karyawan Jualan Ayam Potong</h2>
                </div>
              </div>

              <div className="careers-meta-grid">
                <div className="careers-meta-item">
                  <MapPin size={18} className="careers-meta-icon" />
                  <div>
                    <strong>Penempatan</strong>
                    <span>Pasar Wisata Plaosan, Magetan</span>
                  </div>
                </div>
                <div className="careers-meta-item">
                  <Clock size={18} className="careers-meta-icon" />
                  <div>
                    <strong>Jam Kerja</strong>
                    <span>Pukul 05.00 – 12.00 WIB</span>
                  </div>
                </div>
                <div className="careers-meta-item">
                  <Calendar size={18} className="careers-meta-icon" />
                  <div>
                    <strong>Hari Kerja</strong>
                    <span>Setiap Hari</span>
                  </div>
                </div>
                <div className="careers-meta-item">
                  <Wallet size={18} className="careers-meta-icon" />
                  <div>
                    <strong>Pembayaran</strong>
                    <span>Mingguan, berdasarkan kinerja</span>
                  </div>
                </div>
              </div>

              <div className="careers-qualifications">
                <h3>Kualifikasi</h3>
                <ul>
                  {QUALIFICATIONS.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={18} className="careers-check-icon" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="careers-note-box">
                <MessageCircle size={18} />
                <div>
                  <strong>Informasi Pendaftaran:</strong> Tidak ada batas waktu lamaran dan tidak ada syarat berkas khusus — cukup isi formulir di samping untuk langsung interview via WhatsApp.
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Form Lamaran ke WhatsApp */}
          <div className="careers-form-col">
            <div className="careers-form-card">
              <h2 className="careers-form-title">Formulir Lamaran Cepat</h2>
              <p className="careers-form-desc">
                Isi data diri Anda di bawah ini. Data akan otomatis dikirim ke WhatsApp resmi rekrutmen RA Chicken Plaosan (<strong>0812-3456-7890</strong>).
              </p>

              <form onSubmit={handleSubmit} className="careers-form" noValidate>
                <div className="careers-field">
                  <label htmlFor="career-name">
                    Nama Lengkap <span className="careers-required">*</span>
                  </label>
                  <input
                    id="career-name"
                    type="text"
                    placeholder="Contoh: Budi Santoso"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="careers-field">
                  <label htmlFor="career-domicile">
                    Domisili / Alamat <span className="careers-required">*</span>
                  </label>
                  <input
                    id="career-domicile"
                    type="text"
                    placeholder="Contoh: Plaosan, Magetan"
                    value={domicile}
                    onChange={(e) => setDomicile(e.target.value)}
                    required
                  />
                </div>

                <div className="careers-field">
                  <label htmlFor="career-phone">
                    Nomor WhatsApp Aktif <span className="careers-required">*</span>
                  </label>
                  <input
                    id="career-phone"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="careers-field">
                  <label htmlFor="career-experience">
                    Pengalaman Berjualan / Kerja (Opsional)
                  </label>
                  <input
                    id="career-experience"
                    type="text"
                    placeholder="Contoh: Pernah berjualan di pasar 1 tahun / Belum ada"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                  />
                </div>

                <div className="careers-field">
                  <label htmlFor="career-notes">
                    Pesan Tambahan (Opsional)
                  </label>
                  <textarea
                    id="career-notes"
                    rows={3}
                    placeholder="Tulis informasi tambahan jika ada..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {formError && (
                  <div className="careers-error" role="alert">
                    {formError}
                  </div>
                )}

                {submitted && (
                  <div className="careers-success" role="status">
                    WhatsApp telah dibuka dengan data lamaran Anda. Jika jendela WhatsApp tidak terbuka otomatis, silakan klik tombol kirim kembali.
                  </div>
                )}

                <button type="submit" className="careers-submit-btn">
                  <Send size={18} />
                  <span>Kirim Lamaran ke WhatsApp</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
