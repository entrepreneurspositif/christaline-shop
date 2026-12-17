import { NextResponse } from 'next/server';
import { getVerifiedSession } from '@/lib/security';

export async function GET() {
  try {
    const session = await getVerifiedSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, role: 'none' });
    }
    return NextResponse.json({ authenticated: true, role: session.role });
  } catch {
    return NextResponse.json({ authenticated: false, role: 'none' });
  }
}
