import { NextResponse } from 'next/server'
import path from 'path'
import { promises as fs } from 'fs'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('video') as unknown as File | null
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded. Use form field "video".' }, { status: 400 })
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'videos')
    await fs.mkdir(uploadsDir, { recursive: true })

    const timePrefix = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filename = `${timePrefix}-${safeName}`
    const filepath = path.join(uploadsDir, filename)

    await fs.writeFile(filepath, bytes)

    const url = `/uploads/videos/${filename}`
    return NextResponse.json({ url, filename })
  } catch (e) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}


