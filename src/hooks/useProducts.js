import { useState, useEffect, useCallback } from 'react';
import { defaultProducts } from '../data/products';

export function useProducts() {
  const [products, setProducts] = useState(defaultProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${apiBaseUrl}/api/products`);
      if (!response.ok) {
        throw new Error('Gagal mengambil data dari server MySQL.');
      }
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Normalisasi harga menjadi bertipe angka
        const normalized = data.map(p => ({
          ...p,
          price: Number(p.price)
        }));
        setProducts(normalized);
        setError(null);
      } else {
        // Jika database MySQL terhubung tapi kosong, tampilkan data default
        console.info("Database MySQL kosong. Menampilkan data bawaan.");
        setProducts(defaultProducts);
      }
    } catch (err) {
      console.warn("Menggunakan data fallback lokal karena server API mati:", err.message);
      setError(err.message);
      setProducts(defaultProducts); // Fallback agar web tidak crash
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}
