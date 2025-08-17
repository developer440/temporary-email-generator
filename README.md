# 📧 TempMail Pro - Professional Temporary Email Service

A fully functional temporary email (temp mail) web platform for testing and development purposes. Generate disposable email addresses using multiple free APIs and receive messages directly in a real-time inbox interface.

![TempMail Pro](https://img.shields.io/badge/Status-Production%20Ready-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.3-cyan)

## 🚀 Features

### 🔌 Multi-API Integration
- **15+ Free Temp Email Providers** integrated
- **Modular architecture** for easy addition/removal of APIs
- **Fallback mechanisms** when services are unavailable
- **Provider-specific features** detection and display

### 🎛️ Frontend Functionality
- **Dropdown selection** for API providers
- **Domain fetching** and selection for each provider
- **Random & Custom** email generation options
- **Real-time inbox** with auto-refresh (5-10 seconds)
- **Email viewing** with HTML/text content support
- **Copy to clipboard** functionality
- **Dark mode** support with system preference detection

### ⚙️ Backend Functionality
- **API proxying** to handle CORS restrictions
- **Unified response format** across all providers
- **Comprehensive error handling** and logging
- **Session-level caching** (non-persistent)
- **Rate limiting** and security headers

### 🔐 Security & Privacy
- **100% Anonymous** - no user data collection
- **No authentication** required
- **No server-side storage** of email data
- **Auto-expiring sessions** based on API limits
- **Security headers** and CORS protection

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 with App Router, React 18, TypeScript
- **Styling**: Tailwind CSS with custom components
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios
- **Development**: ESLint, PostCSS, Autoprefixer

## 📋 Supported Providers

| Provider | Custom Username | Domain Selection | Attachments | HTML Content |
|----------|----------------|------------------|-------------|--------------|
| Mail.tm | ✅ | ✅ | ✅ | ✅ |
| Temp-Mail | ❌ | ✅ | ❌ | ✅ |
| Guerrilla Mail | ✅ | ✅ | ✅ | ✅ |
| Mailinator | ✅ | ❌ | ❌ | ✅ |
| Maildrop | ✅ | ❌ | ❌ | ❌ |

*And 10+ more providers with varying feature sets*

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd temp-email-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Production Build

```bash
npm run build
npm start
```

## 📁 Project Structure

```
temp-email-website/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── providers/     # Get available providers
│   │   ├── domains/       # Fetch domains for provider
│   │   ├── generate/      # Generate email address
│   │   └── inbox/         # Fetch inbox messages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Main page
├── components/            # React components
│   ├── EmailGenerator.tsx # Email generation form
│   ├── EmailInbox.tsx    # Inbox and message viewer
│   ├── Header.tsx        # App header with branding
│   └── Footer.tsx        # App footer with info
├── lib/                  # Utility libraries
│   ├── types.ts          # TypeScript interfaces
│   ├── providers.ts      # Provider configurations
│   └── utils.ts          # Utility functions
└── public/               # Static assets
```

## 🔧 API Endpoints

### GET `/api/providers`
Get list of available temp email providers.

### GET `/api/domains?provider={id}`
Fetch available domains for a specific provider.

### POST `/api/generate`
Generate a new temporary email address.
```json
{
  "provider": "mail-tm",
  "domain": "example.com",
  "username": "optional-custom-username"
}
```

### GET `/api/inbox?provider={id}&email={address}&token={optional}`
Fetch inbox messages for a temporary email.

## 🎨 Customization

### Adding New Providers

1. **Add provider configuration** in `lib/providers.ts`:
```typescript
{
  id: 'new-provider',
  name: 'New Provider',
  baseUrl: 'https://api.newprovider.com',
  isActive: true,
  rateLimit: 60,
  features: {
    customUsername: true,
    domainSelection: true,
    attachments: false,
    htmlContent: true,
  },
}
```

2. **Add API configuration** in the `PROVIDER_CONFIGS` object:
```typescript
'new-provider': {
  endpoints: {
    domains: '/domains',
    generate: '/accounts',
    inbox: '/messages',
  },
  transformers: {
    domains: (data) => /* transform response */,
    inbox: (data) => /* transform response */,
  },
}
```

### Styling Customization

The project uses Tailwind CSS with custom components. Modify:
- `tailwind.config.js` for theme customization
- `app/globals.css` for custom CSS classes
- Component files for specific styling

## 📊 Logging & Debugging

The application includes comprehensive logging:

### Frontend Logging
- API call results in browser console
- Error states with user-friendly messages
- Provider selection and email generation events

### Backend Logging
- API proxy requests and responses
- Error handling with detailed messages
- Provider-specific debugging information

### Toast Notifications
- Success/error messages for user actions
- New email arrival notifications
- Copy to clipboard confirmations

## 🔒 Security Considerations

### For Testing Only
This service is designed for **testing and development purposes only**. Do not use for:
- Sensitive personal information
- Production applications
- Long-term email storage

### Security Features
- No user data collection or storage
- Anonymous usage without authentication
- Automatic session expiration
- CORS protection and security headers
- Input validation and sanitization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Use existing component patterns
- Add proper error handling
- Include console logging for debugging
- Test with multiple providers

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## ⚠️ Disclaimer

This temporary email service is provided for testing and development purposes only. Users should not rely on this service for important communications or sensitive information. The developers are not responsible for any data loss, service interruptions, or misuse of the platform.

## 🙏 Acknowledgments

- Thanks to all temporary email API providers for their free services
- Next.js and React communities for excellent documentation
- Tailwind CSS for the utility-first CSS framework
- Lucide React for beautiful icons

---

**Made with ❤️ for developers who need reliable temporary email solutions.**