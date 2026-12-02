import React, { useState, useEffect, useRef } from 'react';
import { 
  LogOut, Plus, Edit, Trash2, Save, X, Database, Lock, Eye, 
  Search, Filter, ArrowUpDown, Download, Upload, Check, AlertTriangle, Info 
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminPanel({ products, onProductChange, onBackToStore }) {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(() => localStorage.getItem('ra_chicken_admin_token') || null);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Pencarian, Penyaringan & Pengurutan
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStock, setFilterStock] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');

  // Form State untuk Tambah / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null jika tambah baru
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('hidup');
  const [formPrice, setFormPrice] = useState('');
  const [formUnit, setFormUnit] = useState('ekor');
  const [formWholesale, setFormWholesale] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formStockStatus, setFormStockStatus] = useState('tersedia');
  
  const [formError, setFormError] = useState('');
  const [formSaving, setFormSaving] = useState(false);

  // Backup & Restore State
  const fileInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState('');

  // Upload Gambar & Tab Menu State
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRefUpload = useRef(null);
  const [activeTab, setActiveTab] = useState('products');

  // Pendeteksi Lebar Layar Mobile
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Helper untuk melakukan pemanggilan API dengan token otentikasi
  const authenticatedFetch = async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      
      if (response.status === 401 || response.status === 403) {
        handleSessionExpired();
        throw new Error('Sesi login telah kedaluwarsa. Silakan login kembali.');
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  const handleSessionExpired = () => {
    localStorage.removeItem('ra_chicken_admin_token');
    setToken(null);
    setAuthError('Sesi Anda telah kedaluwarsa. Silakan masuk kembali.');
  };

  // Handler Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal login.');
      }

      localStorage.setItem('ra_chicken_admin_token', data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Terjadi kesalahan koneksi server.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Handler Logout
  const handleLogout = () => {
    localStorage.removeItem('ra_chicken_admin_token');
    setToken(null);
  };

  // Buka Modal untuk Tambah Baru
  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('hidup');
    setFormPrice('');
    setFormUnit('ekor');
    setFormWholesale('');
    setFormDescription('');
    setFormImageUrl('');
    setFormStockStatus('tersedia');
    setFormError('');
    setIsModalOpen(true);
  };

  // Buka Modal untuk Edit
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormName(product.name || '');
    setFormCategory(product.category || 'hidup');
    setFormPrice(product.price || '');
    setFormUnit(product.unit || 'ekor');
    setFormWholesale(product.wholesale_price || '');
    setFormDescription(product.description || '');
    setFormImageUrl(product.image_url || '');
    setFormStockStatus(product.stock_status || 'tersedia');
    setFormError('');
    setIsModalOpen(true);
  };

  // Toggle Cepat Status Stok (Tersedia / Habis)
  const handleToggleStock = async (product) => {
    const newStatus = product.stock_status === 'tersedia' ? 'habis' : 'tersedia';
    
    const updatedPayload = {
      name: product.name,
      category: product.category,
      price: product.price,
      unit: product.unit,
      wholesale_price: product.wholesale_price,
      description: product.description,
      image_url: product.image_url,
      stock_status: newStatus
    };

    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/products/${product.id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedPayload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Gagal merubah stok.');
      }

      onProductChange(); // Refresh data produk di parent
    } catch (err) {
      alert(err.message);
    }
  };

  // Handler Simpan (Tambah Baru / Edit)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice) {
      setFormError('Nama produk dan harga wajib diisi.');
      return;
    }

    setFormSaving(true);
    setFormError('');

    const productPayload = {
      name: formName,
      category: formCategory,
      price: Number(formPrice),
      unit: formUnit,
      wholesale_price: formWholesale,
      description: formDescription,
      image_url: formImageUrl || null,
      stock_status: formStockStatus
    };

    try {
      let response;
      if (editingProduct) {
        // Simpan Edit
        response = await authenticatedFetch(`${API_BASE_URL}/api/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(productPayload)
        });
      } else {
        // Simpan Baru
        response = await authenticatedFetch(`${API_BASE_URL}/api/products`, {
          method: 'POST',
          body: JSON.stringify(productPayload)
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Gagal menyimpan produk.');
      }

      setIsModalOpen(false);
      onProductChange(); // Refresh data produk di parent
    } catch (err) {
      setFormError(err.message || 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setFormSaving(false);
    }
  };

  // Handler Hapus Produk
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus produk ini secara permanen dari database MySQL?')) return;

    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/api/products/${productId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Gagal menghapus produk.');
      }

      onProductChange(); // Refresh data produk
    } catch (err) {
      alert(err.message);
    }
  };

  // ----------------------------------------------------
  // FITUR: EKSPOR DATABASE KE BERKAS JSON (BACKUP)
  // ----------------------------------------------------
  const handleExportDatabase = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `backup_db_rachicken_${new Date().toISOString().slice(0,10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (error) {
      alert('Gagal mengekspor database: ' + error.message);
    }
  };

  // ----------------------------------------------------
  // FITUR: IMPOR DATABASE DARI BERKAS JSON (RESTORE)
  // ----------------------------------------------------
  const handleImportDatabase = (e) => {
    const fileReader = new FileReader();
    const file = e.target.files[0];
    if (!file) return;

    fileReader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (!Array.isArray(importedData)) {
          throw new Error('Format berkas backup tidak valid (Harus berupa Array JSON).');
        }

        if (!window.confirm(`Menemukan ${importedData.length} produk di file backup. Impor produk ke MySQL sekarang?`)) return;

        setImportStatus('Mengimpor produk...');
        
        // Impor satu persatu produk
        let successCount = 0;
        for (const item of importedData) {
          try {
            const response = await authenticatedFetch(`${API_BASE_URL}/api/products`, {
              method: 'POST',
              body: JSON.stringify({
                name: item.name,
                category: item.category,
                price: item.price,
                unit: item.unit,
                wholesale_price: item.wholesale_price,
                description: item.description,
                image_url: item.image_url
              })
            });
            if (response.ok) successCount++;
          } catch (itemErr) {
            console.error('Gagal impor item:', item.name, itemErr.message);
          }
        }

        setImportStatus(`Impor selesai! Berhasil memasukkan ${successCount} dari ${importedData.length} produk.`);
        onProductChange(); // Refresh data produk di parent
        
        setTimeout(() => {
          setImportStatus('');
        }, 5000);
      } catch (error) {
        alert('Gagal mengimpor database: ' + error.message);
        setImportStatus('');
      }
    };
    fileReader.readAsText(file);
    e.target.value = null; // Reset input file
  };

  // Handler Upload Foto langsung ke Server lokal (MySQL/Express)
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran berkas terlalu besar. Maksimal adalah 2MB.');
      return;
    }

    setUploadingImage(true);
    setFormError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal mengunggah foto.');
      }

      setFormImageUrl(data.imageUrl);
    } catch (err) {
      setFormError(err.message || 'Gagal mengunggah foto ke server.');
    } finally {
      setUploadingImage(false);
    }
  };

  // ----------------------------------------------------
  // LOGIKA DASHBOARD STATISTIK
  // ----------------------------------------------------
  const totalProducts = products.length;
  const inStockProducts = products.filter(p => p.stock_status === 'tersedia').length;
  const outOfStockProducts = products.filter(p => p.stock_status === 'habis').length;
  
  const categoryStats = {
    hidup: products.filter(p => p.category === 'hidup').length,
    karkas: products.filter(p => p.category === 'karkas').length,
    frozen: products.filter(p => p.category === 'frozen').length,
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };

  // ----------------------------------------------------
  // LOGIKA FILTER & SORT DI TABEL ADMIN
  // ----------------------------------------------------
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesStock = filterStock === 'all' || product.stock_status === filterStock;
    return matchesSearch && matchesCategory && matchesStock;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'category-asc') return a.category.localeCompare(b.category);
    return 0;
  });

  // TAMPILAN LOGIN FORM (JIKA BELUM LOGIN / TOKEN KOSONG)
  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '24px', backgroundColor: 'var(--color-light)' }}>
        <div style={{ width: '100%', maxWidth: '400px', backgroundColor: 'white', padding: '40px 32px', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--color-light-gray)' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <img 
              src="/logo.png" 
              alt="RA Chicken Logo" 
              style={{ width: '90px', height: '90px', objectFit: 'contain', marginBottom: '16px', borderRadius: '12px' }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Login Admin RA Chicken</h2>
            <p style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Masukkan sandi administrator database lokal</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {authError && (
              <div style={{ backgroundColor: 'var(--color-error-light)', color: 'var(--color-error)', padding: '12px', borderRadius: 'var(--border-radius-sm)', fontSize: '12px', fontWeight: 'bold' }}>
                {authError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700' }}>Kata Sandi</label>
              <input
                type="password"
                placeholder="Masukkan password admin..."
                style={{ padding: '10px 14px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={authLoading} style={{ width: '100%', padding: '12px', marginTop: '8px' }}>
              {authLoading ? 'Mencocokkan...' : 'Masuk'}
            </button>

            <button type="button" className="btn btn-outline" onClick={onBackToStore} style={{ width: '100%', padding: '10px' }}>
              Kembali ke Toko
            </button>
          </form>
        </div>
      </div>
    );
  }

  // TAMPILAN DASHBOARD UTAMA (JIKA SUDAH LOGIN)
  return (
    <div style={{ backgroundColor: 'var(--color-light)', minHeight: '100vh', padding: '40px 0' }}>
      <div className="container">
        {/* Dashboard Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px', borderBottom: '1px solid var(--color-light-gray)', paddingBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase' }}>
              <Database size={16} /> MySQL Database Manager
            </div>
            <h2 style={{ fontSize: '28px', marginTop: '4px' }}>Panel Admin RA Chicken</h2>
            <p style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Status Koneksi: <strong style={{ color: 'var(--color-success)' }}>Terhubung ke Local Server (Port 5000)</strong></p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={onBackToStore}>
              <Eye size={16} /> Lihat Toko
            </button>
            <button className="btn btn-primary" onClick={openAddModal}>
              <Plus size={16} /> Tambah Produk
            </button>
            <button className="btn btn-outline" onClick={handleExportDatabase} title="Backup Database ke File JSON">
              <Download size={16} /> Ekspor DB
            </button>
            <button className="btn btn-outline" onClick={() => fileInputRef.current.click()} title="Pulihkan Database dari JSON">
              <Upload size={16} /> Impor DB
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept=".json" 
              onChange={handleImportDatabase}
            />
            <button className="btn btn-outline" onClick={handleLogout} style={{ color: 'var(--color-error)', borderColor: 'rgba(220, 50, 12, 0.2)' }}>
              <LogOut size={16} /> Keluar
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--color-light-gray)', marginBottom: '24px', paddingBottom: '2px', overflowX: 'auto' }}>
          <button 
            onClick={() => setActiveTab('products')} 
            style={{
              padding: '10px 16px',
              fontFamily: 'var(--font-heading)',
              fontWeight: '700',
              fontSize: '14px',
              border: 'none',
              backgroundColor: 'transparent',
              borderBottom: activeTab === 'products' ? '3px solid var(--color-primary)' : '3px solid transparent',
              color: activeTab === 'products' ? 'var(--color-primary)' : 'var(--color-dark-muted)',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            🐔 Produk & Stok
          </button>
          
          <button 
            onClick={() => setActiveTab('cashier')} 
            style={{
              padding: '10px 16px',
              fontFamily: 'var(--font-heading)',
              fontWeight: '700',
              fontSize: '14px',
              border: 'none',
              backgroundColor: 'transparent',
              borderBottom: activeTab === 'cashier' ? '3px solid var(--color-primary)' : '3px solid transparent',
              color: activeTab === 'cashier' ? 'var(--color-primary)' : 'var(--color-dark-muted)',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            💸 Kasir & POS <span style={{ fontSize: '9px', backgroundColor: 'var(--color-light-gray)', padding: '2px 6px', borderRadius: '4px', marginLeft: '4px', fontWeight: 'normal' }}>Roadmap</span>
          </button>

          <button 
            onClick={() => setActiveTab('shipping')} 
            style={{
              padding: '10px 16px',
              fontFamily: 'var(--font-heading)',
              fontWeight: '700',
              fontSize: '14px',
              border: 'none',
              backgroundColor: 'transparent',
              borderBottom: activeTab === 'shipping' ? '3px solid var(--color-primary)' : '3px solid transparent',
              color: activeTab === 'shipping' ? 'var(--color-primary)' : 'var(--color-dark-muted)',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            🚚 Kurir & Pengiriman <span style={{ fontSize: '9px', backgroundColor: 'var(--color-light-gray)', padding: '2px 6px', borderRadius: '4px', marginLeft: '4px', fontWeight: 'normal' }}>Roadmap</span>
          </button>

          <button 
            onClick={() => setActiveTab('finance')} 
            style={{
              padding: '10px 16px',
              fontFamily: 'var(--font-heading)',
              fontWeight: '700',
              fontSize: '14px',
              border: 'none',
              backgroundColor: 'transparent',
              borderBottom: activeTab === 'finance' ? '3px solid var(--color-primary)' : '3px solid transparent',
              color: activeTab === 'finance' ? 'var(--color-primary)' : 'var(--color-dark-muted)',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            📊 Laporan Keuangan <span style={{ fontSize: '9px', backgroundColor: 'var(--color-light-gray)', padding: '2px 6px', borderRadius: '4px', marginLeft: '4px', fontWeight: 'normal' }}>Roadmap</span>
          </button>
        </div>

        {activeTab === 'products' && (
          <>

        {/* Notifikasi Impor */}
        {importStatus && (
          <div style={{ 
            backgroundColor: importStatus.includes('selesai') ? 'var(--color-success-light)' : 'var(--color-primary-light)',
            color: importStatus.includes('selesai') ? 'var(--color-success)' : 'var(--color-primary)',
            padding: '16px 24px', 
            borderRadius: 'var(--border-radius-md)', 
            marginBottom: '24px',
            fontWeight: 'bold',
            fontSize: '14px',
            border: '1.5px solid currentColor',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Info size={18} /> {importStatus}
          </div>
        )}

        {/* WIDGET STATISTIK DASHBOARD */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          {/* Card 1: Total Produk */}
          <div style={{ backgroundColor: 'white', padding: '20px 24px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-dark-muted)', fontWeight: 'bold', textTransform: 'uppercase' }}>Total Jenis Produk</span>
            <h3 style={{ fontSize: '28px', marginTop: '8px', color: 'var(--color-dark)' }}>{totalProducts}</h3>
            <p style={{ fontSize: '11px', color: 'var(--color-dark-muted)', marginTop: '4px' }}>Tercatat di MySQL</p>
          </div>

          {/* Card 2: Stok Tersedia */}
          <div style={{ backgroundColor: 'white', padding: '20px 24px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-success)', fontWeight: 'bold', textTransform: 'uppercase' }}>Stok Tersedia</span>
            <h3 style={{ fontSize: '28px', marginTop: '8px', color: 'var(--color-success)' }}>{inStockProducts}</h3>
            <p style={{ fontSize: '11px', color: 'var(--color-dark-muted)', marginTop: '4px' }}>Ditampilkan di katalog web</p>
          </div>

          {/* Card 3: Stok Habis */}
          <div style={{ backgroundColor: 'white', padding: '20px 24px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-error)', fontWeight: 'bold', textTransform: 'uppercase' }}>Stok Habis</span>
            <h3 style={{ fontSize: '28px', marginTop: '8px', color: 'var(--color-error)' }}>{outOfStockProducts}</h3>
            <p style={{ fontSize: '11px', color: 'var(--color-dark-muted)', marginTop: '4px' }}>Butuh penambahan stok</p>
          </div>

          {/* Card 4: Ringkasan Kategori */}
          <div style={{ backgroundColor: 'white', padding: '20px 24px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-secondary)', fontWeight: 'bold', textTransform: 'uppercase' }}>Ringkasan Kategori</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ayam Hidup:</span>
                <strong>{categoryStats.hidup}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ayam Karkas:</span>
                <strong>{categoryStats.karkas}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ayam Frozen:</span>
                <strong>{categoryStats.frozen}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* TABEL CONTROLS (Pencarian & Penyaringan) */}
        <div style={{ backgroundColor: 'white', padding: '20px 24px', borderRadius: 'var(--border-radius-md) var(--border-radius-md) 0 0', border: '1px solid var(--color-light-gray)', borderBottom: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          {/* Pencarian */}
          <div style={{ position: 'relative', maxWidth: '300px', width: '100%' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-dark-muted)' }} size={16} />
            <input
              type="text"
              placeholder="Cari di tabel admin..."
              style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: 'var(--border-radius-full)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filter Row */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', fontSize: '13px' }}>
            {/* Filter Kategori */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Filter size={14} style={{ color: 'var(--color-dark-muted)' }} /> Kategori:
              <select
                style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', backgroundColor: 'white' }}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">Semua</option>
                <option value="hidup">Ayam Hidup</option>
                <option value="karkas">Ayam Karkas</option>
                <option value="frozen">Ayam Frozen</option>
              </select>
            </div>

            {/* Filter Status Stok */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              Stok:
              <select
                style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', backgroundColor: 'white' }}
                value={filterStock}
                onChange={(e) => setFilterStock(e.target.value)}
              >
                <option value="all">Semua</option>
                <option value="tersedia">Tersedia</option>
                <option value="habis">Habis</option>
              </select>
            </div>

            {/* Urutkan (Sort By) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpDown size={14} style={{ color: 'var(--color-dark-muted)' }} /> Urutkan:
              <select
                style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', backgroundColor: 'white' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name-asc">Nama A-Z</option>
                <option value="name-desc">Nama Z-A</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="category-asc">Per Kategori</option>
              </select>
            </div>
          </div>
        </div>

        {/* Database Table (Desktop) / Product Cards (Mobile) */}
        {isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {sortedProducts.map((product) => (
              <div 
                key={product.id} 
                style={{ 
                  backgroundColor: 'white', 
                  borderRadius: 'var(--border-radius-md)', 
                  border: '1px solid var(--color-light-gray)', 
                  boxShadow: 'var(--shadow-sm)', 
                  padding: '20px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px' 
                }}
              >
                {/* Header Produk (Gambar + Nama + Kategori) */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <img 
                    src={product.image_url || '/logo.png'} 
                    alt={product.name} 
                    style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--color-light-gray)' }}
                    onError={(e) => { e.target.src = '/logo.png'; }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-primary)', fontWeight: 'bold' }}>
                      {product.category === 'hidup' ? '🐔 Ayam Hidup' : product.category === 'karkas' ? '🔪 Ayam Karkas' : '❄️ Ayam Frozen'}
                    </span>
                    <strong style={{ fontSize: '16px', color: 'var(--color-dark)' }}>{product.name}</strong>
                    <span style={{ fontSize: '12px', color: 'var(--color-dark-muted)' }}>
                      Satuan: {product.unit}
                    </span>
                  </div>
                </div>

                {/* Info Harga */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1.5px dashed var(--color-light-gray)', paddingTop: '10px', fontSize: '13px' }}>
                  <div>
                    <span style={{ color: 'var(--color-dark-muted)', fontSize: '11px', display: 'block' }}>Harga Eceran</span>
                    <strong style={{ color: 'var(--color-primary)', fontSize: '15px' }}>{formatRupiah(product.price)}</strong>
                  </div>
                  {product.wholesale_price && (
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--color-dark-muted)', fontSize: '11px', display: 'block' }}>Grosir/Diskon</span>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-success)' }}>{product.wholesale_price}</span>
                    </div>
                  )}
                </div>

                {/* Status Stok & Aksi */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-light-gray)', paddingTop: '12px', gap: '10px' }}>
                  {/* Status Stok Button (Touchable) */}
                  <button 
                    onClick={() => handleToggleStock(product)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      backgroundColor: product.stock_status === 'tersedia' ? 'var(--color-success-light)' : 'var(--color-error-light)',
                      color: product.stock_status === 'tersedia' ? 'var(--color-success)' : 'var(--color-error)',
                      border: '1.5px solid currentColor',
                      cursor: 'pointer',
                      flex: 1,
                      textAlign: 'center'
                    }}
                  >
                    Stok: {product.stock_status}
                  </button>

                  {/* Edit Button */}
                  <button 
                    onClick={() => openEditModal(product)}
                    style={{ 
                      padding: '10px 16px', 
                      borderRadius: '8px', 
                      backgroundColor: 'var(--color-light-gray)', 
                      color: 'var(--color-dark)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      fontSize: '12px', 
                      fontWeight: 'bold',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Edit size={14} /> Edit
                  </button>

                  {/* Delete Button */}
                  <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    style={{ 
                      padding: '10px 14px', 
                      borderRadius: '8px', 
                      backgroundColor: 'var(--color-error-light)', 
                      color: 'var(--color-error)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    aria-label="Hapus"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {sortedProducts.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', backgroundColor: 'white', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', color: 'var(--color-dark-muted)' }}>
                Tidak ada produk yang cocok dengan pencarian / penyaringan.
              </div>
            )}
          </div>
        ) : (
          <div style={{ backgroundColor: 'white', borderRadius: '0 0 var(--border-radius-md) var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-light-gray)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-light)', borderBottom: '1px solid var(--color-light-gray)', fontWeight: '700' }}>
                  <th style={{ padding: '16px 24px' }}>Nama Produk</th>
                  <th style={{ padding: '16px 24px' }}>Kategori</th>
                  <th style={{ padding: '16px 24px' }}>Harga / Satuan</th>
                  <th style={{ padding: '16px 24px' }}>Info Grosir</th>
                  <th style={{ padding: '16px 24px', textAlign: 'center' }}>Status Stok</th>
                  <th style={{ padding: '16px 24px', textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {sortedProducts.map((product) => (
                  <tr key={product.id} style={{ borderBottom: '1px solid var(--color-light-gray)', transition: 'var(--transition-fast)' }}>
                    <td style={{ padding: '16px 24px', fontWeight: '600' }}>{product.name}</td>
                    <td style={{ padding: '16px 24px', textTransform: 'capitalize' }}>{product.category}</td>
                    <td style={{ padding: '16px 24px', color: 'var(--color-primary)', fontWeight: '700' }}>
                      {formatRupiah(product.price)} <span style={{ color: 'var(--color-dark-muted)', fontWeight: 'normal', fontSize: '12px' }}>/ {product.unit}</span>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '12px', color: 'var(--color-success)', fontWeight: '600' }}>
                      {product.wholesale_price || '-'}
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleToggleStock(product)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 'var(--border-radius-full)',
                          fontSize: '11px',
                          fontWeight: '800',
                          textTransform: 'uppercase',
                          backgroundColor: product.stock_status === 'tersedia' ? 'var(--color-success-light)' : 'var(--color-error-light)',
                          color: product.stock_status === 'tersedia' ? 'var(--color-success)' : 'var(--color-error)',
                          border: '1px solid currentColor',
                          transition: 'var(--transition-fast)'
                        }}
                      >
                        {product.stock_status}
                      </button>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button 
                          onClick={() => openEditModal(product)} 
                          style={{ padding: '8px', borderRadius: '8px', backgroundColor: 'var(--color-light-gray)', color: 'var(--color-dark)' }}
                          aria-label="Edit"
                        >
                          <Edit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)} 
                          style={{ padding: '8px', borderRadius: '8px', backgroundColor: 'var(--color-error-light)', color: 'var(--color-error)' }}
                          aria-label="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {sortedProducts.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-dark-muted)' }}>
                      Tidak ada produk yang cocok dengan pencarian / penyaringan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </>
      )}

      {/* ROADMAP TAB 2: KASIR */}
      {activeTab === 'cashier' && (
        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)', textAlign: 'center', margin: '20px auto' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>💸</div>
          <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>Modul Kasir & POS (Point of Sale)</h3>
          <span style={{ display: 'inline-block', backgroundColor: 'var(--color-primary-alpha)', color: 'var(--color-primary)', padding: '6px 16px', borderRadius: 'var(--border-radius-full)', fontSize: '12px', fontWeight: 'bold', marginBottom: '24px' }}>Rencana Pengembangan Jangka Panjang</span>
          <p style={{ maxWidth: '600px', margin: '0 auto 32px auto', fontSize: '14px', color: 'var(--color-dark-muted)', lineHeight: '1.6' }}>
            Modul ini dirancang khusus untuk memfasilitasi transaksi langsung (penjualan kasir) di setiap outlet cabang RA Chicken. Transaksi penjualan kasir akan otomatis memotong stok produk di database MySQL dan menghasilkan laporan pemasukan harian secara real-time.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', maxWidth: '800px', margin: '0 auto', textAlign: 'left' }}>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>🧾 Pencetakan Struk Pembayaran</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Mendukung cetak struk belanja thermal untuk pelanggan eceran dan grosir langsung dari aplikasi.</span>
            </div>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>🔄 Sinkronisasi Stok Instan</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Stok di MySQL terpotong otomatis saat kasir melakukan transaksi, menghindari konflik data stok.</span>
            </div>
          </div>
        </div>
      )}

      {/* ROADMAP TAB 3: KURIR PENGIRIMAN */}
      {activeTab === 'shipping' && (
        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)', textAlign: 'center', margin: '20px auto' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🚚</div>
          <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>Modul Kurir & Pengiriman Internal</h3>
          <span style={{ display: 'inline-block', backgroundColor: 'var(--color-primary-alpha)', color: 'var(--color-primary)', padding: '6px 16px', borderRadius: 'var(--border-radius-full)', fontSize: '12px', fontWeight: 'bold', marginBottom: '24px' }}>Rencana Pengembangan Jangka Panjang</span>
          <p style={{ maxWidth: '600px', margin: '0 auto 32px auto', fontSize: '14px', color: 'var(--color-dark-muted)', lineHeight: '1.6' }}>
            Modul ini dirancang khusus untuk mengelola operasional pengiriman wilayah Karesidenan Madiun menggunakan kurir internal RA Chicken. Membantu admin menugaskan pesanan masuk dari WhatsApp ke kurir tertentu dan memantau status pengantaran.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', maxWidth: '800px', margin: '0 auto', textAlign: 'left' }}>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>📍 Penugasan & Rute Kurir</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Mengelompokkan pesanan berdasarkan rute karesidenan Madiun untuk menghemat biaya bensin kurir.</span>
            </div>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>📱 Konfirmasi Pengiriman Real-time</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Kurir dapat mengubah status pesanan menjadi 'Terkirim' setelah menyerahkan daging ayam ke pelanggan.</span>
            </div>
          </div>
        </div>
      )}

      {/* ROADMAP TAB 4: LAPORAN KEUANGAN */}
      {activeTab === 'finance' && (
        <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--color-light-gray)', boxShadow: 'var(--shadow-sm)', textAlign: 'center', margin: '20px auto' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📊</div>
          <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>Modul Laporan Keuangan & Analisis Laba</h3>
          <span style={{ display: 'inline-block', backgroundColor: 'var(--color-primary-alpha)', color: 'var(--color-primary)', padding: '6px 16px', borderRadius: 'var(--border-radius-full)', fontSize: '12px', fontWeight: 'bold', marginBottom: '24px' }}>Rencana Pengembangan Jangka Panjang</span>
          <p style={{ maxWidth: '600px', margin: '0 auto 32px auto', fontSize: '14px', color: 'var(--color-dark-muted)', lineHeight: '1.6' }}>
            Modul ini merekam seluruh arus kas (pemasukan dari pesanan kasir/web, serta pengeluaran operasional). Menghasilkan grafik laba rugi bulanan dan statistik penjualan jenis produk terlaris di RA Chicken.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', maxWidth: '800px', margin: '0 auto', textAlign: 'left' }}>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>📈 Grafik Laba Rugi Bulanan</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Visualisasi laba kotor, biaya operasional kurir/pakan, dan laba bersih bulanan secara transparan.</span>
            </div>
            <div style={{ padding: '20px', borderRadius: '8px', border: '1px solid var(--color-light-gray)', backgroundColor: 'var(--color-light)' }}>
              <strong style={{ display: 'block', fontSize: '15px', marginBottom: '8px' }}>🍗 Produk Terlaris (Best Seller)</strong>
              <span style={{ fontSize: '13px', color: 'var(--color-dark-muted)' }}>Analisis statistik otomatis kategori ayam yang paling banyak terjual (karkas, frozen, hidup).</span>
            </div>
          </div>
        </div>
      )}
    </div>

      {/* MODAL FORM TAMBAH / EDIT */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: 'var(--border-radius-md)', width: '95%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
            {/* Modal Header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-light-gray)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px' }}>{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--color-dark-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSaveProduct} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {formError && (
                <div style={{ backgroundColor: 'var(--color-error-light)', color: 'var(--color-error)', padding: '10px', borderRadius: 'var(--border-radius-sm)', fontSize: '12px', fontWeight: 'bold' }}>
                  {formError}
                </div>
              )}

              {/* Input Nama */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>Nama Produk</label>
                <input
                  type="text"
                  placeholder="Contoh: Ayam Hidup Broiler Jumbo"
                  style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px' }}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              {/* Row: Kategori, Satuan & Status Stok */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: '1 1 120px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700' }}>Kategori</label>
                  <select
                    style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px', backgroundColor: 'white' }}
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    <option value="hidup">Ayam Hidup</option>
                    <option value="karkas">Ayam Karkas</option>
                    <option value="frozen">Ayam Frozen</option>
                  </select>
                </div>
                
                <div style={{ flex: '1 1 100px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700' }}>Satuan</label>
                  <select
                    style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px', backgroundColor: 'white' }}
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                  >
                    <option value="ekor">ekor</option>
                    <option value="kg">kg</option>
                  </select>
                </div>

                <div style={{ flex: '1 1 120px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700' }}>Status Stok</label>
                  <select
                    style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px', backgroundColor: 'white' }}
                    value={formStockStatus}
                    onChange={(e) => setFormStockStatus(e.target.value)}
                  >
                    <option value="tersedia">Tersedia</option>
                    <option value="habis">Habis</option>
                  </select>
                </div>
              </div>

              {/* Row: Harga & Info Grosir */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700' }}>Harga Eceran (Rp)</label>
                  <input
                    type="number"
                    placeholder="Contoh: 24000"
                    style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px' }}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    required
                  />
                </div>
                
                <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700' }}>Info Grosir / Diskon</label>
                  <input
                    type="text"
                    placeholder="Contoh: Rp 22.000 (Min. 50 kg)"
                    style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px' }}
                    value={formWholesale}
                    onChange={(e) => setFormWholesale(e.target.value)}
                  />
                </div>
              </div>

              {/* Input Deskripsi */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>Deskripsi Produk</label>
                <textarea
                  rows="2"
                  placeholder="Keterangan mengenai kelebihan atau ukuran produk..."
                  style={{ padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px', resize: 'none' }}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              {/* Input Image URL + Upload + Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700' }}>Gambar Produk (Pilih File / Isi URL)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Contoh: /uploads/171234.png atau isi URL luar"
                    style={{ flex: '1 1 200px', padding: '8px 12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--color-light-gray)', outline: 'none', fontSize: '13px' }}
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => fileInputRefUpload.current.click()}
                    style={{ flex: isMobile ? '1 1 100%' : '0 0 auto', padding: '8px 14px', fontSize: '12px', whiteSpace: 'nowrap' }}
                    disabled={uploadingImage}
                  >
                    {uploadingImage ? 'Mengupload...' : 'Unggah Foto'}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRefUpload}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                </div>
                <span style={{ fontSize: '11px', color: 'var(--color-dark-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                  💡 <strong>Tips Foto:</strong> Gunakan gambar JPG/PNG dengan aspek rasio <strong>4:3 (contoh: 800x600 px)</strong> dan berkas <strong>maksimal 2MB</strong> untuk hasil tampilan terbaik di katalog website.
                </span>
                
                {/* Visual Image Preview */}
                {formImageUrl && (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--color-dark-muted)', fontWeight: 'bold' }}>Pratinjau Foto:</span>
                    <img
                      src={formImageUrl}
                      alt="Pratinjau Produk"
                      style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--color-light-gray)' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div style={{ display: 'flex', flexWrap: 'wrap-reverse', gap: '12px', marginTop: '8px', borderTop: '1px solid var(--color-light-gray)', paddingTop: '16px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsModalOpen(false)}
                  style={{ flex: '1 1 120px', padding: '10px' }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={formSaving}
                  style={{ flex: '1 1 120px', padding: '10px' }}
                >
                  {formSaving ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
