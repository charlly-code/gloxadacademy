import { PrismaClient } from '@prisma/client'

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined
}

export const prisma: PrismaClient = global.prismaGlobal ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') global.prismaGlobal = prisma

/**
 * Ensures a tutor profile exists for a user with TUTOR role
 * Creates one if it doesn't exist
 */
export async function ensureTutorProfile(userId: string) {
  let tutor = await prisma.tutorProfile.findFirst({
    where: { userId }
  })
  
  if (!tutor) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    })
    
    if (user?.role !== 'TUTOR') {
      throw new Error('User is not authorized as a tutor')
    }
    
    // Create tutor profile for the user
    tutor = await prisma.tutorProfile.create({
      data: {
        userId,
        expertise: 'General',
        bio: null
      }
    })
  }
  
  return tutor
}


