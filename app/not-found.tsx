import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4">
        <h1
          style={{ fontFamily: "'Playfair Display', serif" }}
          className="text-9xl font-normal text-gray-100 mb-2 select-none"
        >
          404
        </h1>
        <h2 className="text-2xl font-semibold text-gray-800 mb-3">Page Not Found</h2>
        <p className="text-gray-400 text-sm max-w-xs mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <Link href="/" className="btn-black">GO HOME</Link>
          <Link href="/collection" className="btn-outline">SHOP NOW</Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
