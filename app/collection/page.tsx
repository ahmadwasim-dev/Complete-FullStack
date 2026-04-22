'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

interface Product { _id: string; name: string; price: number; images: string[]; category: string; subCategory: string; latestArrival?: boolean; }

const DEMO: Product[] = [
  { _id:'p1', name:'Men Tapered Fit Flat-Front Trousers', price:63, images:['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop&crop=top'], category:'Men', subCategory:'Bottomwear' },
  { _id:'p2', name:'Men Round Neck Pure Cotton T-shirt', price:80, images:['https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=500&fit=crop&crop=top'], category:'Men', subCategory:'Topwear' },
  { _id:'p3', name:'Boy Round Neck Pure Cotton T-shirt', price:60, images:['https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=400&h=500&fit=crop&crop=top'], category:'Kids', subCategory:'Topwear' },
  { _id:'p4', name:'Women Round Neck Cotton Top', price:42, images:['https://images.unsplash.com/photo-1551163943-3f7fb896c3a4?w=400&h=500&fit=crop&crop=top'], category:'Women', subCategory:'Topwear' },
  { _id:'p5', name:'Kid Tapered Slim Fit Trouser', price:56, images:['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&h=500&fit=crop&crop=top'], category:'Kids', subCategory:'Bottomwear' },
  { _id:'p6', name:'Women Zip-Front Relaxed Fit Jacket', price:78, images:['https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=400&h=500&fit=crop&crop=top'], category:'Women', subCategory:'Winterwear' },
  { _id:'p7', name:'Men Slim Fit Relaxed Denim Jacket', price:72, images:['https://images.unsplash.com/photo-1544441893-675973e31985?w=400&h=500&fit=crop&crop=top'], category:'Men', subCategory:'Winterwear' },
  { _id:'p8', name:'Women Round Neck Cotton Top', price:38, images:['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=500&fit=crop&crop=top'], category:'Women', subCategory:'Topwear' },
  { _id:'p9', name:'Kid Tapered Slim Fit Trouser', price:40, images:['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&h=500&fit=crop&crop=top'], category:'Kids', subCategory:'Bottomwear' },
  { _id:'p10', name:'Women Zip-Front Relaxed Fit Jacket', price:82, images:['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=500&fit=crop&crop=top'], category:'Women', subCategory:'Winterwear' },
  { _id:'p11', name:'Men Slim Fit Relaxed Denim Jacket', price:86, images:['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop&crop=top'], category:'Men', subCategory:'Winterwear' },
  { _id:'p12', name:'Women Zip-Front Relaxed Fit Jacket', price:68, images:['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=500&fit=crop&crop=top'], category:'Women', subCategory:'Winterwear' },
];

function CollectionContent() {
  const sp = useSearchParams();
  const [all, setAll] = useState<Product[]>(DEMO);
  const [filtered, setFiltered] = useState<Product[]>(DEMO);
  const [cats, setCats] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [sort, setSort] = useState('relevant');

  useEffect(() => {
    const search = sp.get('search') || '';
    fetch(`/api/products${search ? `?search=${search}` : ''}`).then(r => r.json())
      .then(d => { if (d.success && d.products?.length) { setAll(d.products); setFiltered(d.products); } })
      .catch(() => {});
  }, [sp]);

  useEffect(() => {
    let r = [...all];
    if (cats.length) r = r.filter(p => cats.includes(p.category));
    if (types.length) r = r.filter(p => types.includes(p.subCategory));
    if (sort === 'low') r.sort((a,b) => a.price - b.price);
    else if (sort === 'high') r.sort((a,b) => b.price - a.price);
    setFiltered(r);
  }, [cats, types, sort, all]);

  const toggle = (arr: string[], set: (v:string[])=>void, val: string) =>
    set(arr.includes(val) ? arr.filter(x=>x!==val) : [...arr, val]);

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px', display: 'flex', gap: 40, alignItems: 'flex-start' }}>
        {/* Filters sidebar */}
        <aside style={{ width: 200, flexShrink: 0 }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20 }}>Filters</h2>
          <div style={{ border: '1px solid #e5e7eb', borderRadius: 4, padding: 16, marginBottom: 12 }}>
            <h3 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12, color: '#374151' }}>Categories</h3>
            {['Men','Women','Kids'].map(c => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#6b7280', marginBottom: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(cats,setCats,c)} style={{ accentColor: '#1f2937' }} />{c}
              </label>
            ))}
          </div>
          <div style={{ border: '1px solid #e5e7eb', borderRadius: 4, padding: 16 }}>
            <h3 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12, color: '#374151' }}>Type</h3>
            {['Topwear','Bottomwear','Winterwear'].map(t => (
              <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#6b7280', marginBottom: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={types.includes(t)} onChange={() => toggle(types,setTypes,t)} style={{ accentColor: '#1f2937' }} />{t}
              </label>
            ))}
          </div>
        </aside>

        {/* Products */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              <span style={{ fontWeight: 400, color: '#9ca3af' }}>ALL</span><span>COLLECTIONS</span>
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)}
              style={{ border: '1px solid #e5e7eb', padding: '8px 12px', fontSize: 13, outline: 'none', background: '#fff', cursor: 'pointer' }}>
              <option value="relevant">Sort by: Relevant</option>
              <option value="low">Sort by: Low to High</option>
              <option value="high">Sort by: High to Low</option>
            </select>
          </div>
          {filtered.length === 0
            ? <p style={{ color: '#9ca3af', textAlign: 'center', padding: 80 }}>No products found.</p>
            : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 24 }}>
                {filtered.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
          }
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function CollectionPage() {
  return <Suspense fallback={<div style={{ padding: 80, textAlign: 'center', color: '#9ca3af' }}>Loading...</div>}><CollectionContent /></Suspense>;
}
