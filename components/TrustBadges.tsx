const ExchangeIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#4F46E5" fillOpacity="0.1"/>
    <path d="M14 24L10 20M10 20H20M10 20V30M34 24L38 20M38 20H28M38 20V30" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CheckmarkIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#10B981" fillOpacity="0.1"/>
    <path d="M12 24L20 32L36 16" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SupportIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="8" fill="#9CA3AF" fillOpacity="0.1"/>
    <path d="M12 28C12 32.4183 15.5817 36 20 36H28C32.4183 36 36 32.4183 36 28M18 24H18.01M24 24H24.01M30 24H30.01M20 16C20 14.8954 20.8954 14 22 14H26C27.1046 14 28 14.8954 28 16" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function TrustBadges() {
  const badges = [
    { icon: ExchangeIcon, title: 'Easy Exchange Policy', desc: 'We offer hassle free exchange policy' },
    { icon: CheckmarkIcon, title: '7 Days Return Policy', desc: 'We provide 7 days free return policy' },
    { icon: SupportIcon, title: 'Best customer support', desc: 'We provide 24/7 customer support' },
  ];
  return (
    <div style={{ borderTop: '1px solid #f3f4f6', padding: '60px 24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 40, textAlign: 'center' }}>
        {badges.map(b => (
          <div key={b.title}>
            <div style={{ marginBottom: 12 }}><b.icon /></div>
            <h4 style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{b.title}</h4>
            <p style={{ fontSize: 13, color: '#9ca3af' }}>{b.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
