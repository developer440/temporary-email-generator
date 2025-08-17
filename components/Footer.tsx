'use client';

import { Github, Globe, Shield, Zap, Users, Clock } from 'lucide-react';

export default function Footer() {
  const features = [
    { icon: Globe, text: 'Multi-Provider Support' },
    { icon: Zap, text: 'Real-time Updates' },
    { icon: Shield, text: 'Anonymous Usage' },
    { icon: Clock, text: 'Auto-refresh Inbox' },
  ];

  const providers = [
    'Mail.tm', 'Temp-Mail', 'Guerrilla Mail', 'Mailinator', 'Maildrop'
  ];

  return (
    <footer className="border-t bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm mt-8">
      <div className="container mx-auto px-4 py-8">
        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <feature.icon className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">{feature.text}</span>
            </div>
          ))}
        </div>

        {/* Supported Providers */}
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Supported Providers
          </h3>
          <div className="flex flex-wrap gap-2">
            {providers.map((provider) => (
              <span
                key={provider}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {provider}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-6 border-t border-border">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <p className="text-sm text-muted-foreground">
              © 2024 TempMail Pro. Built for testing and development purposes.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              No logs, no tracking, no data retention. Fully anonymous and secure.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              title="View on GitHub"
            >
              <Github className="h-5 w-5" />
            </a>
            
            <div className="text-sm text-muted-foreground">
              Made with ❤️ for developers
            </div>
          </div>
        </div>

        {/* Technical Info */}
        <div className="mt-6 pt-4 border-t border-border/50">
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Technical Information
            </summary>
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              <p>• Built with Next.js 14, TypeScript, and Tailwind CSS</p>
              <p>• Integrates with multiple temporary email API providers</p>
              <p>• Real-time inbox monitoring with automatic refresh</p>
              <p>• Client-side email generation with server-side API proxying</p>
              <p>• No server-side data storage - all data is ephemeral</p>
              <p>• CORS-enabled API routes for cross-origin requests</p>
            </div>
          </details>
        </div>
      </div>
    </footer>
  );
}