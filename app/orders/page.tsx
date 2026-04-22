'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface Order { _id:string; items:{name:string;quantity:number;size:string;price:number}[]; amount:number; status:string; date:string; paymentMethod:string; }

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    fetch('/api/orders', { headers:{ Authorization:`Bearer ${token}` } }).then(r=>r.json()).then(d=>{ if(d.success) setOrders(d.orders); });
  }, [router]);

  return (
    <>
      <Navbar />
      <div style={{ maxWidth:900, margin:'0 auto', padding:'40px 24px', minHeight:'60vh' }}>
        <div className="section-title" style={{ marginBottom:32 }}>
          <span style={{ fontWeight:400, color:'#9ca3af' }}>MY</span><span>ORDERS</span>
        </div>
        {orders.length === 0 ? (
          <div style={{ textAlign:'center', padding:80 }}>
            <p style={{ color:'#9ca3af', marginBottom:24 }}>No orders yet.</p>
            <button onClick={()=>router.push('/collection')} className="btn-black">SHOP NOW</button>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {orders.map(order => (
              <div key={order._id} style={{ border:'1px solid #f3f4f6', padding:20, display:'flex', flexWrap:'wrap', gap:16, alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
                  <div style={{ width:48, height:48, background:'#f3f4f6', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, flexShrink:0 }}>📦</div>
                  <div>
                    {order.items.map((item,i) => (
                      <p key={i} style={{ fontSize:14, fontWeight:500, color:'#111' }}>{item.name} ×{item.quantity} ({item.size})</p>
                    ))}
                    <p style={{ fontSize:12, color:'#9ca3af', marginTop:4 }}>{new Date(order.date).toLocaleDateString()} · {order.paymentMethod}</p>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:24 }}>
                  <p style={{ fontWeight:700, fontSize:15 }}>${order.amount}</p>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background: order.status==='Delivered'?'#22c55e':'#fbbf24' }} />
                    <span style={{ fontSize:13, color:'#374151' }}>{order.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
