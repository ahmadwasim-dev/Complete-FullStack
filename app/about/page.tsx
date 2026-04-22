import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TrustBadges from '@/components/TrustBadges';

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'48px 24px' }}>
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <div className="section-title" style={{ justifyContent:'center' }}>
            <span style={{ fontWeight:400, color:'#9ca3af' }}>ABOUT</span><span>US</span>
          </div>
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:48, marginBottom:64 }}>
          <div style={{ flex:'1 1 300px' }}>
            <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&h=700&fit=crop" alt="About"
              style={{ width:'100%', objectFit:'cover' }} />
          </div>
          <div style={{ flex:'1 1 300px', display:'flex', flexDirection:'column', justifyContent:'center', gap:16 }}>
            <p style={{ fontSize:14, color:'#6b7280', lineHeight:1.8 }}>Ahmad-Dev was born out of a passion for innovation and a desire to revolutionize the way people shop online. Our journey began with a simple idea: to provide a platform where customers can easily discover, explore, and purchase a wide range of products from the comfort of their homes.</p>
            <p style={{ fontSize:14, color:'#6b7280', lineHeight:1.8 }}>Since our inception, we've worked tirelessly to curate a diverse selection of high-quality products that cater to every taste and preference. From fashion and beauty to electronics and home essentials, we offer an extensive collection sourced from trusted brands and suppliers.</p>
            <h3 style={{ fontWeight:700, fontSize:15, color:'#111' }}>Our Mission</h3>
            <p style={{ fontSize:14, color:'#6b7280', lineHeight:1.8 }}>Our mission at Ahmad-Dev is to empower customers with choice, convenience, and confidence. We're dedicated to providing a seamless shopping experience that exceeds expectations, from browsing and ordering to delivery and beyond.</p>
          </div>
        </div>
        <div style={{ marginBottom:48 }}>
          <div className="section-title" style={{ marginBottom:32 }}>
            <span style={{ fontWeight:400, color:'#9ca3af' }}>WHY</span><span>CHOOSE US</span>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))', border:'1px solid #f3f4f6' }}>
            {[
              { title:'Quality Assurance:', text:'We meticulously select and vet each product to ensure it meets our stringent quality standards.' },
              { title:'Convenience:', text:'With our user-friendly interface and hassle-free ordering process, shopping has never been easier.' },
              { title:'Exceptional Customer Service:', text:'Our team of dedicated professionals is here to assist you, ensuring your satisfaction is our top priority.' },
            ].map((item,i) => (
              <div key={i} style={{ padding:40, borderRight: i<2 ? '1px solid #f3f4f6' : 'none' }}>
                <h4 style={{ fontWeight:700, fontSize:14, marginBottom:12 }}>{item.title}</h4>
                <p style={{ fontSize:13, color:'#6b7280', lineHeight:1.8 }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <TrustBadges />
      <Footer />
    </>
  );
}
