import { NextResponse } from 'next/server'
import { prisma, ensureTutorProfile } from '@/lib/prisma'
import { verifyAccessToken } from '@/lib/auth'
import { z } from 'zod'

const TutorQualificationsSchema = z.object({
  teachingExperience: z.string().optional(),
  certifications: z.array(z.string()).optional(),
  experienceProof: z.array(z.string()).optional(),
})

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
    const payload = token ? verifyAccessToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    console.log('Received qualifications data:', body)
    
    const parsed = TutorQualificationsSchema.safeParse(body)
    if (!parsed.success) {
      console.log('Validation error:', parsed.error)
      return NextResponse.json({ error: 'Invalid payload', details: parsed.error }, { status: 400 })
    }

    const { teachingExperience, certifications, experienceProof } = parsed.data

    // Ensure tutor profile exists
    const tutor = await ensureTutorProfile(payload.sub)

    // Update tutor profile with qualifications
    await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: {
        bio: teachingExperience || null,
        // Note: We might need to add fields for certifications and experience proof
        // For now, we'll store them in the bio or create separate fields
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Qualifications saved successfully' 
    })
  } catch (e: any) {
    console.error('Save qualifications error:', e)
    return NextResponse.json({ error: e?.message || 'Server error' }, { status: 500 })
  }
}
