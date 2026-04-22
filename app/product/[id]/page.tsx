'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TrustBadges from '@/components/TrustBadges';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  subCategory: string;
  sizes: string[];
  bestseller: boolean;
}

export default function ProductPage() {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${productId}`);
        const data = await res.json();
        if (data.success) {
          setProduct(data.product);
          if (data.product.sizes?.length > 0) {
            setSelectedSize(data.product.sizes[0]);
          }
        } else {
          toast.error('Product not found');
        }
      } catch (err) {
        toast.error('Failed to load product');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const getImageSrc = (images: string[], name: string): string => {
    if (!images || images.length === 0) {
      return `https://placehold.co/500x600/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
    }
    const img = images[0];
    if (!img || img === 'undefined' || img === 'null' || img === '') {
      return `https://placehold.co/500x600/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
    }
    if (img.startsWith('/uploads/')) return img;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    if (img.startsWith('data:image')) return img;
    return `https://placehold.co/500x600/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      toast.error('Please select a size');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to add to cart');
      return;
    }

    setAdding(true);
    try {
      // Get current cart
      const getRes = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const getData = await getRes.json();
      if (!getData.success) {
        toast.error('Failed to load cart');
        setAdding(false);
        return;
      }

      const cartData = getData.cartData || {};
      if (!cartData[productId]) {
        cartData[productId] = {};
      }
      cartData[productId][selectedSize] = (cartData[productId][selectedSize] || 0) + quantity;

      // Update cart
      const updateRes = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ cartData }),
      });
      const updateData = await updateRes.json();
      if (updateData.success) {
        toast.success('Added to cart');
        setQuantity(1);
      } else {
        toast.error('Failed to add to cart');
      }
    } catch (err) {
      toast.error('Something went wrong');
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
          Loading product...
        </div>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
          <p style={{ color: '#9ca3af', fontSize: 16 }}>Product not found</p>
          <Link href="/collection" style={{ color: '#111', textDecoration: 'underline', fontWeight: 600 }}>
            Back to collection
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const allImages = product.images && product.images.length > 0 ? product.images : [getImageSrc([], product.name)];

  return (
    <>
      <Navbar />
      <main style={{ padding: '24px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 60 }}>
          {/* Image Section */}
          <div>
            <div style={{ background: '#f9fafb', aspectRatio: '3/4', marginBottom: 16, overflow: 'hidden', borderRadius: 4 }}>
              <img
                src={allImages[imageIndex]}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = getImageSrc([], product.name);
                }}
              />
            </div>
            {allImages.length > 1 && (
              <div style={{ display: 'flex', gap: 12 }}>
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImageIndex(i)}
                    style={{
                      width: 70,
                      height: 70,
                      border: imageIndex === i ? '2px solid #111' : '1px solid #e5e7eb',
                      background: '#f9fafb',
                      cursor: 'pointer',
                      borderRadius: 4,
                      overflow: 'hidden',
                      padding: 2,
                    }}
                  >
                    <img src={img} alt={`Thumbnail ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div>
            <div style={{ marginBottom: 24 }}>
              <p style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>
                {product.category} • {product.subCategory}
              </p>
              <h1 style={{ fontSize: 32, fontWeight: 400, fontFamily: '"Playfair Display", serif', marginBottom: 12 }}>
                {product.name}
              </h1>
              <p style={{ fontSize: 18, fontWeight: 600 }}>${product.price}</p>
            </div>

            <p style={{ color: '#6b7280', lineHeight: 1.6, marginBottom: 24, fontSize: 14 }}>
              {product.description}
            </p>

            {/* Sizes */}
            {product.sizes && product.sizes.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Select Size</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      style={{
                        width: 48,
                        height: 40,
                        fontSize: 13,
                        fontWeight: 500,
                        border: '1px solid',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        borderColor: selectedSize === size ? '#111' : '#e5e7eb',
                        background: selectedSize === size ? '#111' : '#f3f4f6',
                        color: selectedSize === size ? '#fff' : '#374151',
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Quantity</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 'fit-content' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{
                    width: 40,
                    height: 40,
                    border: '1px solid #e5e7eb',
                    background: '#f3f4f6',
                    cursor: 'pointer',
                    fontSize: 16,
                  }}
                >
                  −
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{
                    width: 50,
                    height: 40,
                    textAlign: 'center',
                    border: '1px solid #e5e7eb',
                    fontSize: 14,
                  }}
                  min="1"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  style={{
                    width: 40,
                    height: 40,
                    border: '1px solid #e5e7eb',
                    background: '#f3f4f6',
                    cursor: 'pointer',
                    fontSize: 16,
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={adding}
              style={{
                width: '100%',
                padding: '12px 0',
                background: '#111',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: 'uppercase',
                opacity: adding ? 0.6 : 1,
                marginBottom: 16,
              }}
            >
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>

            <div style={{ padding: 16, background: '#f9fafb', borderRadius: 4, fontSize: 13, color: '#6b7280', lineHeight: 1.6 }}>
              <p style={{ marginBottom: 8, fontWeight: 600, color: '#111' }}>✓ Free Returns</p>
              <p style={{ marginBottom: 8 }}>Free returns within 7 days of delivery</p>
              <p style={{ marginBottom: 8, fontWeight: 600, color: '#111' }}>✓ Free Delivery</p>
              <p>Free delivery on orders over $50</p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section style={{ paddingTop: 40, borderTop: '1px solid #e5e7eb' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <p style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>
              Related
            </p>
            <h2 style={{ fontSize: 28, fontFamily: '"Playfair Display", serif', fontWeight: 400 }}>Similar Items</h2>
          </div>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
            More products in {product.category} • {product.subCategory}
          </p>
        </section>
      </main>
      <TrustBadges />
      <Footer />
    </>
  );
}