import React, { useState, useEffect } from 'react';
import { ShoppingCart, X, Trash2, Plus, Minus, Send, ArrowLeft, User, MapPin, Truck, HelpCircle, Store } from 'lucide-react';

export default function Cart({ isOpen, onClose, cart, onUpdateQty, onRemoveItem, onClearCart }) {
  // Step keranjang: 'cart' (daftar belanja) atau 'form' (formulir data diri)
  const [step, setStep] = useState('cart');

  // State Formulir Pembeli (load dari localStorage jika ada)
  const [buyerName, setBuyerName] = useState(() => localStorage.getItem('ra_chicken_buyer_name') || '');
  const [buyerPhone, setBuyerPhone] = useState(() => localStorage.getItem('ra_chicken_buyer_phone') || '');
  const [deliveryMethod, setDeliveryMethod] = useState(() => localStorage.getItem('ra_chicken_buyer_method') || 'kurir');
  const [deliveryAddress, setDeliveryAddress] = useState(() => localStorage.getItem('ra_chicken_buyer_address') || '');
  const [selectedBranch, setSelectedBranch] = useState(() => localStorage.getItem('ra_chicken_buyer_branch') || 'cabang1');
  const [notes, setNotes] = useState('');

  // State validasi
  const [errors, setErrors] = useState({});

  // Reset step ketika keranjang ditutup/dibuka kembali
  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setNotes('');
    }
  }, [isOpen]);

  // Nomor WA Pemesanan
  const PHONE_LIVE = '6281234567890'; // Ayam Hidup
  const PHONE_MEAT = '6289876543210'; // Ayam Karkas & Frozen

  // Mengelompokkan item berdasarkan kategori WhatsApp tujuan
  const liveItems = cart.filter(item => item.category === 'hidup');
  const meatItems = cart.filter(item => item.category === 'karkas' || item.category === 'frozen');

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };

  const getGroupTotal = (items) => {
    return items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  };

  const handleNextStep = () => {
    if (cart.length > 0) {
      setStep('form');
    }
  };

  const handleBackStep = () => {
    setStep('cart');
  };

  // Validasi data formulir sebelum membuka WhatsApp
  const validateForm = () => {
    const newErrors = {};
    if (!buyerName.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    if (!buyerPhone.trim()) newErrors.phone = 'Nomor HP wajib diisi';
    
    if (deliveryMethod === 'kurir' && !deliveryAddress.trim()) {
      newErrors.address = 'Alamat pengiriman wajib diisi untuk kurir internal';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Simpan data pembeli ke localStorage
  const saveBuyerData = () => {
    localStorage.setItem('ra_chicken_buyer_name', buyerName);
    localStorage.setItem('ra_chicken_buyer_phone', buyerPhone);
    localStorage.setItem('ra_chicken_buyer_method', deliveryMethod);
    localStorage.setItem('ra_chicken_buyer_address', deliveryAddress);
    localStorage.setItem('ra_chicken_buyer_branch', selectedBranch);
  };

  // Membuat format pesan WhatsApp
  const getWhatsAppLink = (items, phone, categoryName) => {
    if (!validateForm()) return '#';

    // Simpan data untuk pembelian berikutnya
    saveBuyerData();

    let message = `*FORMAT PEMESANAN RA CHICKEN (${categoryName.toUpperCase()})*\n`;
    message += `---------------------------------\n\n`;
    
    // Data Pembeli
    message += `*DATA PEMBELI:*\n`;
    message += `• Nama: ${buyerName}\n`;
    message += `• HP/WA: ${buyerPhone}\n`;
    message += `• Metode: ${deliveryMethod === 'kurir' ? 'Kurir Internal (Delivery)' : 'Ambil Sendiri di Cabang'}\n`;
    
    if (deliveryMethod === 'kurir') {
      message += `• Alamat Kirim: ${deliveryAddress}\n`;
    } else {
      const branchNames = {
        cabang1: 'Cabang 1 (Rumah Pemotongan Ayam - Plaosan)',
        cabang2: 'Cabang 2 (Pasar Plaosan)',
        cabang3: 'Cabang 3 (Outlet Sidorejo)'
      };
      message += `• Lokasi Ambil: ${branchNames[selectedBranch] || selectedBranch}\n`;
    }

    if (notes.trim()) {
      message += `• Catatan: ${notes}\n`;
    }
    
    message += `\n---------------------------------\n`;
    message += `*DAFTAR BELANJA:*\n\n`;

    items.forEach((item, index) => {
      const subtotalText = formatRupiah(item.price * item.qty);
      message += `${index + 1}. *${item.name}*\n   - Jumlah: ${item.qty} ${item.unit}\n   - Subtotal: ${subtotalText}\n\n`;
    });

    const totalText = formatRupiah(getGroupTotal(items));
    message += `---------------------------------\n`;
    message += `*Estimasi Total Belanja:* ${totalText}\n\n`;
    message += `_Mohon tunggu konfirmasi ketersediaan stok & ongkos kirim dari admin RA Chicken._`;

    const encodedText = encodeURIComponent(message);
    return `https://wa.me/${phone}?text=${encodedText}`;
  };

  return (
    <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-header">
          <h2>
            {step === 'form' ? (
              <button className="close-cart-btn" onClick={handleBackStep} style={{ marginRight: '8px' }}>
                <ArrowLeft size={20} />
              </button>
            ) : (
              <ShoppingCart size={22} style={{ marginRight: '8px' }} />
            )}
            {step === 'form' ? 'Data Pengiriman' : 'Keranjang Belanja'}
          </h2>
          <button className="close-cart-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="cart-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <ShoppingCart size={60} className="cart-empty-icon" />
              <h3>Keranjang Anda Kosong</h3>
              <p style={{ marginTop: '8px', fontSize: '14px' }}>
                Silakan jelajahi katalog kami dan tambahkan produk yang ingin Anda beli.
              </p>
            </div>
          ) : (
            <>
              {/* STEP 1: DAFTAR KERANJANG */}
              {step === 'cart' && (
                <>
                  {/* Grup Ayam Hidup */}
                  {liveItems.length > 0 && (
                    <div className="cart-group">
                      <div className="cart-group-title">Pemesanan Ayam Hidup (WA 1)</div>
                      {liveItems.map(item => (
                        <div key={item.id} className="cart-item">
                          <img src={item.image_url} alt={item.name} className="cart-item-img" />
                          <div className="cart-item-details">
                            <h4>{item.name}</h4>
                            <div className="cart-item-price">{formatRupiah(item.price)} / {item.unit}</div>
                            <div className="cart-item-control">
                              <div className="qty-selector">
                                <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.qty - 1)}>
                                  <Minus size={12} />
                                </button>
                                <span className="qty-val">{item.qty}</span>
                                <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.qty + 1)}>
                                  <Plus size={12} />
                                </button>
                              </div>
                              <button className="cart-item-remove" onClick={() => onRemoveItem(item.id)}>
                                <Trash2 size={14} style={{ marginRight: '4px' }} /> Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Grup Ayam Karkas & Frozen */}
                  {meatItems.length > 0 && (
                    <div className="cart-group">
                      <div className="cart-group-title">Pemesanan Karkas & Frozen (WA 2)</div>
                      {meatItems.map(item => (
                        <div key={item.id} className="cart-item">
                          <img src={item.image_url} alt={item.name} className="cart-item-img" />
                          <div className="cart-item-details">
                            <h4>{item.name}</h4>
                            <div className="cart-item-price">{formatRupiah(item.price)} / {item.unit}</div>
                            <div className="cart-item-control">
                              <div className="qty-selector">
                                <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.qty - 1)}>
                                  <Minus size={12} />
                                </button>
                                <span className="qty-val">{item.qty}</span>
                                <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.qty + 1)}>
                                  <Plus size={12} />
                                </button>
                              </div>
                              <button className="cart-item-remove" onClick={() => onRemoveItem(item.id)}>
                                <Trash2 size={14} style={{ marginRight: '4px' }} /> Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: FORMULIR PEMBELI */}
              {step === 'form' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <p style={{ fontSize: '13px', color: 'var(--color-dark-muted)', lineHeight: '1.4' }}>
                    Mohon lengkapi formulir di bawah ini agar kami dapat memproses pengiriman dengan cepat dan tepat.
                  </p>

                  {/* Input Nama */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={16} style={{ color: 'var(--color-primary)' }} /> Nama Lengkap
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Pak Budi Anto"
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--border-radius-sm)',
                        border: errors.name ? '1px solid var(--color-error)' : '1px solid var(--color-light-gray)',
                        outline: 'none'
                      }}
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                    />
                    {errors.name && <span style={{ fontSize: '11px', color: 'var(--color-error)' }}>{errors.name}</span>}
                  </div>

                  {/* Input HP */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Send size={16} style={{ color: 'var(--color-primary)' }} /> Nomor WA / HP Aktif
                    </label>
                    <input
                      type="tel"
                      placeholder="Contoh: 08123456789"
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--border-radius-sm)',
                        border: errors.phone ? '1px solid var(--color-error)' : '1px solid var(--color-light-gray)',
                        outline: 'none'
                      }}
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                    />
                    {errors.phone && <span style={{ fontSize: '11px', color: 'var(--color-error)' }}>{errors.phone}</span>}
                  </div>

                  {/* Pilihan Metode Pengiriman */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Truck size={16} style={{ color: 'var(--color-primary)' }} /> Metode Pengiriman
                    </label>
                    
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {/* Kurir Radio */}
                      <label style={{
                        flex: '1',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px',
                        border: '1px solid var(--color-light-gray)',
                        borderRadius: 'var(--border-radius-sm)',
                        cursor: 'pointer',
                        backgroundColor: deliveryMethod === 'kurir' ? 'var(--color-primary-light)' : 'transparent',
                        borderColor: deliveryMethod === 'kurir' ? 'var(--color-primary)' : 'var(--color-light-gray)'
                      }}>
                        <input
                          type="radio"
                          name="method"
                          value="kurir"
                          checked={deliveryMethod === 'kurir'}
                          onChange={() => setDeliveryMethod('kurir')}
                        />
                        <div style={{ fontSize: '12px' }}>
                          <strong>Kirim Kurir</strong>
                          <p style={{ fontSize: '10px', color: 'var(--color-dark-muted)' }}>Madiun Raya</p>
                        </div>
                      </label>

                      {/* Ambil Sendiri Radio */}
                      <label style={{
                        flex: '1',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px',
                        border: '1px solid var(--color-light-gray)',
                        borderRadius: 'var(--border-radius-sm)',
                        cursor: 'pointer',
                        backgroundColor: deliveryMethod === 'ambil' ? 'var(--color-primary-light)' : 'transparent',
                        borderColor: deliveryMethod === 'ambil' ? 'var(--color-primary)' : 'var(--color-light-gray)'
                      }}>
                        <input
                          type="radio"
                          name="method"
                          value="ambil"
                          checked={deliveryMethod === 'ambil'}
                          onChange={() => setDeliveryMethod('ambil')}
                        />
                        <div style={{ fontSize: '12px' }}>
                          <strong>Ambil Sendiri</strong>
                          <p style={{ fontSize: '10px', color: 'var(--color-dark-muted)' }}>Di Outlet</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Input Alamat (Jika Kurir) */}
                  {deliveryMethod === 'kurir' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={16} style={{ color: 'var(--color-primary)' }} /> Alamat Lengkap Pengiriman
                      </label>
                      <textarea
                        rows="3"
                        placeholder="Tulis nama jalan, nomor rumah, RT/RW, desa/kelurahan, kecamatan, kota/kabupaten"
                        style={{
                          padding: '10px 14px',
                          borderRadius: 'var(--border-radius-sm)',
                          border: errors.address ? '1px solid var(--color-error)' : '1px solid var(--color-light-gray)',
                          outline: 'none',
                          resize: 'vertical',
                          fontSize: '13px'
                        }}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                      />
                      {errors.address && <span style={{ fontSize: '11px', color: 'var(--color-error)' }}>{errors.address}</span>}
                    </div>
                  )}

                  {/* Pilihan Cabang Ambil (Jika Ambil Sendiri) */}
                  {deliveryMethod === 'ambil' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Store size={16} style={{ color: 'var(--color-primary)' }} /> Pilih Cabang Pengambilan
                      </label>
                      <select
                        style={{
                          padding: '10px 14px',
                          borderRadius: 'var(--border-radius-sm)',
                          border: '1px solid var(--color-light-gray)',
                          outline: 'none',
                          fontSize: '13px',
                          backgroundColor: 'white'
                        }}
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                      >
                        <option value="cabang1">Cabang 1 (Rumah Pemotongan Ayam - Plaosan)</option>
                        <option value="cabang2">Cabang 2 (Pasar Plaosan)</option>
                        <option value="cabang3">Cabang 3 (Outlet Sidorejo)</option>
                      </select>
                    </div>
                  )}

                  {/* Input Catatan Tambahan */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <HelpCircle size={16} style={{ color: 'var(--color-primary)' }} /> Catatan Pesanan
                    </label>
                    <textarea
                      rows="2"
                      placeholder="Contoh: Potong ayam karkas jadi 10 bagian, dada fillet dipisah pack..."
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--border-radius-sm)',
                        border: '1px solid var(--color-light-gray)',
                        outline: 'none',
                        resize: 'none',
                        fontSize: '13px'
                      }}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-row">
              <span>Total Item:</span>
              <span>{cart.reduce((sum, item) => sum + item.qty, 0)} Pcs</span>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Estimasi Total:</span>
              <span>{formatRupiah(cart.reduce((sum, item) => sum + (item.price * item.qty), 0))}</span>
            </div>

            <div className="cart-disclaimer">
              Data diri Anda akan disimpan otomatis untuk pemesanan berikutnya secara aman di browser lokal Anda.
            </div>

            {/* Tombol Aksi */}
            <div className="checkout-btn-wrapper">
              {step === 'cart' ? (
                <button
                  onClick={handleNextStep}
                  className="btn btn-primary"
                  style={{ width: '100%', fontWeight: '700' }}
                >
                  Isi Data Pengiriman
                </button>
              ) : (
                <>
                  {/* Tombol Kirim Ke WhatsApp sesuai router nomor */}
                  {liveItems.length > 0 && (
                    <a
                      href="#"
                      onClick={(e) => {
                        const link = getWhatsAppLink(liveItems, PHONE_LIVE, 'Ayam Hidup');
                        if (link === '#') e.preventDefault();
                        else window.open(link, '_blank');
                      }}
                      className="btn btn-whatsapp-checkout"
                    >
                      <Send size={16} /> Kirim Pesanan Ayam Hidup ({formatRupiah(getGroupTotal(liveItems))})
                    </a>
                  )}

                  {meatItems.length > 0 && (
                    <a
                      href="#"
                      onClick={(e) => {
                        const link = getWhatsAppLink(meatItems, PHONE_MEAT, 'Karkas & Frozen');
                        if (link === '#') e.preventDefault();
                        else window.open(link, '_blank');
                      }}
                      className="btn btn-whatsapp-checkout"
                    >
                      <Send size={16} /> Kirim Pesanan Karkas & Frozen ({formatRupiah(getGroupTotal(meatItems))})
                    </a>
                  )}

                  <button
                    onClick={handleBackStep}
                    className="btn btn-outline"
                    style={{ width: '100%', fontSize: '13px', padding: '10px' }}
                  >
                    Kembali ke Keranjang
                  </button>
                </>
              )}

              {step === 'cart' && (
                <button 
                  className="btn btn-outline" 
                  onClick={onClearCart}
                  style={{ width: '100%', fontSize: '13px', padding: '10px' }}
                >
                  Kosongkan Keranjang
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
