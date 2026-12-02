import React, { useState } from 'react';
import { Search, ShoppingCart, Info, Check, Plus, Minus } from 'lucide-react';

export default function Catalog({ products, cart, onAddToCart, onUpdateQty }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mapping kategori ke nama bahasa Indonesia
  const categories = [
    { id: 'all', name: 'Semua Produk' },
    { id: 'hidup', name: 'Ayam Hidup' },
    { id: 'karkas', name: 'Ayam Karkas' },
    { id: 'frozen', name: 'Ayam Frozen' }
  ];

  // Filter produk berdasarkan kategori dan pencarian
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cek apakah item ada di keranjang
  const getItemQtyInCart = (productId) => {
    const item = cart.find(item => item.id === productId);
    return item ? item.qty : 0;
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number);
  };

  return (
    <section id="products" className="section" style={{ backgroundColor: 'white' }}>
      <div className="container">
        {/* Title */}
        <div className="section-title-wrapper">
          <span className="section-subtitle">Daftar Produk</span>
          <h2 className="section-title">Katalog Belanja RA Chicken</h2>
          <p className="section-desc">
            Pilih produk yang Anda butuhkan di bawah ini. Estimasi total belanja akan dihitung otomatis untuk dikirim ke nomor pemesanan WhatsApp yang sesuai.
          </p>
        </div>

        {/* Controls: Filter & Search */}
        <div className="catalog-controls">
          <div className="catalog-filter-row">
            {/* Kategori */}
            <div className="filter-buttons">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Pencarian */}
            <div className="search-bar">
              <Search className="search-icon" size={18} />
              <input
                type="text"
                placeholder="Cari produk ayam..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => {
              const qtyInCart = getItemQtyInCart(product.id);
              const isAvailable = product.stock_status === 'tersedia';

              return (
                <div key={product.id} className="product-card">
                  {/* Image Wrapper */}
                  <div className="product-img-wrapper">
                    <span className={`product-badge badge-${product.category}`}>
                      {product.category}
                    </span>
                    {!isAvailable && (
                      <div className="stock-badge-out">
                        Habis
                      </div>
                    )}
                    <img
                      src={product.image_url || "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=500&auto=format&fit=crop&q=80"}
                      alt={product.name}
                      className="product-img"
                    />
                  </div>

                  {/* Info */}
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-desc">{product.description}</p>
                    
                    {/* Harga */}
                    <div className="product-price-row">
                      <div>
                        <span className="price-main">{formatRupiah(product.price)}</span>
                        <span className="price-unit"> / {product.unit}</span>
                      </div>
                      {product.wholesale_price && (
                        <div className="price-grosir">
                          <Info size={12} /> {product.wholesale_price}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="product-actions">
                      {isAvailable && (
                        <>
                          {qtyInCart > 0 ? (
                            <div className="qty-selector" style={{ width: '100%', justifyContent: 'space-between' }}>
                              <button 
                                className="qty-btn" 
                                onClick={() => onUpdateQty(product.id, qtyInCart - 1)}
                                aria-label="Kurangi"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="qty-val">{qtyInCart} {product.unit}</span>
                              <button 
                                className="qty-btn" 
                                onClick={() => onUpdateQty(product.id, qtyInCart + 1)}
                                aria-label="Tambah"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-primary product-card-btn"
                              onClick={() => onAddToCart(product)}
                            >
                              <ShoppingCart size={14} /> Tambah ke Keranjang
                            </button>
                          )}
                        </>
                      )}
                      
                      {!isAvailable && (
                        <button
                          className="btn btn-outline product-card-btn"
                          disabled
                          style={{ cursor: 'not-allowed', opacity: 0.6, width: '100%' }}
                        >
                          Stok Kosong
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-products">
              <h3>Produk tidak ditemukan</h3>
              <p>Coba gunakan kata kunci pencarian yang lain.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
