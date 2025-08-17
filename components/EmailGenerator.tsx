'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Copy, RefreshCw, Mail, AlertCircle } from 'lucide-react';
import { TempEmailProvider, EmailDomain, TempEmail } from '@/lib/types';
import { copyToClipboard, generateRandomUsername } from '@/lib/utils';
import toast from 'react-hot-toast';

interface EmailGeneratorProps {
  onEmailGenerated: (email: TempEmail) => void;
}

export default function EmailGenerator({ onEmailGenerated }: EmailGeneratorProps) {
  const [providers, setProviders] = useState<TempEmailProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<TempEmailProvider | null>(null);
  const [domains, setDomains] = useState<EmailDomain[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<EmailDomain | null>(null);
  const [customUsername, setCustomUsername] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState<TempEmail | null>(null);
  const [loading, setLoading] = useState(false);
  const [domainsLoading, setDomainsLoading] = useState(false);

  // Load providers on component mount
  useEffect(() => {
    loadProviders();
  }, []);

  // Load domains when provider changes
  useEffect(() => {
    if (selectedProvider) {
      loadDomains(selectedProvider.id);
    }
  }, [selectedProvider]);

  const loadProviders = async () => {
    try {
      const response = await fetch('/api/providers');
      const result = await response.json();
      
      if (result.success) {
        setProviders(result.data);
        console.log('✅ Loaded providers:', result.data.length);
      } else {
        toast.error('Failed to load providers');
        console.error('❌ Failed to load providers:', result.error);
      }
    } catch (error) {
      toast.error('Error loading providers');
      console.error('❌ Error loading providers:', error);
    }
  };

  const loadDomains = async (providerId: string) => {
    setDomainsLoading(true);
    try {
      const response = await fetch(`/api/domains?provider=${providerId}`);
      const result = await response.json();
      
      if (result.success) {
        setDomains(result.data);
        setSelectedDomain(result.data[0] || null);
        console.log('✅ Loaded domains for', providerId, ':', result.data.length);
      } else {
        toast.error(`Failed to load domains for ${selectedProvider?.name}`);
        console.error('❌ Failed to load domains:', result.error);
        setDomains([]);
        setSelectedDomain(null);
      }
    } catch (error) {
      toast.error('Error loading domains');
      console.error('❌ Error loading domains:', error);
      setDomains([]);
      setSelectedDomain(null);
    } finally {
      setDomainsLoading(false);
    }
  };

  const generateEmail = async () => {
    if (!selectedProvider || !selectedDomain) {
      toast.error('Please select a provider and domain');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: selectedProvider.id,
          domain: selectedDomain.domain,
          username: customUsername || undefined,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setGeneratedEmail(result.data);
        onEmailGenerated(result.data);
        toast.success('✅ Email generated successfully!');
        console.log('✅ Generated email:', result.data);
      } else {
        toast.error(`Failed to generate email: ${result.error}`);
        console.error('❌ Failed to generate email:', result.error);
      }
    } catch (error) {
      toast.error('Error generating email');
      console.error('❌ Error generating email:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!generatedEmail) return;
    
    const success = await copyToClipboard(generatedEmail.address);
    if (success) {
      toast.success('📋 Email copied to clipboard!');
    } else {
      toast.error('Failed to copy email');
    }
  };

  const generateRandomEmail = () => {
    const username = generateRandomUsername();
    setCustomUsername(username);
  };

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center space-x-2">
        <Mail className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold">Generate Temporary Email</h2>
      </div>

      {/* Provider Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Select Provider</label>
        <div className="relative">
          <select
            className="select w-full"
            value={selectedProvider?.id || ''}
            onChange={(e) => {
              const provider = providers.find(p => p.id === e.target.value);
              setSelectedProvider(provider || null);
              setGeneratedEmail(null);
            }}
          >
            <option value="">Choose a temp email provider...</option>
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name} {!provider.isActive && '(Inactive)'}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Domain Selection */}
      {selectedProvider && (
        <div className="space-y-2 fade-in">
          <label className="block text-sm font-medium">Select Domain</label>
          <div className="relative">
            {domainsLoading ? (
              <div className="select w-full flex items-center justify-center">
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                <span className="loading-dots">Loading domains</span>
              </div>
            ) : (
              <>
                <select
                  className="select w-full"
                  value={selectedDomain?.domain || ''}
                  onChange={(e) => {
                    const domain = domains.find(d => d.domain === e.target.value);
                    setSelectedDomain(domain || null);
                    setGeneratedEmail(null);
                  }}
                  disabled={domains.length === 0}
                >
                  <option value="">Choose a domain...</option>
                  {domains.map((domain) => (
                    <option key={domain.domain} value={domain.domain}>
                      {domain.domain}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              </>
            )}
          </div>
          {domains.length === 0 && !domainsLoading && (
            <div className="flex items-center space-x-2 text-amber-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>No domains available for this provider</span>
            </div>
          )}
        </div>
      )}

      {/* Username Input */}
      {selectedProvider?.features.customUsername && selectedDomain && (
        <div className="space-y-2 fade-in">
          <label className="block text-sm font-medium">Custom Username (Optional)</label>
          <div className="flex space-x-2">
            <input
              type="text"
              className="input flex-1"
              placeholder="Enter username or leave empty for random"
              value={customUsername}
              onChange={(e) => setCustomUsername(e.target.value)}
            />
            <button
              type="button"
              className="btn-outline"
              onClick={generateRandomEmail}
              title="Generate random username"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Generate Button */}
      {selectedProvider && selectedDomain && (
        <div className="fade-in">
          <button
            className="btn-primary w-full"
            onClick={generateEmail}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                <span className="loading-dots">Generating</span>
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Generate Email
              </>
            )}
          </button>
        </div>
      )}

      {/* Generated Email Display */}
      {generatedEmail && (
        <div className="card p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 fade-in">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                Generated Email Address:
              </p>
              <p className="text-lg font-mono font-bold text-green-800 dark:text-green-200 break-all">
                {generatedEmail.address}
              </p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                Provider: {selectedProvider?.name} • Created: {new Date(generatedEmail.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <button
              className="btn-outline text-green-700 border-green-300 hover:bg-green-100 dark:text-green-300 dark:border-green-700 dark:hover:bg-green-900/30"
              onClick={handleCopyEmail}
              title="Copy to clipboard"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Provider Features Info */}
      {selectedProvider && (
        <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 fade-in">
          <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
            {selectedProvider.name} Features:
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${selectedProvider.features.customUsername ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-blue-700 dark:text-blue-300">Custom Username</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${selectedProvider.features.domainSelection ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-blue-700 dark:text-blue-300">Domain Selection</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${selectedProvider.features.attachments ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-blue-700 dark:text-blue-300">Attachments</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${selectedProvider.features.htmlContent ? 'bg-green-500' : 'bg-red-500'}`}></span>
              <span className="text-blue-700 dark:text-blue-300">HTML Content</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}