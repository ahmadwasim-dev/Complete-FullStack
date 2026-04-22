'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function AddItemPage() {
  const [images, setImages] = useState<(File|null)[]>([null,null,null,null]);
  const [previews, setPreviews] = useState<(string|null)[]>([null,null,null,null]);
  const [form, setForm] = useState({ name:'', description:'', category:'Men', subCategory:'Topwear', price:'', bestseller:false, latestArrival:false });
  const [sizes, setSizes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleImg = (i: number, file: File|null) => {
    if (!file) return;
    const imgs=[...images]; imgs[i]=file; setImages(imgs);
    const prev=[...previews]; prev[i]=URL.createObjectURL(file); setPreviews(prev);
  };
  const removeImg = (i: number) => {
    const imgs=[...images]; imgs[i]=null; setImages(imgs);
    const prev=[...previews]; prev[i]=null; setPreviews(prev);
  };
  const toggleSize = (s: string) => setSizes(p => p.includes(s)?p.filter(x=>x!==s):[...p,s]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name||!form.description||!form.price) { toast.error('Fill required fields'); return; }
    const token = localStorage.getItem('adminToken');
    if (!token) { toast.error('Not authorized'); return; }
    setLoading(true);

    try {
      let imageUrls: string[] = [];
      const hasFiles = images.some(Boolean);
      
      if (hasFiles) {
        try {
          const fd = new FormData();
          images.forEach((img,i) => { if(img) fd.append(`image${i}`,img); });
          const r = await fetch('/api/upload', { method:'POST', headers:{Authorization:`Bearer ${token}`}, body:fd });
          const d = await r.json();
          if (d.success) {
            imageUrls = d.urls;
          } else {
            // Upload failed, use placeholder
            toast.warn('Image upload failed, using placeholder');
            imageUrls = []; 
          }
        } catch (err) {
          console.error(err);
          toast.warn('Image upload failed, using placeholder');
          imageUrls = [];
        }
      }
      
      if (!imageUrls.length) {
        imageUrls=[`https://placehold.co/400x500/f3f4f6/6b7280?text=${encodeURIComponent(form.name.substring(0,10))}`];
      }

      const r = await fetch('/api/products', { 
        method:'POST', 
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`}, 
        body:JSON.stringify({...form,price:Number(form.price),sizes,images:imageUrls}) 
      });
      const d = await r.json();
      
      if (d.success) {
        toast.success('Product added!');
        setForm({name:'',description:'',category:'Men',subCategory:'Topwear',price:'',bestseller:false,latestArrival:false});
        setSizes([]); 
        setImages([null,null,null,null]); 
        setPreviews([null,null,null,null]);
      } else {
        toast.error(d.message||'Failed to add product');
      }
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ maxWidth:680 }}>
      <h2 style={{ fontSize:15, fontWeight:700, marginBottom:24 }}>Add New Product</h2>

      {/* Image upload */}
      <div style={{ marginBottom:24 }}>
        <label style={{ display:'block', fontSize:14, fontWeight:500, marginBottom:12 }}>Upload Images</label>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{ position:'relative', width:96, height:96 }}>
              <label style={{ width:96, height:96, border:'2px dashed #d1d5db', borderRadius:4, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', cursor:'pointer', overflow:'hidden', background:'#f9fafb', display:'block' }}>
                {previews[i]
                  ? <img src={previews[i]!} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  : <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', gap:4 }}>
                      <span style={{ fontSize:24, color:'#9ca3af' }}>☁️</span>
                      <span style={{ fontSize:11, color:'#9ca3af' }}>Upload</span>
                    </div>
                }
                <input type="file" accept="image/*" style={{ display:'none' }} onChange={e=>handleImg(i,e.target.files?.[0]||null)} />
              </label>
              {previews[i] && (
                <button type="button" onClick={()=>removeImg(i)} style={{ position:'absolute', top:-6, right:-6, width:20, height:20, background:'#ef4444', color:'#fff', border:'none', borderRadius:'50%', cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom:16 }}>
        <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:6 }}>Product Name *</label>
        <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Men Round Neck Cotton T-shirt" className="field" required />
      </div>
      <div style={{ marginBottom:16 }}>
        <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:6 }}>Product Description *</label>
        <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Write description here..." rows={4} className="field" style={{ resize:'none', width:'100%' }} required />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, marginBottom:16 }}>
        <div>
          <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:6 }}>Category</label>
          <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="field" style={{ background:'#fff' }}>
            <option>Men</option><option>Women</option><option>Kids</option>
          </select>
        </div>
        <div>
          <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:6 }}>Sub Category</label>
          <select value={form.subCategory} onChange={e=>setForm({...form,subCategory:e.target.value})} className="field" style={{ background:'#fff' }}>
            <option>Topwear</option><option>Bottomwear</option><option>Winterwear</option>
          </select>
        </div>
        <div>
          <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:6 }}>Price ($) *</label>
          <input type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="25" min="1" className="field" required />
        </div>
      </div>
      <div style={{ marginBottom:20 }}>
        <label style={{ display:'block', fontSize:13, fontWeight:500, marginBottom:10 }}>Product Sizes</label>
        <div style={{ display:'flex', gap:8 }}>
          {['S','M','L','XL','XXL'].map(s => (
            <button type="button" key={s} onClick={()=>toggleSize(s)}
              style={{ width:48, height:40, fontSize:13, fontWeight:500, border:'1px solid', cursor:'pointer', transition:'all .15s',
                borderColor: sizes.includes(s)?'#111':'#e5e7eb',
                background: sizes.includes(s)?'#111':'#f3f4f6',
                color: sizes.includes(s)?'#fff':'#374151' }}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <label style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12, cursor:'pointer', width:'fit-content' }}>
        <input type="checkbox" checked={form.bestseller} onChange={e=>setForm({...form,bestseller:e.target.checked})} style={{ accentColor:'#111', width:16, height:16 }} />
        <span style={{ fontSize:13 }}>Add to Bestseller</span>
      </label>
      <label style={{ display:'flex', alignItems:'center', gap:8, marginBottom:24, cursor:'pointer', width:'fit-content' }}>
        <input type="checkbox" checked={form.latestArrival} onChange={e=>setForm({...form,latestArrival:e.target.checked})} style={{ accentColor:'#111', width:16, height:16 }} />
        <span style={{ fontSize:13 }}>Add to Latest Arrival</span>
      </label>
      <button type="submit" disabled={loading} className="btn-black"
        style={{ padding:'12px 40px', fontSize:12, letterSpacing:2, opacity:loading?0.6:1 }}>
        {loading?'Adding...':'ADD PRODUCT'}
      </button>
    </form>
  );
}
