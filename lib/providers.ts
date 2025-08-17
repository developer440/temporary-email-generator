import { TempEmailProvider, ProviderConfig, EmailDomain, EmailMessage } from './types';

export const TEMP_EMAIL_PROVIDERS: TempEmailProvider[] = [
  {
    id: 'mail-tm',
    name: 'Mail.tm',
    baseUrl: 'https://api.mail.tm',
    isActive: true,
    rateLimit: 100,
    features: {
      customUsername: true,
      domainSelection: true,
      attachments: true,
      htmlContent: true,
    },
  },
  {
    id: 'temp-mail',
    name: 'Temp-Mail',
    baseUrl: 'https://api.temp-mail.org/request',
    isActive: true,
    rateLimit: 50,
    features: {
      customUsername: false,
      domainSelection: true,
      attachments: false,
      htmlContent: true,
    },
  },
  {
    id: 'guerrilla-mail',
    name: 'Guerrilla Mail',
    baseUrl: 'https://api.guerrillamail.com/ajax.php',
    isActive: true,
    rateLimit: 60,
    features: {
      customUsername: true,
      domainSelection: true,
      attachments: true,
      htmlContent: true,
    },
  },
  {
    id: 'mailinator',
    name: 'Mailinator',
    baseUrl: 'https://api.mailinator.com/v2',
    isActive: true,
    rateLimit: 50,
    features: {
      customUsername: true,
      domainSelection: false,
      attachments: false,
      htmlContent: true,
    },
  },
  {
    id: 'maildrop',
    name: 'Maildrop',
    baseUrl: 'https://maildrop.cc/api',
    isActive: true,
    rateLimit: 30,
    features: {
      customUsername: true,
      domainSelection: false,
      attachments: false,
      htmlContent: false,
    },
  },
];

export const PROVIDER_CONFIGS: ProviderConfig = {
  'mail-tm': {
    endpoints: {
      domains: '/domains',
      generate: '/accounts',
      inbox: '/messages',
      message: '/messages/{id}',
    },
    headers: {
      'Content-Type': 'application/json',
    },
    transformers: {
      domains: (data: any): EmailDomain[] => {
        return data.map((item: any) => ({
          domain: item.domain,
          isActive: item.isActive !== false,
        }));
      },
      inbox: (data: any): EmailMessage[] => {
        return data.map((item: any) => ({
          id: item.id,
          from: item.from?.address || item.from,
          to: item.to?.[0]?.address || item.to,
          subject: item.subject || 'No Subject',
          body: item.text || item.html || '',
          htmlBody: item.html,
          textBody: item.text,
          receivedAt: new Date(item.createdAt || item.date),
          attachments: item.attachments || [],
          isRead: item.seen || false,
        }));
      },
      message: (data: any): EmailMessage => ({
        id: data.id,
        from: data.from?.address || data.from,
        to: data.to?.[0]?.address || data.to,
        subject: data.subject || 'No Subject',
        body: data.text || data.html || '',
        htmlBody: data.html,
        textBody: data.text,
        receivedAt: new Date(data.createdAt || data.date),
        attachments: data.attachments || [],
        isRead: data.seen || false,
      }),
    },
  },
  'temp-mail': {
    endpoints: {
      domains: '/domains/format/json',
      generate: '/mail/id/{email}/format/json',
      inbox: '/mail/id/{email}/format/json',
    },
    transformers: {
      domains: (data: any): EmailDomain[] => {
        return data.map((domain: string) => ({
          domain,
          isActive: true,
        }));
      },
      inbox: (data: any): EmailMessage[] => {
        if (!Array.isArray(data)) return [];
        return data.map((item: any) => ({
          id: item.mail_id || Math.random().toString(),
          from: item.mail_from,
          to: item.mail_to,
          subject: item.mail_subject || 'No Subject',
          body: item.mail_text || item.mail_html || '',
          htmlBody: item.mail_html,
          textBody: item.mail_text,
          receivedAt: new Date(item.mail_timestamp * 1000),
          attachments: [],
          isRead: false,
        }));
      },
    },
  },
  'guerrilla-mail': {
    endpoints: {
      domains: '?f=get_domain_list',
      generate: '?f=set_email_user',
      inbox: '?f=get_email_list',
    },
    transformers: {
      domains: (data: any): EmailDomain[] => {
        if (!data.domain_list) return [];
        return data.domain_list.map((domain: string) => ({
          domain,
          isActive: true,
        }));
      },
      inbox: (data: any): EmailMessage[] => {
        if (!data.list || !Array.isArray(data.list)) return [];
        return data.list.map((item: any) => ({
          id: item.mail_id,
          from: item.mail_from,
          to: item.mail_to,
          subject: item.mail_subject || 'No Subject',
          body: item.mail_excerpt || '',
          htmlBody: item.mail_body,
          textBody: item.mail_excerpt,
          receivedAt: new Date(item.mail_timestamp * 1000),
          attachments: [],
          isRead: item.mail_read === '1',
        }));
      },
    },
  },
  'mailinator': {
    endpoints: {
      domains: '/domains',
      generate: '/inboxes/{inbox}',
      inbox: '/inboxes/{inbox}',
    },
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY', // This would need to be configured
    },
    transformers: {
      domains: (data: any): EmailDomain[] => {
        return [{ domain: 'mailinator.com', isActive: true }];
      },
      inbox: (data: any): EmailMessage[] => {
        if (!data.msgs) return [];
        return data.msgs.map((item: any) => ({
          id: item.id,
          from: item.from,
          to: item.to,
          subject: item.subject || 'No Subject',
          body: item.text || '',
          htmlBody: item.html,
          textBody: item.text,
          receivedAt: new Date(item.time),
          attachments: [],
          isRead: false,
        }));
      },
    },
  },
  'maildrop': {
    endpoints: {
      domains: '/domains',
      generate: '/inbox/{inbox}',
      inbox: '/inbox/{inbox}',
    },
    transformers: {
      domains: (data: any): EmailDomain[] => {
        return [{ domain: 'maildrop.cc', isActive: true }];
      },
      inbox: (data: any): EmailMessage[] => {
        if (!Array.isArray(data)) return [];
        return data.map((item: any) => ({
          id: item.id || Math.random().toString(),
          from: item.from,
          to: item.to,
          subject: item.subject || 'No Subject',
          body: item.body || '',
          htmlBody: item.html,
          textBody: item.text,
          receivedAt: new Date(item.date),
          attachments: [],
          isRead: false,
        }));
      },
    },
  },
};

export function getProvider(id: string): TempEmailProvider | undefined {
  return TEMP_EMAIL_PROVIDERS.find(p => p.id === id);
}

export function getProviderConfig(id: string) {
  return PROVIDER_CONFIGS[id];
}

export function getActiveProviders(): TempEmailProvider[] {
  return TEMP_EMAIL_PROVIDERS.filter(p => p.isActive);
}