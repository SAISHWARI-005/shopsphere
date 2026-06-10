import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;
  const isPublic = ['/', '/home', '/login', '/register'].some(p => pathname === p || pathname.startsWith('/shop') || pathname.startsWith('/product'));
  const isAdminRoute = pathname.startsWith('/admin');
  const isDashboardRoute = pathname.startsWith('/dashboard');

  if (!token && (isAdminRoute || isDashboardRoute)) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (token) {
    try {
      const decoded = verifyToken(token);
      if ((pathname === '/login' || pathname === '/register')) {
        return NextResponse.redirect(new URL(decoded.role === 'admin' ? '/admin' : '/dashboard', request.url));
      }
      if (isAdminRoute && decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    } catch {
      const res = NextResponse.redirect(new URL('/login', request.url));
      res.cookies.set('token', '', { expires: new Date(0), path: '/' });
      return res;
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/login', '/register'],
};