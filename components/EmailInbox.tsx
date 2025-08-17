'use client';

import { useState, useEffect, useRef } from 'react';
import { RefreshCw, Inbox, Mail, MailOpen, Clock, User, X, ExternalLink, Paperclip } from 'lucide-react';
import { TempEmail, EmailMessage, InboxResponse } from '@/lib/types';
import { formatTimeAgo, truncateText, sanitizeHtml, formatFileSize } from '@/lib/utils';
import toast from 'react-hot-toast';

interface EmailInboxProps {
  email: TempEmail | null;
}

export default function EmailInbox({ email }: EmailInboxProps) {
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<EmailMessage | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (email) {
      loadInbox();
      if (autoRefresh) {
        startAutoRefresh();
      }
    } else {
      setMessages([]);
      stopAutoRefresh();
    }

    return () => stopAutoRefresh();
  }, [email, autoRefresh]);

  useEffect(() => {
    // Check for new messages and show notification
    if (messages.length > lastMessageCount && lastMessageCount > 0) {
      const newMessageCount = messages.length - lastMessageCount;
      toast.success(`📧 ${newMessageCount} new message${newMessageCount > 1 ? 's' : ''} received!`);
    }
    setLastMessageCount(messages.length);
  }, [messages.length]);

  const startAutoRefresh = () => {
    stopAutoRefresh();
    intervalRef.current = setInterval(() => {
      if (email) {
        loadInbox(false); // Silent refresh
      }
    }, 10000); // Refresh every 10 seconds
  };

  const stopAutoRefresh = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const loadInbox = async (showLoading = true) => {
    if (!email) return;

    if (showLoading) setLoading(true);
    
    try {
      const params = new URLSearchParams({
        provider: email.providerId,
        email: email.address,
      });
      
      if (email.token) {
        params.append('token', email.token);
      }

      const response = await fetch(`/api/inbox?${params}`);
      const result = await response.json();
      
      if (result.success) {
        const inboxData: InboxResponse = result.data;
        setMessages(inboxData.messages);
        
        if (showLoading) {
          console.log(`✅ Loaded ${inboxData.messages.length} messages for ${email.address}`);
        }
      } else {
        if (showLoading) {
          toast.error(`Failed to load inbox: ${result.error}`);
        }
        console.error('❌ Failed to load inbox:', result.error);
      }
    } catch (error) {
      if (showLoading) {
        toast.error('Error loading inbox');
      }
      console.error('❌ Error loading inbox:', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadInbox();
  };

  const openMessage = (message: EmailMessage) => {
    setSelectedMessage(message);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedMessage(null);
  };

  const getMessagePreview = (message: EmailMessage) => {
    const content = message.textBody || message.body || 'No content';
    return truncateText(content.replace(/\n/g, ' ').trim(), 100);
  };

  const isNewMessage = (message: EmailMessage) => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return new Date(message.receivedAt) > fiveMinutesAgo;
  };

  if (!email) {
    return (
      <div className="card p-8 text-center">
        <Inbox className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-muted-foreground mb-2">No Email Generated</h3>
        <p className="text-muted-foreground">
          Generate a temporary email address to start receiving messages.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Inbox className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">Inbox</h2>
          <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-sm font-medium">
            {messages.length}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-input"
            />
            <span>Auto-refresh</span>
          </label>
          
          <button
            className="btn-outline"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh inbox"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Email Address */}
      <div className="card p-3 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          Monitoring inbox for:
        </p>
        <p className="font-mono font-bold text-blue-800 dark:text-blue-200 break-all">
          {email.address}
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          <span className="loading-dots">Loading messages</span>
        </div>
      )}

      {/* Messages List */}
      {!loading && (
        <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No messages yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Messages will appear here when received
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`card p-4 cursor-pointer hover:bg-accent transition-colors ${
                  isNewMessage(message) ? 'pulse-new border-blue-300' : ''
                } ${!message.isRead ? 'border-l-4 border-l-primary' : ''}`}
                onClick={() => openMessage(message)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="font-medium truncate">{message.from}</span>
                      {message.attachments && message.attachments.length > 0 && (
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                      )}
                      {!message.isRead ? (
                        <Mail className="h-4 w-4 text-primary" />
                      ) : (
                        <MailOpen className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    
                    <h4 className="font-semibold text-sm mb-1 truncate">
                      {message.subject}
                    </h4>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {getMessagePreview(message)}
                    </p>
                    
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatTimeAgo(new Date(message.receivedAt))}</span>
                      {isNewMessage(message) && (
                        <span className="bg-green-500 text-white px-2 py-0.5 rounded-full text-xs">
                          New
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <ExternalLink className="h-4 w-4 text-muted-foreground ml-2 flex-shrink-0" />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Message Modal */}
      {showModal && selectedMessage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold truncate">{selectedMessage.subject}</h3>
                <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>From: {selectedMessage.from}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{new Date(selectedMessage.receivedAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <button
                className="btn-outline p-2"
                onClick={closeModal}
                title="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] custom-scrollbar">
              {/* Attachments */}
              {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
                <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-semibold mb-2 flex items-center">
                    <Paperclip className="h-4 w-4 mr-2" />
                    Attachments ({selectedMessage.attachments.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedMessage.attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-background rounded">
                        <div>
                          <span className="font-medium">{attachment.filename}</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            ({formatFileSize(attachment.size)})
                          </span>
                        </div>
                        {attachment.downloadUrl && (
                          <a
                            href={attachment.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-outline btn-sm"
                          >
                            Download
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Message Body */}
              <div className="prose prose-sm max-w-none">
                {selectedMessage.htmlBody ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(selectedMessage.htmlBody)
                    }}
                    className="message-content"
                  />
                ) : (
                  <div className="whitespace-pre-wrap font-mono text-sm bg-muted/30 p-4 rounded-lg">
                    {selectedMessage.textBody || selectedMessage.body || 'No content'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}