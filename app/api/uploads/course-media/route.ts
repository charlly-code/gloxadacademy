import { NextResponse } from 'next/server'
import path from 'path'
import { promises as fs } from 'fs'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as unknown as File | null
    const type = formData.get('type') as string // 'image' or 'video'
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded. Use form field "file".' }, { status: 400 })
    }

    if (!type || !['image', 'video'].includes(type)) {
      return NextResponse.json({ error: 'Type must be "image" or "video".' }, { status: 400 })
    }

    // Validate file type
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg']
    
    if (type === 'image' && !allowedImageTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid image type. Allowed: JPEG, PNG, WebP' 
      }, { status: 400 })
    }
    
    if (type === 'video' && !allowedVideoTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid video type. Allowed: MP4, WebM, OGG' 
      }, { status: 400 })
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'course-media', type)
    await fs.mkdir(uploadsDir, { recursive: true })

    const timePrefix = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filename = `${timePrefix}-${safeName}`
    const filepath = path.join(uploadsDir, filename)

    await fs.writeFile(filepath, bytes)

    const url = `/uploads/course-media/${type}/${filename}`
    return NextResponse.json({ 
      url, 
      filename,
      type,
      size: file.size,
      originalName: file.name
    })
  } catch (e) {
    console.error('Upload error:', e)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
