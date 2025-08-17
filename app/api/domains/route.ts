import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { getProvider, getProviderConfig } from '@/lib/providers';
import { EmailDomain } from '@/lib/types';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const providerId = searchParams.get('provider');

  if (!providerId) {
    return NextResponse.json({
      success: false,
      error: 'Provider ID is required',
      provider: 'unknown'
    }, { status: 400 });
  }

  try {
    const provider = getProvider(providerId);
    const config = getProviderConfig(providerId);

    if (!provider || !config) {
      console.error(`❌ Provider not found: ${providerId}`);
      return NextResponse.json({
        success: false,
        error: 'Provider not found',
        provider: providerId
      }, { status: 404 });
    }

    console.log(`🔍 Fetching domains for provider: ${provider.name}`);

    const url = `${provider.baseUrl}${config.endpoints.domains}`;
    const response = await axios.get(url, {
      headers: config.headers || {},
      timeout: 10000,
    });

    console.log(`📡 Raw response from ${provider.name}:`, response.data);

    let domains: EmailDomain[] = [];
    
    try {
      domains = config.transformers.domains(response.data);
      console.log(`✅ Transformed domains for ${provider.name}:`, domains);
    } catch (transformError) {
      console.error(`❌ Error transforming domains for ${provider.name}:`, transformError);
      // Fallback: try to extract domains from common response formats
      if (Array.isArray(response.data)) {
        domains = response.data.map(item => ({
          domain: typeof item === 'string' ? item : item.domain || item.name,
          isActive: true
        })).filter(d => d.domain);
      }
    }

    return NextResponse.json({
      success: true,
      data: domains,
      provider: providerId
    });

  } catch (error: any) {
    console.error(`❌ Error fetching domains for ${providerId}:`, error.message);
    
    // Provide fallback domains for some providers
    let fallbackDomains: EmailDomain[] = [];
    switch (providerId) {
      case 'mailinator':
        fallbackDomains = [{ domain: 'mailinator.com', isActive: true }];
        break;
      case 'maildrop':
        fallbackDomains = [{ domain: 'maildrop.cc', isActive: true }];
        break;
      case 'temp-mail':
        fallbackDomains = [
          { domain: '@tempmail.org', isActive: true },
          { domain: '@guerrillamail.com', isActive: true },
        ];
        break;
    }

    if (fallbackDomains.length > 0) {
      console.log(`🔄 Using fallback domains for ${providerId}:`, fallbackDomains);
      return NextResponse.json({
        success: true,
        data: fallbackDomains,
        provider: providerId
      });
    }

    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch domains',
      provider: providerId
    }, { status: 500 });
  }
}