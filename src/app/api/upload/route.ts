import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { getSessionUser } from '@/lib/authz';
import { consumeRateLimit } from '@/lib/rate-limit';

const MAX_FILE_SIZE = 2 * 1024 * 1024
const allowedCategories = new Set(['lands', 'tasks', 'profiles', 'users'])

function detectImageType(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg'
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) {
    return 'image/webp'
  }

  return null
}

export async function POST(request: Request) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'Sesi tidak valid.' }, { status: 401 })
  }

  // shortcut: this limiter is per server instance, move to a shared limiter before horizontally scaling.
  if (!consumeRateLimit(`upload:${user.id}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Terlalu banyak upload. Coba lagi nanti.' },
      { status: 429 }
    )
  }

  try {
    const data = await request.formData();
    const file = data.get('file');
    const category = String(data.get('category') || 'tasks');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File tidak ditemukan dalam form.' }, { status: 400 });
    }

    if (!allowedCategories.has(category)) {
      return NextResponse.json({ error: 'Kategori upload tidak valid.' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Ukuran gambar harus antara 1 byte dan 2 MB.' },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const contentType = detectImageType(bytes);
    if (!contentType) {
      return NextResponse.json(
        { error: 'Hanya gambar JPEG, PNG, atau WebP yang diperbolehkan.' },
        { status: 400 }
      );
    }

    const extension = contentType.split('/')[1];
    const filename = `${category}/${randomUUID()}.${extension}`;
    const blob = await put(filename, file, {
      access: 'public',
      contentType,
    });

    return NextResponse.json({ 
        success: true, 
        message: 'File berhasil diunggah',
        url: blob.url 
    }, { status: 201 });

  } catch (error: unknown) {
    console.error('[upload] Upload failed:', error);

    return NextResponse.json({ 
      error: 'Upload gagal. Silakan coba lagi.'
    }, { status: 500 });
  }
}
