import { NextResponse } from 'next/server';
import { getActiveProviders } from '@/lib/providers';

export async function GET() {
  try {
    const providers = getActiveProviders();
    
    console.log('✅ Fetched active providers:', providers.map(p => p.name));
    
    return NextResponse.json({
      success: true,
      data: providers,
      provider: 'system'
    });
  } catch (error) {
    console.error('❌ Error fetching providers:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch providers',
      provider: 'system'
    }, { status: 500 });
  }
}