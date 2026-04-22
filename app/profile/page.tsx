'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Package, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) { router.push('/login'); return; }
    setUser(JSON.parse(u));
  }, [router]);

  const logout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    router.push('/');
  };

  if (!user) return null;

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 min-h-[60vh]">
        <div className="section-title mb-10">
          <span style={{ fontWeight: 300, color: '#9ca3af' }}>MY</span>
          <span>PROFILE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left card */}
          <div className="bg-gray-50 border border-gray-100 rounded p-6 text-center">
            <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <h2 className="font-semibold text-gray-900 mb-1">{user.name}</h2>
            <p className="text-sm text-gray-500 mb-6 break-all">{user.email}</p>

            <div className="space-y-2">
              <button
                onClick={() => router.push('/orders')}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-gray-200 text-sm text-gray-700 hover:bg-white transition-colors rounded"
              >
                <Package size={14} /> My Orders
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-red-100 text-sm text-red-500 hover:bg-red-50 transition-colors rounded"
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </div>

          {/* Right details */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
              Account Details
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[
                { label: 'Full Name', value: user.name },
                { label: 'Email Address', value: user.email },
                { label: 'Account Status', value: 'Active' },
                { label: 'Member Since', value: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) },
              ].map(item => (
                <div key={item.label} className="bg-gray-50 border border-gray-100 rounded p-4">
                  <p className="text-xs text-gray-400 mb-1 uppercase tracking-wide">{item.label}</p>
                  <p className="text-sm font-medium text-gray-800 break-all">{item.value}</p>
                </div>
              ))}
            </div>
            <button onClick={() => router.push('/orders')} className="btn-black">
              VIEW MY ORDERS
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
