import React from 'react';
import { MapPin, Clock, Phone, ExternalLink } from 'lucide-react';

export default function Branches() {
  const branchesData = [
    {
      id: 1,
      name: "Rumah Pemotongan Ayam (RPA)",
      type: "Pusat Pemotongan & Grosir",
      hours: "07.00 - 10.00",
      address: "Dukuh Galuh, Sidomukti, Kec. Plaosan, Kabupaten Magetan, Jawa Timur 63361",
      mapUrl: "https://share.google/pDgiWHwoxBaHAZyj7",
      phone: "0812-3456-7890 / 0898-7654-3210",
      desc: "Lokasi utama pemotongan ayam segar secara higienis. Melayani pesanan partai besar (B2B) untuk katering & restoran."
    },
    {
      id: 2,
      name: "Pasar Plaosan Magetan",
      type: "Outlet Eceran",
      hours: "05.00 - 12.00",
      address: "Pasar wisata, Plaosan II, Plaosan, Kec. Plaosan, Kabupaten Magetan, Jawa Timur 63361",
      mapUrl: "https://share.google/kkxgdyrTvnDmrlApR",
      phone: "0812-3456-7890 / 0898-7654-3210",
      desc: "Lapak resmi kami di Pasar Plaosan. Menyediakan ayam karkas segar harian untuk kebutuhan rumah tangga sehari-hari."
    },
    {
      id: 3,
      name: "Outlet Sidorejo",
      type: "Cabang Distribusi",
      hours: "06.00 - 11.00",
      address: "Kwarigan, Sidorejo, Magetan Regency, East Java 63361",
      mapUrl: "https://share.google/G1lObE6pkW1kMUeMC",
      phone: "0812-3456-7890 / 0898-7654-3210",
      desc: "Cabang distribusi untuk menjangkau pelanggan di wilayah Sidorejo dan sekitarnya lebih dekat & cepat."
    }
  ];

  return (
    <section id="branches" className="section" style={{ backgroundColor: 'var(--color-light)' }}>
      <div className="container">
        {/* Title */}
        <div className="section-title-wrapper">
          <span className="section-subtitle">Jaringan Kami</span>
          <h2 className="section-title">Lokasi Cabang RA Chicken</h2>
          <p className="section-desc">
            Kunjungi outlet terdekat kami untuk berbelanja secara langsung, atau hubungi kami untuk pengiriman menggunakan kurir internal.
          </p>
        </div>

        {/* Grid */}
        <div className="branches-grid">
          {branchesData.map(branch => (
            <div key={branch.id} className="branch-card">
              {/* Card Header */}
              <div className="branch-card-header">
                <div>
                  <h3 className="branch-title">{branch.name}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: 'bold', marginTop: '4px' }}>
                    {branch.type}
                  </p>
                </div>
                <span className="branch-badge">Cabang {branch.id}</span>
              </div>

              {/* Card Body */}
              <div className="branch-body">
                <p style={{ fontSize: '13px', color: 'var(--color-dark-muted)', lineHeight: '1.5', marginBottom: '8px' }}>
                  {branch.desc}
                </p>

                {/* Jam Operasional */}
                <div className="branch-info-item">
                  <Clock className="branch-info-icon" size={18} />
                  <div className="branch-info-text">
                    <strong>Jam Operasional:</strong>
                    <span>{branch.hours} WIB</span>
                  </div>
                </div>

                {/* Alamat */}
                <div className="branch-info-item">
                  <MapPin className="branch-info-icon" size={18} />
                  <div className="branch-info-text">
                    <strong>Alamat:</strong>
                    <span>{branch.address}</span>
                  </div>
                </div>

                {/* Telepon */}
                <div className="branch-info-item">
                  <Phone className="branch-info-icon" size={18} />
                  <div className="branch-info-text">
                    <strong>Kontak Cabang:</strong>
                    <span>{branch.phone}</span>
                  </div>
                </div>

                {/* Tombol Maps */}
                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary branch-btn btn-sm"
                >
                  <ExternalLink size={14} /> Buka Google Maps
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
