'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import toast from 'react-hot-toast';

interface Item { productId:string; name:string; price:number; image:string; size:string; quantity:number; }

export default function CartPage() {
  const [items, setItems] = useState<Item[]>([]);
  const router = useRouter();
  const fee = 10;

  const load = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '{}');
    const prods = JSON.parse(localStorage.getItem('cartProducts') || '{}');
    const r: Item[] = [];
    for (const pid in cart) for (const sz in cart[pid]) {
      const p = prods[pid];
      if (p) r.push({ productId:pid, name:p.name, price:p.price, image:p.images?.[0]||'', size:sz, quantity:cart[pid][sz] });
    }
    setItems(r);
  };

  useEffect(() => { load(); }, []);

  const updateQty = (pid:string, sz:string, qty:number) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '{}');
    if (qty <= 0) { delete cart[pid][sz]; if (!Object.keys(cart[pid]).length) delete cart[pid]; }
    else cart[pid][sz] = qty;
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    load();
  };

  const subtotal = items.reduce((s,i) => s + i.price*i.quantity, 0);
  const total = subtotal + (items.length ? fee : 0);

  return (
    <>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 24px', minHeight:'60vh' }}>
        <div className="section-title" style={{ marginBottom:40 }}>
          <span style={{ fontWeight:400, color:'#9ca3af' }}>YOUR</span><span>CART</span>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0' }}>
            <p style={{ color:'#9ca3af', marginBottom:24, fontSize:16 }}>Your cart is empty.</p>
            <button onClick={()=>router.push('/collection')} className="btn-black">SHOP NOW</button>
          </div>
        ) : (
          <div style={{ display:'flex', flexWrap:'wrap', gap:48, alignItems:'flex-start' }}>
            <div style={{ flex:'1 1 400px' }}>
              {items.map(item => (
                <div key={`${item.productId}-${item.size}`} style={{ display:'flex', gap:16, paddingBottom:20, marginBottom:20, borderBottom:'1px solid #f3f4f6' }}>
                  <img src={item.image || 'https://placehold.co/100x120/f3f4f6/9ca3af?text=Item'} alt={item.name}
                    style={{ width:88, height:104, objectFit:'cover', background:'#f9fafb', flexShrink:0 }} />
                  <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
                    <div>
                      <p style={{ fontSize:14, fontWeight:500, marginBottom:4 }}>{item.name}</p>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        <span style={{ fontSize:14, color:'#374151' }}>${item.price}</span>
                        <span style={{ fontSize:12, border:'1px solid #d1d5db', padding:'1px 8px', color:'#6b7280' }}>{item.size}</span>
                      </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div style={{ display:'flex', alignItems:'center', border:'1px solid #e5e7eb' }}>
                        <button onClick={()=>updateQty(item.productId,item.size,item.quantity-1)}
                          style={{ width:32, height:32, background:'none', border:'none', cursor:'pointer', fontSize:18, fontWeight:300 }}>−</button>
                        <span style={{ width:36, textAlign:'center', fontSize:14 }}>{item.quantity}</span>
                        <button onClick={()=>updateQty(item.productId,item.size,item.quantity+1)}
                          style={{ width:32, height:32, background:'none', border:'none', cursor:'pointer', fontSize:18, fontWeight:300 }}>+</button>
                      </div>
                      <button onClick={()=>{ updateQty(item.productId,item.size,0); toast.success('Removed'); }}
                        style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, color:'#9ca3af' }}>✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ width:300, flexShrink:0 }}>
              <div style={{ border:'1px solid #f3f4f6', padding:24 }}>
                <h3 style={{ fontSize:12, fontWeight:700, letterSpacing:2, textTransform:'uppercase', marginBottom:20 }}>Cart Totals</h3>
                <div style={{ fontSize:14, marginBottom:20 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, color:'#6b7280' }}>
                    <span>Subtotal</span><span>${subtotal}</span>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, color:'#6b7280' }}>
                    <span>Shipping Fee</span><span>${fee}</span>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:15, borderTop:'1px solid #f3f4f6', paddingTop:10 }}>
                    <span>Total</span><span>${total}</span>
                  </div>
                </div>
                <button onClick={()=>router.push('/checkout')} className="btn-black" style={{ width:'100%', padding:14, fontSize:11, letterSpacing:2 }}>
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
