import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  const auth = verifyAdmin(req);
  if (auth.error) {
    return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  }

  try {
    const cloudName   = process.env.CLOUDINARY_CLOUD_NAME;
    const cloudKey    = process.env.CLOUDINARY_API_KEY;
    const cloudSecret = process.env.CLOUDINARY_API_SECRET;
    const hasCloudinary = cloudName && cloudKey && cloudSecret &&
      !cloudName.includes('your_cloud') && !cloudKey.includes('your_api');

    const formData = await req.formData();
    const urls: string[] = [];

    for (let i = 0; i < 4; i++) {
      const file = formData.get(`image${i}`) as File | null;
      if (!file) continue;

      const buffer = Buffer.from(await file.arrayBuffer());

      if (hasCloudinary) {
        // Use Cloudinary if configured
        try {
          const { v2: cloudinary } = await import('cloudinary');
          cloudinary.config({ cloud_name: cloudName, api_key: cloudKey, api_secret: cloudSecret });
          const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
            cloudinary.uploader.upload_stream(
              { folder: 'edenrobe' },
              (err, res) => { if (err || !res) reject(err); else resolve(res); }
            ).end(buffer);
          });
          urls.push(result.secure_url);
          continue;
        } catch (e) {
          console.error('Cloudinary failed, falling back to local:', e);
        }
      }

      // Save to public/uploads folder (local storage)
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const ext      = file.name.split('.').pop() || 'jpg';
      const filename = `product_${Date.now()}_${i}.${ext}`;
      const filepath = path.join(uploadsDir, filename);

      await writeFile(filepath, buffer);

      // Return public URL
      urls.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ success: true, urls });
  } catch (err: any) {
    console.error('Upload error:', err);
    return NextResponse.json({ success: false, message: err.message || 'Upload failed' }, { status: 500 });
  }
}