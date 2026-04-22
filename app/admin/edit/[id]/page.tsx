'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  subCategory: string;
  price: number;
  sizes: string[];
  images: string[];
  bestseller: boolean;
  latestArrival: boolean;
}

export default function EditItemPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [images, setImages] = useState<(File | null)[]>([null, null, null, null]);
  const [previews, setPreviews] = useState<(string | null)[]>([null, null, null, null]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Men',
    subCategory: 'Topwear',
    price: '',
    bestseller: false,
    latestArrival: false,
  });
  const [sizes, setSizes] = useState<string[]>([]);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}`);
        const data = await res.json();
        if (data.success) {
          const product: Product = data.product;
          setForm({
            name: product.name,
            description: product.description,
            category: product.category,
            subCategory: product.subCategory,
            price: product.price.toString(),
            bestseller: product.bestseller,
            latestArrival: product.latestArrival,
          });
          setSizes(product.sizes || []);
          // Set previews from existing images
          const newPreviews = [null, null, null, null] as (string | null)[];
          product.images?.forEach((img, i) => {
            if (i < 4) newPreviews[i] = img;
          });
          setPreviews(newPreviews as (string | null)[]);
        } else {
          toast.error('Product not found');
          router.push('/admin/list');
        }
      } catch (err) {
        toast.error('Failed to load product');
        console.error(err);
        router.push('/admin/list');
      } finally {
        setLoadingProduct(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId, router]);

  const handleImg = (i: number, file: File | null) => {
    if (!file) return;
    const imgs = [...images];
    imgs[i] = file;
    setImages(imgs);
    const prev = [...previews];
    prev[i] = URL.createObjectURL(file);
    setPreviews(prev);
  };

  const removeImg = (i: number) => {
    const imgs = [...images];
    imgs[i] = null;
    setImages(imgs);
    const prev = [...previews];
    prev[i] = null;
    setPreviews(prev);
  };

  const toggleSize = (s: string) =>
    setSizes((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.price) {
      toast.error('Fill required fields');
      return;
    }
    const token = localStorage.getItem('adminToken');
    if (!token) {
      toast.error('Not authorized');
      return;
    }
    setLoading(true);

    let imageUrls: string[] = [...(previews.filter(Boolean) as string[])];

    // Upload new images if any
    const hasNewFiles = images.some(Boolean);
    if (hasNewFiles) {
      try {
        const fd = new FormData();
        images.forEach((img, i) => {
          if (img) fd.append(`image${i}`, img);
        });
        const r = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        const d = await r.json();
        if (d.success) {
          // Merge new uploads with existing images
          const newUrls = d.urls;
          imageUrls = [];
          images.forEach((img, i) => {
            if (img) {
              imageUrls[i] = newUrls.shift() || previews[i] || '';
            } else {
              imageUrls[i] = previews[i] || '';
            }
          });
          imageUrls = imageUrls.filter(Boolean) as string[];
        }
      } catch (err) {
        console.error(err);
      }
    }

    if (!imageUrls.length) {
      imageUrls = [
        `https://placehold.co/400x500/f3f4f6/6b7280?text=${encodeURIComponent(
          form.name.substring(0, 10)
        )}`,
      ];
    }

    try {
      const r = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          sizes,
          images: imageUrls,
        }),
      });
      const d = await r.json();
      if (d.success) {
        toast.success('Product updated!');
        router.push('/admin/list');
      } else {
        toast.error(d.message || 'Failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    }
    setLoading(false);
  };

  if (loadingProduct) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>
        Loading product...
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 680 }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 24 }}>
        Edit Product
      </h2>

      {/* Image upload */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 12 }}>
          Upload Images
        </label>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: 'relative', width: 96, height: 96 }}>
              <label
                style={{
                  width: 96,
                  height: 96,
                  border: '2px dashed #d1d5db',
                  borderRadius: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  background: '#f9fafb',
                }}
              >
                {previews[i] ? (
                  <img
                    src={previews[i]!}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      gap: 4,
                    }}
                  >
                    <span style={{ fontSize: 24, color: '#9ca3af' }}>☁️</span>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>Upload</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleImg(i, e.target.files?.[0] || null)}
                />
              </label>
              {previews[i] && (
                <button
                  type="button"
                  onClick={() => removeImg(i)}
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    width: 20,
                    height: 20,
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    fontSize: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
          Product Name *
        </label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Men Round Neck Cotton T-shirt"
          className="field"
          required
        />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
          Product Description *
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Write description here..."
          rows={4}
          className="field"
          style={{ resize: 'none', width: '100%' }}
          required
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
            Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="field"
            style={{ background: '#fff' }}
          >
            <option>Men</option>
            <option>Women</option>
            <option>Kids</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
            Sub Category
          </label>
          <select
            value={form.subCategory}
            onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
            className="field"
            style={{ background: '#fff' }}
          >
            <option>Topwear</option>
            <option>Bottomwear</option>
            <option>Winterwear</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
            Price ($) *
          </label>
          <input
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="25"
            min="1"
            className="field"
            required
          />
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 10 }}>
          Product Sizes
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggleSize(s)}
              style={{
                width: 48,
                height: 40,
                fontSize: 13,
                fontWeight: 500,
                border: '1px solid',
                cursor: 'pointer',
                transition: 'all .15s',
                borderColor: sizes.includes(s) ? '#111' : '#e5e7eb',
                background: sizes.includes(s) ? '#111' : '#f3f4f6',
                color: sizes.includes(s) ? '#fff' : '#374151',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, cursor: 'pointer', width: 'fit-content' }}>
        <input
          type="checkbox"
          checked={form.bestseller}
          onChange={(e) => setForm({ ...form, bestseller: e.target.checked })}
          style={{ accentColor: '#111', width: 16, height: 16 }}
        />
        <span style={{ fontSize: 13 }}>Add to Bestseller</span>
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, cursor: 'pointer', width: 'fit-content' }}>
        <input
          type="checkbox"
          checked={form.latestArrival}
          onChange={(e) => setForm({ ...form, latestArrival: e.target.checked })}
          style={{ accentColor: '#111', width: 16, height: 16 }}
        />
        <span style={{ fontSize: 13 }}>Add to Latest Arrival</span>
      </label>

      <div style={{ display: 'flex', gap: 12 }}>
        <button
          type="submit"
          disabled={loading}
          className="btn-black"
          style={{ padding: '12px 40px', fontSize: 12, letterSpacing: 2, opacity: loading ? 0.6 : 1, flex: 1 }}
        >
          {loading ? 'Updating...' : 'UPDATE PRODUCT'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/list')}
          style={{
            padding: '12px 40px',
            fontSize: 12,
            letterSpacing: 2,
            border: '1px solid #e5e7eb',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          CANCEL
        </button>
      </div>
    </form>
  );
}
