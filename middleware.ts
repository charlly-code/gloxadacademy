import { NextRequest, NextResponse } from 'next/server'

export function middleware(_req: NextRequest) {
  // Leave auth to API route handlers and client-side guards
  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*'],
}


