import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { getProvider, getProviderConfig } from '@/lib/providers';
import { TempEmail } from '@/lib/types';
import { generateRandomUsername } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { provider: providerId, domain, username } = await request.json();

    if (!providerId || !domain) {
      return NextResponse.json({
        success: false,
        error: 'Provider and domain are required',
        provider: providerId || 'unknown'
      }, { status: 400 });
    }

    const provider = getProvider(providerId);
    const config = getProviderConfig(providerId);

    if (!provider || !config) {
      return NextResponse.json({
        success: false,
        error: 'Provider not found',
        provider: providerId
      }, { status: 404 });
    }

    // Generate username if not provided or if provider doesn't support custom usernames
    const finalUsername = username && provider.features.customUsername 
      ? username 
      : generateRandomUsername();

    const emailAddress = `${finalUsername}@${domain.replace('@', '')}`;

    console.log(`📧 Generating email for ${provider.name}: ${emailAddress}`);

    // Handle different provider implementations
    let tempEmail: TempEmail;
    let apiResponse: any = null;

    switch (providerId) {
      case 'mail-tm':
        // Mail.tm requires account creation
        try {
          const createAccountResponse = await axios.post(`${provider.baseUrl}/accounts`, {
            address: emailAddress,
            password: generateRandomUsername(12)
          }, {
            headers: config.headers || {},
            timeout: 10000
          });

          console.log(`✅ Mail.tm account created:`, createAccountResponse.data);

          tempEmail = {
            address: emailAddress,
            username: finalUsername,
            domain: domain.replace('@', ''),
            token: createAccountResponse.data.id,
            createdAt: new Date(),
            providerId
          };
        } catch (error: any) {
          console.error(`❌ Mail.tm account creation failed:`, error.message);
          throw new Error('Failed to create Mail.tm account');
        }
        break;

      case 'temp-mail':
        // Temp-Mail generates random emails
        try {
          const response = await axios.get(`${provider.baseUrl}/generate/format/json`, {
            timeout: 10000
          });
          
          const generatedEmail = response.data;
          console.log(`✅ Temp-Mail generated:`, generatedEmail);

          tempEmail = {
            address: generatedEmail,
            username: generatedEmail.split('@')[0],
            domain: generatedEmail.split('@')[1],
            createdAt: new Date(),
            providerId
          };
        } catch (error: any) {
          console.error(`❌ Temp-Mail generation failed:`, error.message);
          // Fallback to manual generation
          tempEmail = {
            address: emailAddress,
            username: finalUsername,
            domain: domain.replace('@', ''),
            createdAt: new Date(),
            providerId
          };
        }
        break;

      case 'guerrilla-mail':
        // Guerrilla Mail session-based
        try {
          const response = await axios.get(`${provider.baseUrl}?f=set_email_user&email_user=${finalUsername}&domain=${domain.replace('@', '')}`, {
            timeout: 10000
          });

          console.log(`✅ Guerrilla Mail session:`, response.data);
          
          tempEmail = {
            address: emailAddress,
            username: finalUsername,
            domain: domain.replace('@', ''),
            token: response.data.sid_token,
            createdAt: new Date(),
            providerId
          };
        } catch (error: any) {
          console.error(`❌ Guerrilla Mail session failed:`, error.message);
          throw new Error('Failed to create Guerrilla Mail session');
        }
        break;

      default:
        // Generic implementation for other providers
        tempEmail = {
          address: emailAddress,
          username: finalUsername,
          domain: domain.replace('@', ''),
          createdAt: new Date(),
          providerId
        };
        break;
    }

    console.log(`✅ Generated temp email:`, tempEmail);

    return NextResponse.json({
      success: true,
      data: tempEmail,
      provider: providerId
    });

  } catch (error: any) {
    console.error('❌ Error generating email:', error.message);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to generate email',
      provider: 'unknown'
    }, { status: 500 });
  }
}