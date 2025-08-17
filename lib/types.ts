export interface TempEmailProvider {
  id: string;
  name: string;
  baseUrl: string;
  isActive: boolean;
  rateLimit?: number; // requests per minute
  features: {
    customUsername: boolean;
    domainSelection: boolean;
    attachments: boolean;
    htmlContent: boolean;
  };
}

export interface EmailDomain {
  domain: string;
  isActive: boolean;
}

export interface TempEmail {
  address: string;
  username: string;
  domain: string;
  token?: string;
  expiresAt?: Date;
  createdAt: Date;
  providerId: string;
}

export interface EmailMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  htmlBody?: string;
  textBody?: string;
  receivedAt: Date;
  attachments?: EmailAttachment[];
  isRead: boolean;
}

export interface EmailAttachment {
  filename: string;
  contentType: string;
  size: number;
  downloadUrl?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  provider: string;
}

export interface InboxResponse {
  messages: EmailMessage[];
  total: number;
  hasMore: boolean;
}

export interface ProviderConfig {
  [key: string]: {
    endpoints: {
      domains: string;
      generate: string;
      inbox: string;
      message?: string;
    };
    headers?: Record<string, string>;
    transformers: {
      domains: (data: any) => EmailDomain[];
      inbox: (data: any) => EmailMessage[];
      message?: (data: any) => EmailMessage;
    };
  };
}

export interface RateLimitInfo {
  remaining: number;
  resetTime: Date;
  limit: number;
}