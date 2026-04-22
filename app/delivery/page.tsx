import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const sections = [
  {
    title: 'Shipping & Delivery',
    content: 'We offer standard (5–7 business days) and express (2–3 business days) delivery. Orders above $100 qualify for free standard shipping. Tracking info is emailed once your order ships.',
  },
  {
    title: '7-Day Return Policy',
    content: 'Returns accepted within 7 days of delivery. Items must be unworn, unwashed, and in original condition with tags. Contact us at contact@ahmaddev.com to initiate a return. Refunds processed in 5–7 business days.',
  },
  {
    title: 'Easy Exchange Policy',
    content: 'Size exchanges available within 14 days of delivery. Contact us with your order number and desired size. Subject to availability. Free exchanges on orders above $60.',
  },
  {
    title: 'Privacy Policy',
    content: 'We respect your privacy. Personal data (name, email, address) is used solely to process orders and improve your experience. We never sell or share your data. All payment info is processed securely via Stripe and never stored on our servers.',
  },
  {
    title: 'Customer Support',
    content: 'Our support team is available 24/7. Reach us at contact@ahmaddev.com or call +1-212-456-7890. We aim to respond to all enquiries within 2 hours.',
  },
];

export default function DeliveryPage() {
  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 min-h-[60vh]">
        <div className="text-center mb-12">
          <div className="section-title justify-center">
            <span style={{ fontWeight: 300, color: '#9ca3af' }}>POLICIES &</span>
            <span>DELIVERY</span>
          </div>
        </div>

        <div className="space-y-8">
          {sections.map((s, i) => (
            <div key={i} className="border-b border-gray-100 pb-8 last:border-0">
              <h3 className="font-bold text-gray-900 mb-3 text-sm">{s.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{s.content}</p>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
