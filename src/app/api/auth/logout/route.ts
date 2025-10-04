import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const accept = req.headers.get('accept') || ''
  const wantsJson = accept.split(',').some(value => value.trim().toLowerCase().includes('application/json'))

  if (wantsJson) {
    const res = NextResponse.json({ ok: true })
    res.cookies.set('token', '', { httpOnly: true, path: '/', maxAge: 0 })
    return res
  }

  const res = NextResponse.redirect(new URL('/login', req.url))
  res.cookies.set('token', '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
