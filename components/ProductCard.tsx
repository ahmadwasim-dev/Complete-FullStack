'use client';
import Link from 'next/link';

interface Product {
  _id: string;
  name: string;
  price: number;
  images: string[];
  category?: string;
}

function getImageSrc(images: string[], name: string): string {
  if (!images || images.length === 0) {
    return `https://placehold.co/400x500/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
  }

  const img = images[0];
  if (!img || img === 'undefined' || img === 'null' || img === '') {
    return `https://placehold.co/400x500/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
  }

  // Local file saved to public/uploads
  if (img.startsWith('/uploads/')) return img;

  // External URL (Cloudinary, Unsplash etc)
  if (img.startsWith('http://') || img.startsWith('https://')) return img;

  // Base64
  if (img.startsWith('data:image')) return img;

  // Fallback
  return `https://placehold.co/400x500/f3f4f6/9ca3af?text=${encodeURIComponent(name.substring(0, 10))}`;
}

export default function ProductCard({ product }: { product: Product }) {
  const src = getImageSrc(product.images, product.name);

  return (
    <Link href={`/product/${product._id}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
      <div style={{ overflow: 'hidden', background: '#f9fafb', aspectRatio: '3/4', position: 'relative' }}>
        <img
          src={src}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', transition: 'transform 0.4s ease', display: 'block' }}
          onError={(e) => {
            // If image fails to load, show placeholder
            const target = e.target as HTMLImageElement;
            target.src = `https://placehold.co/400x500/f3f4f6/9ca3af?text=${encodeURIComponent(product.name.substring(0, 10))}`;
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        />
      </div>
      <div style={{ marginTop: 10 }}>
        <p style={{ fontSize: 13, color: '#1a1a1a', fontWeight: 500, lineHeight: 1.4, marginBottom: 4 }}>{product.name}</p>
        <p style={{ fontSize: 13, color: '#374151', fontWeight: 600 }}>${product.price}</p>
      </div>
    </Link>
  );
}