'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, User, ShoppingBag, Menu, X, LogOut, Package, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const refreshCart = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '{}');
      let n = 0;
      Object.values(cart).forEach((s: unknown) => Object.values(s as Record<string,number>).forEach(q => n += q));
      setCartCount(n);
    } catch { setCartCount(0); }
  };

  useEffect(() => {
    try { const u = localStorage.getItem('user'); if (u) setUser(JSON.parse(u)); } catch {}
    refreshCart();
    window.addEventListener('cartUpdated', refreshCart);
    return () => window.removeEventListener('cartUpdated', refreshCart);
  }, [pathname]);

  useEffect(() => {
    const fn = (e: MouseEvent) => { if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const logout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    localStorage.removeItem('token'); localStorage.removeItem('user');
    setUser(null); setDropOpen(false);
    toast.success('Logged out'); router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQ.trim()) { router.push(`/collection?search=${encodeURIComponent(searchQ)}`); setSearchOpen(false); setSearchQ(''); }
  };

  const nav = [{ href: '/', label: 'HOME' }, { href: '/collection', label: 'COLLECTION' }, { href: '/about', label: 'ABOUT' }, { href: '/contact', label: 'CONTACT' }];

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: '#fff', borderBottom: '1px solid #f3f4f6' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

        {/* Logo */}
        <Link href="/" style={{ fontWeight: 700, fontSize: 22, letterSpacing: '-0.5px', color: '#111', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
          AHMAD-DEV<span style={{ color: '#ec4899', fontSize: 28, lineHeight: 1 }}>.</span>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }} className="hidden-mobile">
          {nav.map(l => (
            <Link key={l.href} href={l.href} style={{
              fontSize: 13, fontWeight: 500, letterSpacing: 2, color: pathname === l.href ? '#111' : '#6b7280',
              textDecoration: 'none', paddingBottom: 4,
              borderBottom: pathname === l.href ? '2px solid #111' : '2px solid transparent',
              transition: 'all .2s'
            }}>{l.label}</Link>
          ))}
          <Link href="/admin" style={{ fontSize: 13, border: '1px solid #d1d5db', padding: '6px 16px', borderRadius: 999, color: '#374151', textDecoration: 'none', fontWeight: 500 }}>
            Admin Panel
          </Link>
        </div>

        {/* Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setSearchOpen(!searchOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4b5563', display: 'flex' }}>
            <Search size={20} />
          </button>

          {user ? (
            <div style={{ position: 'relative' }} ref={dropRef}>
              <button onClick={() => setDropOpen(!dropOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 28, height: 28, background: '#1f2937', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>{user.name.charAt(0).toUpperCase()}</span>
                </div>
                <ChevronDown size={14} style={{ color: '#6b7280', transform: dropOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
              </button>
              {dropOpen && (
                <div style={{ position: 'absolute', right: 0, top: 44, width: 200, background: '#fff', border: '1px solid #f3f4f6', borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', zIndex: 100, overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6' }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#111', marginBottom: 2 }}>{user.name}</p>
                    <p style={{ fontSize: 12, color: '#9ca3af' }}>{user.email}</p>
                  </div>
                  {[{ href: '/profile', icon: User, label: 'Profile' }, { href: '/orders', icon: Package, label: 'My Orders' }].map(item => (
                    <Link key={item.href} href={item.href} onClick={() => setDropOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: '#374151', textDecoration: 'none' }}
                      onMouseOver={e => (e.currentTarget.style.background = '#f9fafb')}
                      onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
                      <item.icon size={14} />{item.label}
                    </Link>
                  ))}
                  <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: 14, color: '#ef4444', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', width: '100%', cursor: 'pointer' }}>
                    <LogOut size={14} />Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" style={{ color: '#4b5563', display: 'flex' }}><User size={20} /></Link>
          )}

          <Link href="/cart" style={{ color: '#4b5563', display: 'flex', position: 'relative' }}>
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: -6, right: -6, background: '#111', color: '#fff', fontSize: 10, borderRadius: '50%', width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#374151', display: 'none' }} className="show-mobile">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div style={{ borderTop: '1px solid #f3f4f6', padding: '12px 24px', background: '#fff' }}>
          <form onSubmit={handleSearch} style={{ maxWidth: 600, margin: '0 auto', display: 'flex', gap: 8 }}>
            <input autoFocus value={searchQ} onChange={e => setSearchQ(e.target.value)}
              placeholder="Search products..." className="field" style={{ flex: 1 }} />
            <button type="submit" className="btn-black" style={{ padding: '10px 24px', fontSize: 12 }}>SEARCH</button>
            <button type="button" onClick={() => setSearchOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}><X size={18} /></button>
          </form>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ borderTop: '1px solid #f3f4f6', background: '#fff', padding: '16px 24px' }}>
          {nav.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
              style={{ display: 'block', padding: '12px 0', borderBottom: '1px solid #f9fafb', fontSize: 13, fontWeight: 500, letterSpacing: 2, color: pathname === l.href ? '#111' : '#6b7280', textDecoration: 'none' }}>
              {l.label}
            </Link>
          ))}
          <Link href="/admin" onClick={() => setMenuOpen(false)}
            style={{ display: 'block', marginTop: 12, textAlign: 'center', border: '1px solid #d1d5db', padding: '8px', borderRadius: 999, fontSize: 13, color: '#374151', textDecoration: 'none' }}>
            Admin Panel
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) { .hidden-mobile { display: none !important; } .show-mobile { display: flex !important; } }
        @media (min-width: 769px) { .show-mobile { display: none !important; } }
      `}</style>
    </nav>
  );
}
