import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { getProvider, getProviderConfig } from '@/lib/providers';
import { EmailMessage, InboxResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const providerId = searchParams.get('provider');
  const email = searchParams.get('email');
  const token = searchParams.get('token');

  if (!providerId || !email) {
    return NextResponse.json({
      success: false,
      error: 'Provider and email are required',
      provider: providerId || 'unknown'
    }, { status: 400 });
  }

  try {
    const provider = getProvider(providerId);
    const config = getProviderConfig(providerId);

    if (!provider || !config) {
      return NextResponse.json({
        success: false,
        error: 'Provider not found',
        provider: providerId
      }, { status: 404 });
    }

    console.log(`📬 Fetching inbox for ${provider.name}: ${email}`);

    let messages: EmailMessage[] = [];
    let url: string;
    let headers: any = config.headers || {};

    switch (providerId) {
      case 'mail-tm':
        if (!token) {
          throw new Error('Token required for Mail.tm');
        }
        url = `${provider.baseUrl}/messages`;
        headers['Authorization'] = `Bearer ${token}`;
        break;

      case 'temp-mail':
        url = `${provider.baseUrl}/mail/id/${email}/format/json`;
        break;

      case 'guerrilla-mail':
        url = `${provider.baseUrl}?f=get_email_list`;
        if (token) {
          url += `&sid_token=${token}`;
        }
        break;

      case 'mailinator':
        const inbox = email.split('@')[0];
        url = `${provider.baseUrl}/inboxes/${inbox}`;
        break;

      case 'maildrop':
        const mailbox = email.split('@')[0];
        url = `${provider.baseUrl}/inbox/${mailbox}`;
        break;

      default:
        url = config.endpoints.inbox.replace('{email}', email).replace('{inbox}', email.split('@')[0]);
        if (provider.baseUrl) {
          url = `${provider.baseUrl}${url}`;
        }
        break;
    }

    console.log(`🔗 Fetching from URL: ${url}`);

    const response = await axios.get(url, {
      headers,
      timeout: 10000,
    });

    console.log(`📡 Raw inbox response from ${provider.name}:`, response.data);

    try {
      messages = config.transformers.inbox(response.data);
      console.log(`✅ Transformed messages for ${provider.name}:`, messages.length, 'messages');
    } catch (transformError) {
      console.error(`❌ Error transforming inbox for ${provider.name}:`, transformError);
      
      // Fallback transformation for common formats
      if (Array.isArray(response.data)) {
        messages = response.data.map((item: any, index: number) => ({
          id: item.id || item.mail_id || index.toString(),
          from: item.from || item.mail_from || 'Unknown',
          to: email,
          subject: item.subject || item.mail_subject || 'No Subject',
          body: item.body || item.text || item.mail_excerpt || '',
          htmlBody: item.html || item.mail_body,
          textBody: item.text || item.mail_text || item.mail_excerpt,
          receivedAt: new Date(item.date || item.createdAt || item.mail_timestamp * 1000 || Date.now()),
          attachments: item.attachments || [],
          isRead: item.read || item.seen || false,
        }));
      } else if (response.data && response.data.list) {
        messages = response.data.list.map((item: any, index: number) => ({
          id: item.id || item.mail_id || index.toString(),
          from: item.from || item.mail_from || 'Unknown',
          to: email,
          subject: item.subject || item.mail_subject || 'No Subject',
          body: item.body || item.text || item.mail_excerpt || '',
          htmlBody: item.html || item.mail_body,
          textBody: item.text || item.mail_text || item.mail_excerpt,
          receivedAt: new Date(item.date || item.createdAt || item.mail_timestamp * 1000 || Date.now()),
          attachments: item.attachments || [],
          isRead: item.read || item.seen || false,
        }));
      }
    }

    const inboxResponse: InboxResponse = {
      messages: messages.sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime()),
      total: messages.length,
      hasMore: false
    };

    return NextResponse.json({
      success: true,
      data: inboxResponse,
      provider: providerId
    });

  } catch (error: any) {
    console.error(`❌ Error fetching inbox for ${providerId}:`, error.message);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch inbox',
      provider: providerId,
      data: {
        messages: [],
        total: 0,
        hasMore: false
      }
    }, { status: 500 });
  }
}