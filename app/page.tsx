'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import TrustBadges from '@/components/TrustBadges';

interface Product { _id: string; name: string; price: number; images: string[]; category: string; bestseller: boolean; latestArrival?: boolean; }

const DEMO: Product[] = [
  { _id:'p1', name:'Men Tapered Fit Flat-Front Trousers', price:63, images:['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop&crop=top'], category:'Men', bestseller:false },
  { _id:'p2', name:'Men Round Neck Pure Cotton T-shirt', price:80, images:['https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=500&fit=crop&crop=top'], category:'Men', bestseller:false },
  { _id:'p3', name:'Boy Round Neck Pure Cotton T-shirt', price:60, images:['https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400&h=500&fit=crop&crop=top'], category:'Kids', bestseller:false },
  { _id:'p4', name:'Women Round Neck Cotton Top', price:42, images:['https://images.unsplash.com/photo-1551163943-3f7fb896c3a4?w=400&h=500&fit=crop&crop=top'], category:'Women', bestseller:false },
  { _id:'p5', name:'Kid Tapered Slim Fit Trouser', price:56, images:['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&h=500&fit=crop&crop=top'], category:'Kids', bestseller:false },
  { _id:'p6', name:'Women Zip-Front Relaxed Fit Jacket', price:78, images:['https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=400&h=500&fit=crop&crop=top'], category:'Women', bestseller:true },
  { _id:'p7', name:'Men Slim Fit Relaxed Denim Jacket', price:72, images:['https://images.unsplash.com/photo-1544441893-675973e31985?w=400&h=500&fit=crop&crop=top'], category:'Men', bestseller:true },
  { _id:'p8', name:'Men Slim Fit Relaxed Denim Jacket', price:86, images:['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop&crop=top'], category:'Men', bestseller:true },
  { _id:'p9', name:'Women Zip-Front Relaxed Fit Jacket', price:68, images:['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=500&fit=crop&crop=top'], category:'Women', bestseller:true },
  { _id:'p10', name:'Men Slim Fit Relaxed Denim Jacket', price:84, images:['https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=400&h=500&fit=crop&crop=top'], category:'Men', bestseller:true },
];

export default function HomePage() {
  const [latest, setLatest] = useState<Product[]>(DEMO);
  const [best, setBest] = useState<Product[]>(DEMO.filter(p => p.bestseller));

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(d => {
      if (d.success && d.products?.length) {
        const allProducts: Product[] = d.products;
        // Filter products marked as Latest Arrival, fallback to first 10 if none are marked
        const latestProducts = allProducts.filter((p: Product) => p.latestArrival);
        setLatest(latestProducts.length > 0 ? latestProducts.slice(0, 10) : allProducts.slice(0, 10));
        setBest(allProducts.filter((p: Product) => p.bestseller).slice(0, 5));
      }
    }).catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <div style={{ margin: '8px 16px', border: '1px solid #f3f4f6', overflow: 'hidden' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: 420 }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 64px', background: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 32, height: 1, background: '#374151' }} />
                <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: '#6b7280' }}>Our Bestsellers</span>
              </div>
              <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: 52, fontWeight: 400, color: '#111', lineHeight: 1.15, marginBottom: 24 }}>
                Latest Arrivals
              </h1>
              <Link href="/collection" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}
                onMouseOver={e => { const line = e.currentTarget.querySelector('.hero-line') as HTMLElement; if (line) line.style.width = '64px'; }}
                onMouseOut={e => { const line = e.currentTarget.querySelector('.hero-line') as HTMLElement; if (line) line.style.width = '40px'; }}>
                <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#111' }}>Shop Now</span>
                <div className="hero-line" style={{ width: 40, height: 1, background: '#111', transition: 'width .3s' }} />
              </Link>
            </div>
            <div style={{ flex: '1 1 300px', background: '#fce7f3', minHeight: 300, overflow: 'hidden' }}>
              <img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=600&fit=crop&crop=top"
                alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', minHeight: 300 }} />
            </div>
          </div>
        </div>

        {/* Latest Collections */}
        <section style={{ padding: '60px 24px', maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div className="section-title" style={{ justifyContent: 'center' }}>
              <span style={{ fontWeight: 400, color: '#9ca3af' }}>LATEST</span>
              <span>COLLECTIONS</span>
            </div>
          </div>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 14, marginBottom: 40 }}>
            Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 24 }}>
            {latest.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>

        {/* Best Sellers */}
        <section style={{ padding: '0 24px 60px', maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <div className="section-title" style={{ justifyContent: 'center' }}>
              <span style={{ fontWeight: 400, color: '#9ca3af' }}>BEST</span>
              <span>SELLERS</span>
            </div>
          </div>
          <p style={{ textAlign: 'center', color: '#9ca3af', fontSize: 14, marginBottom: 40 }}>
            Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 24 }}>
            {best.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>

        <TrustBadges />
      </main>
      <Footer />
    </>
  );
}
