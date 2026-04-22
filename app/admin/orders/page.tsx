'use client';
import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import toast from 'react-hot-toast';

interface OrderItem {
  name: string;
  quantity: number;
  size: string;
}

interface OrderAddress {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  country: string;
  phone: string;
}

interface Order {
  _id: string;
  items: OrderItem[];
  address: OrderAddress;
  amount: number;
  paymentMethod: string;
  payment: boolean;
  status: string;
  date: string;
}

const STATUS_OPTIONS = [
  'Order Placed',
  'Packing',
  'Shipped',
  'Out for delivery',
  'Delivered',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.success) setOrders(data.orders);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    const token = localStorage.getItem('adminToken');
    try {
      const res = await fetch('/api/orders', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
        toast.success('Status updated');
      }
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400 text-sm">Loading orders...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-sm font-bold text-gray-700 mb-6 uppercase tracking-wide">
        Order Page
      </h2>

      {orders.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded">
          <p className="text-gray-400 text-sm">No orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div
              key={order._id}
              className="bg-white border border-gray-200 rounded p-5 grid grid-cols-1 md:grid-cols-[48px_1fr_180px_80px_180px] gap-5 items-start"
            >
              {/* Icon */}
              <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center shrink-0">
                <Package size={20} className="text-gray-400" />
              </div>

              {/* Items + Address */}
              <div>
                <div className="mb-2">
                  {order.items.map((item, i) => (
                    <p key={i} className="text-sm font-medium text-gray-800">
                      {item.name} x {item.quantity}
                      <span className="text-gray-400 font-normal"> {item.size}</span>
                    </p>
                  ))}
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {order.address?.firstName} {order.address?.lastName}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {order.address?.street}, {order.address?.city}
                  {order.address?.state ? `, ${order.address.state}` : ''}
                </p>
                <p className="text-xs text-gray-500">{order.address?.country}</p>
                <p className="text-xs text-gray-500 mt-0.5">{order.address?.phone}</p>
              </div>

              {/* Meta */}
              <div className="space-y-1">
                <p className="text-xs text-gray-500">
                  Items: <span className="font-medium text-gray-700">{order.items.length}</span>
                </p>
                <p className="text-xs text-gray-500">
                  Method: <span className="font-medium text-gray-700">{order.paymentMethod}</span>
                </p>
                <p className={`text-xs font-medium ${order.payment ? 'text-green-600' : 'text-red-500'}`}>
                  Payment: {order.payment ? 'Done' : 'Pending'}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(order.date).toLocaleDateString('en-US', {
                    day: '2-digit', month: 'short', year: 'numeric',
                  })}
                </p>
              </div>

              {/* Amount */}
              <p className="text-sm font-bold text-gray-900">${order.amount}</p>

              {/* Status Dropdown */}
              <select
                value={order.status}
                onChange={e => updateStatus(order._id, e.target.value)}
                className="field text-sm bg-white cursor-pointer"
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
