'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import toast from 'react-hot-toast';

interface Item { productId:string; name:string; price:number; image:string; size:string; quantity:number; }

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [method, setMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', street:'', city:'', state:'', zipcode:'', country:'', phone:'' });
  const fee = 10;

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '{}');
    const prods = JSON.parse(localStorage.getItem('cartProducts') || '{}');
    const r: Item[] = [];
    for (const pid in cart) for (const sz in cart[pid]) {
      const p = prods[pid];
      if (p) r.push({ productId:pid, name:p.name, price:p.price, image:p.images?.[0]||'', size:sz, quantity:cart[pid][sz] });
    }
    setItems(r);
    try { const u = JSON.parse(localStorage.getItem('user')||'null'); if(u?.email) setForm(f=>({...f,email:u.email})); } catch{}
  }, []);

  const subtotal = items.reduce((s,i) => s+i.price*i.quantity, 0);
  const total = subtotal + (items.length ? fee : 0);

  const place = async () => {
    if (!form.firstName||!form.email||!form.street||!form.city||!form.phone) { toast.error('Please fill required fields'); return; }
    const token = localStorage.getItem('token');
    if (!token) { toast.error('Please login first'); router.push('/login'); return; }
    setLoading(true);
    try {
      const r = await fetch('/api/orders', {
        method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
        body:JSON.stringify({ items, amount:total, address:form, paymentMethod:method }),
      });
      const d = await r.json();
      if (d.success) {
        localStorage.removeItem('cart'); localStorage.removeItem('cartProducts');
        window.dispatchEvent(new Event('cartUpdated'));
        toast.success('Order placed! 🎉'); router.push('/orders');
      } else toast.error(d.message||'Order failed');
    } catch { toast.error('Something went wrong'); }
    setLoading(false);
  };

  const f = (k: keyof typeof form, ph: string, type='text') => (
    <input type={type} placeholder={ph} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className="field" />
  );

  return (
    <>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 24px', minHeight:'70vh' }}>
        {items.length === 0 ? (
          <div style={{ textAlign:'center', padding:80 }}>
            <p style={{ color:'#9ca3af', marginBottom:24 }}>Your cart is empty.</p>
            <button onClick={()=>router.push('/collection')} className="btn-black">SHOP NOW</button>
          </div>
        ) : (
          <div style={{ display:'flex', flexWrap:'wrap', gap:48, alignItems:'flex-start' }}>
            {/* Delivery form */}
            <div style={{ flex:'1 1 350px' }}>
              <div className="section-title" style={{ marginBottom:28 }}>
                <span style={{ fontWeight:400, color:'#9ca3af' }}>DELIVERY</span><span>INFORMATION</span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  {f('firstName','First name *')} {f('lastName','Last name')}
                </div>
                {f('email','Email address *','email')}
                {f('street','Street *')}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  {f('city','City *')} {f('state','State')}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  {f('zipcode','Zip code')} {f('country','Country')}
                </div>
                {f('phone','Phone *','tel')}
              </div>
            </div>

            {/* Summary */}
            <div style={{ width:340, flexShrink:0 }}>
              <div className="section-title" style={{ marginBottom:20 }}>
                <span style={{ fontWeight:400, color:'#9ca3af' }}>CART</span><span>TOTALS</span>
              </div>
              <div style={{ border:'1px solid #f3f4f6', padding:20, marginBottom:20, fontSize:14 }}>
                {items.map(i => (
                  <div key={`${i.productId}-${i.size}`} style={{ display:'flex', justifyContent:'space-between', marginBottom:8, color:'#6b7280' }}>
                    <span>{i.name} ×{i.quantity} ({i.size})</span>
                    <span>${i.price*i.quantity}</span>
                  </div>
                ))}
                <div style={{ borderTop:'1px solid #f3f4f6', paddingTop:12, marginTop:8 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, color:'#6b7280' }}>
                    <span>Subtotal</span><span>${subtotal}</span>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, color:'#6b7280' }}>
                    <span>Shipping</span><span>${fee}</span>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:15, borderTop:'1px solid #f3f4f6', paddingTop:10 }}>
                    <span>Total</span><span>${total}</span>
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize:11, fontWeight:700, letterSpacing:2, textTransform:'uppercase', marginBottom:12 }}>Payment Method</h3>
              {[['COD','Cash on Delivery'],['Stripe','Credit / Debit Card']].map(([val,label]) => (
                <button key={val} onClick={()=>setMethod(val)}
                  style={{ width:'100%', display:'flex', alignItems:'center', gap:12, padding:12, border:`1px solid ${method===val?'#111':'#e5e7eb'}`, background:method===val?'#f9fafb':'#fff', marginBottom:8, cursor:'pointer', textAlign:'left' }}>
                  <div style={{ width:16, height:16, borderRadius:'50%', border:`2px solid ${method===val?'#111':'#9ca3af'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    {method===val && <div style={{ width:8, height:8, background:'#111', borderRadius:'50%' }} />}
                  </div>
                  <span style={{ fontSize:14, fontWeight:500 }}>{label}</span>
                </button>
              ))}

              <button onClick={place} disabled={loading} className="btn-black"
                style={{ width:'100%', padding:14, fontSize:11, letterSpacing:2, marginTop:12, opacity:loading?0.6:1 }}>
                {loading ? 'PLACING ORDER...' : `PLACE ORDER — $${total}`}
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
