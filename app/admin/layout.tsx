'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLogin = pathname === '/admin';
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (isLogin) { setOk(true); return; }
    const t = localStorage.getItem('adminToken');
    if (!t) router.replace('/admin'); else setOk(true);
  }, [isLogin, router]);

  const logout = () => { localStorage.removeItem('adminToken'); localStorage.removeItem('token'); router.push('/admin'); };

  if (!ok) return null;

  return (
    <div style={{ minHeight:'100vh', background:'#f9fafb' }}>
      <header style={{ background:'#fff', borderBottom:'1px solid #e5e7eb', padding:'0 24px', height:56, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:40 }}>
        <div>
          <div style={{ fontWeight:700, fontSize:18, letterSpacing:-0.5, display:'flex', alignItems:'center' }}>
            AHMAD-DEV<span style={{ color:'#ec4899', fontSize:22 }}>.</span>
          </div>
          {!isLogin && <div style={{ fontSize:10, letterSpacing:3, textTransform:'uppercase', color:'#ec4899', fontWeight:600, marginTop:-2 }}>Admin Panel</div>}
        </div>
        {!isLogin && (
          <button onClick={logout} style={{ background:'#374151', color:'#fff', border:'none', padding:'7px 20px', borderRadius:999, fontSize:13, cursor:'pointer', fontWeight:500 }}>
            Logout
          </button>
        )}
      </header>

      {isLogin ? <>{children}</> : (
        <div style={{ display:'flex' }}>
          <aside style={{ width:208, minHeight:'calc(100vh - 56px)', background:'#fff', borderRight:'1px solid #e5e7eb', padding:16, flexShrink:0 }}>
            {[{ href:'/admin/add', label:'Add Items', icon:'➕' }, { href:'/admin/list', label:'List Items', icon:'☑️' }, { href:'/admin/orders', label:'Orders', icon:'📦' }].map(item => (
              <Link key={item.href} href={item.href}
                className={`admin-link ${pathname===item.href?'active':''}`}>
                <span style={{ fontSize:16 }}>{item.icon}</span>{item.label}
              </Link>
            ))}
          </aside>
          <main style={{ flex:1, padding:32 }}>{children}</main>
        </div>
      )}
    </div>
  );
}
