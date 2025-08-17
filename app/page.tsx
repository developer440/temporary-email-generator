'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EmailGenerator from '@/components/EmailGenerator';
import EmailInbox from '@/components/EmailInbox';
import { TempEmail } from '@/lib/types';

export default function HomePage() {
  const [currentEmail, setCurrentEmail] = useState<TempEmail | null>(null);

  const handleEmailGenerated = (email: TempEmail) => {
    setCurrentEmail(email);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Generate Temporary Email
              <span className="text-primary block">Instantly & Anonymously</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Create disposable email addresses using multiple providers. Perfect for testing, 
              verification, and protecting your privacy. No registration required.
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Email Generator */}
            <div className="space-y-6">
              <EmailGenerator onEmailGenerated={handleEmailGenerated} />
              
              {/* Quick Stats */}
              {currentEmail && (
                <div className="card p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    📊 Session Stats
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-600 dark:text-blue-400">Provider:</span>
                      <p className="font-medium text-blue-800 dark:text-blue-200">
                        {currentEmail.providerId}
                      </p>
                    </div>
                    <div>
                      <span className="text-blue-600 dark:text-blue-400">Created:</span>
                      <p className="font-medium text-blue-800 dark:text-blue-200">
                        {new Date(currentEmail.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Email Inbox */}
            <div>
              <EmailInbox email={currentEmail} />
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-16 grid md:grid-cols-3 gap-8">
            <div className="card p-6 text-center">
              <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
              <p className="text-muted-foreground">
                Generate temporary emails in seconds with real-time inbox monitoring.
              </p>
            </div>

            <div className="card p-6 text-center">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="h-8 w-8 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">100% Anonymous</h3>
              <p className="text-muted-foreground">
                No registration, no tracking, no data storage. Your privacy is guaranteed.
              </p>
            </div>

            <div className="card p-6 text-center">
              <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="h-8 w-8 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-Provider</h3>
              <p className="text-muted-foreground">
                Choose from 15+ temporary email providers for maximum reliability.
              </p>
            </div>
          </div>

          {/* Usage Instructions */}
          <div className="mt-16 card p-8">
            <h3 className="text-2xl font-bold mb-6 text-center">How to Use TempMail Pro</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-primary/10 text-primary rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  1
                </div>
                <h4 className="font-semibold mb-2">Choose Provider</h4>
                <p className="text-sm text-muted-foreground">
                  Select from our list of reliable temporary email providers.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary/10 text-primary rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  2
                </div>
                <h4 className="font-semibold mb-2">Generate Email</h4>
                <p className="text-sm text-muted-foreground">
                  Create a disposable email address with custom or random username.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary/10 text-primary rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  3
                </div>
                <h4 className="font-semibold mb-2">Use & Monitor</h4>
                <p className="text-sm text-muted-foreground">
                  Use the email for verification and monitor the inbox in real-time.
                </p>
              </div>

              <div className="text-center">
                <div className="bg-primary/10 text-primary rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  4
                </div>
                <h4 className="font-semibold mb-2">Auto-Expires</h4>
                <p className="text-sm text-muted-foreground">
                  Email automatically expires based on provider settings. No cleanup needed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}