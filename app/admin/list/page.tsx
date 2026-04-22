'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  images: string[];
}

export default function ListItemsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) setProducts(data.products);
    } catch {
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    const token = localStorage.getItem('adminToken');
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Product deleted');
        fetchProducts();
      } else {
        toast.error(data.message || 'Delete failed');
      }
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400 text-sm">Loading products...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-sm font-bold text-gray-700 mb-6 uppercase tracking-wide">
        All Products List
      </h2>

      {products.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded">
          <p className="text-gray-400 text-sm mb-2">No products yet.</p>
          <p className="text-gray-300 text-xs">Go to Add Items to create your first product.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-[70px_1fr_110px_80px_100px] gap-4 px-4 py-3 bg-gray-50 border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Image</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Price</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Action</span>
          </div>

          {/* Table Rows */}
          {products.map((p, i) => (
            <div
              key={p._id}
              className={`grid grid-cols-[70px_1fr_110px_80px_100px] gap-4 px-4 py-3 items-center ${
                i < products.length - 1 ? 'border-b border-gray-100' : ''
              } hover:bg-gray-50 transition-colors`}
            >
              <img
                src={
                  p.images?.[0] ||
                  `https://placehold.co/56x70/f3f4f6/9ca3af?text=${encodeURIComponent(p.name.substring(0, 2))}`
                }
                alt={p.name}
                className="w-14 h-[70px] object-cover bg-gray-100 rounded"
              />
              <span className="text-sm text-gray-700 font-medium leading-snug">{p.name}</span>
              <span className="text-sm text-gray-500">{p.category}</span>
              <span className="text-sm font-semibold text-gray-800">${p.price}</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Link
                  href={`/admin/edit/${p._id}`}
                  className="text-blue-500 hover:text-blue-700 transition-colors font-semibold text-xs"
                  title="Edit product"
                >
                  ✏️
                </Link>
                <button
                  onClick={() => deleteProduct(p._id)}
                  className="text-gray-300 hover:text-red-500 transition-colors font-bold text-lg leading-none"
                  title="Delete product"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">
        {products.length} product{products.length !== 1 ? 's' : ''} total
      </p>
    </div>
  );
}
