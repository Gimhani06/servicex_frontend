import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

interface Conversation {
  id: string;
  participantIds?: string[];
  participantName?: string;
  listingId?: string;
  listingTitle?: string;
  lastMessagePreview?: string;
  lastMessage?: string;
  updatedAt?: string;
  createdAt?: string;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

interface LocalAttachment {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

interface LocationState {
  conversationId?: string;
}

type InboxFilter = 'ALL' | 'ACTIVE';

const QUICK_REPLIES = [
  'Is this still available?',
  'When are you available?',
  'Thank you for the quick reply!',
];

const ATTACHMENTS_STORAGE_KEY = 'servicex_message_attachments';
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const loadStoredAttachments = (): Record<string, LocalAttachment> => {
  try {
    const raw = localStorage.getItem(ATTACHMENTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const Messages: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as LocationState | null) || {};

  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(state.conversationId || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('ALL');
  const [showTemplates, setShowTemplates] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<LocalAttachment | null>(null);
  const [attachmentsMap, setAttachmentsMap] = useState<Record<string, LocalAttachment>>(() =>
    loadStoredAttachments()
  );
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const [meResult, convResult] = await Promise.allSettled([
          api.get('/api/users/me'),
          api.get('/api/conversations'),
        ]);

        if (meResult.status === 'fulfilled' && meResult.value.data?.id) {
          setCurrentUserId(meResult.value.data.id);
        }

        if (convResult.status === 'fulfilled') {
          const data = convResult.value.data;
          const list: Conversation[] = Array.isArray(data) ? data : data?.content || [];
          setConversations(list);

          if (state.conversationId && list.some((c) => c.id === state.conversationId)) {
            setSelectedId(state.conversationId);
          } else if (list.length > 0 && !selectedId) {
            setSelectedId(list[0].id);
          }
        } else if (axios.isAxiosError(convResult.reason)) {
          setError(
            convResult.reason.response?.data?.message || 'Unable to load conversations.'
          );
        } else {
          setError('Unable to load conversations.');
        }
      } finally {
        setLoadingConvs(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.conversationId]);

  useEffect(() => {
    if (!selectedId) return;

    const loadMessages = async () => {
      setLoadingMsgs(true);
      setError('');
      try {
        const res = await api.get(`/api/conversations/${selectedId}/messages`);
        const list: Message[] = Array.isArray(res.data) ? res.data : [];
        setMessages(list);

        api.patch(`/api/conversations/${selectedId}/read`).catch(() => {});
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || 'Unable to load messages.');
        } else {
          setError('Unable to load messages.');
        }
      } finally {
        setLoadingMsgs(false);
      }
    };

    loadMessages();
  }, [selectedId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File is too large. Please select a file smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setError('');
      setPendingAttachment({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl: String(reader.result || ''),
      });
    };
    reader.onerror = () => {
      setError('Failed to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newMessage.trim();
    if (!selectedId || (!trimmed && !pendingAttachment) || sending) return;

    const payloadContent =
      trimmed && pendingAttachment
        ? `${trimmed}\n[Attachment: ${pendingAttachment.name}]`
        : trimmed || `[Attachment: ${pendingAttachment?.name}]`;

    setSending(true);
    setError('');
    try {
      const res = await api.post(`/api/conversations/${selectedId}/messages`, {
        content: payloadContent.slice(0, 2000),
      });
      const saved: Message = res.data;

      if (pendingAttachment && saved?.id) {
        const updated = { ...attachmentsMap, [saved.id]: pendingAttachment };
        setAttachmentsMap(updated);
        try {
          localStorage.setItem(ATTACHMENTS_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          setError('Message sent, but browser storage is full for saving the file preview.');
        }
      }

      setMessages((prev) => [...prev, saved]);
      setNewMessage('');
      setPendingAttachment(null);
      setShowTemplates(false);

      const preview =
        payloadContent.length > 100
          ? `${payloadContent.slice(0, 100)}...`
          : payloadContent;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedId
            ? { ...c, lastMessagePreview: preview, updatedAt: saved.createdAt }
            : c
        )
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to send message.');
      } else {
        setError('Failed to send message.');
      }
    } finally {
      setSending(false);
    }
  };

  const getConversationTitle = (c: Conversation) => {
    if (c.participantName) return c.participantName;
    if (c.participantIds && c.participantIds.length > 0) {
      const other = c.participantIds.find((pid) => pid !== currentUserId) || c.participantIds[0];
      return `User ${other.slice(0, 8)}...`;
    }
    return `Conversation ${c.id.slice(0, 8)}...`;
  };

  const getInitials = (label: string) => {
    const clean = label.replace(/^User\s+/i, '').trim();
    return clean.slice(0, 2).toUpperCase();
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatCardDate = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString([], {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const renderAttachment = (att: LocalAttachment) => {
    if (att.type.startsWith('image/')) {
      return (
        <a
          href={att.dataUrl}
          download={att.name}
          style={styles.attachmentImageLink}
          title={`Download ${att.name}`}
        >
          <img src={att.dataUrl} alt={att.name} style={styles.attachmentImage} />
          <span style={styles.attachmentCaption}>{att.name}</span>
        </a>
      );
    }

    return (
      <a href={att.dataUrl} download={att.name} style={styles.attachmentFileCard}>
        <span>📎</span>
        <div style={{ minWidth: 0 }}>
          <div style={styles.attachmentFileName}>{att.name}</div>
          <div style={styles.attachmentFileSize}>{formatFileSize(att.size)}</div>
        </div>
      </a>
    );
  };

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (inboxFilter === 'ACTIVE' && !(c.lastMessagePreview || c.lastMessage)) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const title = getConversationTitle(c).toLowerCase();
      const preview = (c.lastMessagePreview || c.lastMessage || '').toLowerCase();
      const listing = (c.listingTitle || '').toLowerCase();
      return title.includes(q) || preview.includes(q) || listing.includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, searchQuery, inboxFilter, currentUserId]);

  const activeConversation = conversations.find((c) => c.id === selectedId) || null;
  const activeCount = conversations.filter((c) => c.lastMessagePreview || c.lastMessage).length;
  const canSend = !sending && (newMessage.trim().length > 0 || pendingAttachment !== null);

  return (
    <div style={styles.pageBg}>
      {error && <div style={styles.errorBanner}>{error}</div>}

      <div style={styles.appShell}>
        {/* Left Sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.brandRow}>
            <div style={styles.brandMark}>S</div>
            <span style={styles.brandText}>ServiceX</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            style={styles.browseBtn}
          >
            Browse Listings
          </button>

          <div style={styles.navSectionLabel}>Messages</div>
          <div style={styles.navActivePill}>
            <span>Inbox</span>
            <span style={styles.badgeActive}>{conversations.length}</span>
          </div>

          <button
            type="button"
            onClick={() => setInboxFilter('ALL')}
            style={{
              ...styles.navSubItem,
              color: inboxFilter === 'ALL' ? '#1D4ED8' : '#475569',
              fontWeight: inboxFilter === 'ALL' ? 600 : 500,
            }}
          >
            <span>All Chats</span>
            <span style={styles.badgeMuted}>{conversations.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setInboxFilter('ACTIVE')}
            style={{
              ...styles.navSubItem,
              color: inboxFilter === 'ACTIVE' ? '#1D4ED8' : '#475569',
              fontWeight: inboxFilter === 'ACTIVE' ? 600 : 500,
            }}
          >
            <span>Active Threads</span>
            <span style={styles.badgeMuted}>{activeCount}</span>
          </button>

          <div style={styles.sidebarFooter}>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              style={styles.footerLink}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile')}
              style={styles.footerLink}
            >
              Profile
            </button>
          </div>
        </aside>

        {/* Middle Conversation List */}
        <section style={styles.listPane}>
          <div style={styles.listHeader}>
            <h3 style={styles.listTitle}>
              {inboxFilter === 'ALL' ? 'Inbox' : 'Active Threads'}
            </h3>
            <span style={styles.filterTag}>Filter</span>
          </div>

          <div style={styles.searchRow}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user or message..."
              style={styles.searchInput}
            />
          </div>

          <div style={styles.convScroll}>
            {loadingConvs ? (
              <p style={styles.emptyText}>Loading conversations...</p>
            ) : filteredConversations.length === 0 ? (
              <div style={styles.emptyBox}>
                <p style={styles.emptyText}>No conversations found.</p>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  style={styles.emptyActionBtn}
                >
                  Browse Listings
                </button>
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = selectedId === c.id;
                const title = getConversationTitle(c);
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    style={{
                      ...styles.convCard,
                      backgroundColor: isSelected ? '#EEF4FF' : '#FFFFFF',
                      borderColor: isSelected ? '#BFDBFE' : '#E5E7EB',
                    }}
                  >
                    <div style={styles.convCardTop}>
                      <div
                        style={{
                          ...styles.avatarCircle,
                          backgroundColor: isSelected ? '#22C55E' : '#3B82F6',
                        }}
                      >
                        {getInitials(title)}
                      </div>
                      <div style={styles.convTitleWrap}>
                        <div style={styles.convName}>{title}</div>
                        {c.listingTitle && (
                          <div style={styles.convListing}>{c.listingTitle}</div>
                        )}
                      </div>
                    </div>

                    <div style={styles.convPreview}>
                      {c.lastMessagePreview || c.lastMessage || 'No messages yet — say hello!'}
                    </div>

                    <div style={styles.convMetaRow}>
                      <span style={styles.convSenderLabel}>Marketplace Chat</span>
                      <span style={styles.convDate}>
                        {formatCardDate(c.updatedAt || c.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Chat Area */}
        <main style={styles.chatPane}>
          <div style={styles.chatHeader}>
            <div>
              <div style={styles.chatHeaderTitle}>
                {activeConversation
                  ? getConversationTitle(activeConversation)
                  : 'Select a conversation'}
              </div>
              {activeConversation?.listingId && (
                <div style={styles.chatHeaderSub}>
                  Listing ID: {activeConversation.listingId.slice(0, 12)}...
                </div>
              )}
            </div>
          </div>

          <div style={styles.messagesScroll}>
            {!selectedId ? (
              <div style={styles.centerEmpty}>
                Select a conversation on the left to view messages.
              </div>
            ) : loadingMsgs ? (
              <div style={styles.centerEmpty}>Loading messages...</div>
            ) : messages.length === 0 ? (
              <div style={styles.centerEmpty}>No messages yet. Say hello!</div>
            ) : (
              <>
                <div style={styles.datePillWrap}>
                  <span style={styles.datePill}>Today</span>
                </div>

                {messages.map((m) => {
                  const isMine = currentUserId ? m.senderId === currentUserId : false;
                  const attachment = attachmentsMap[m.id];

                  if (isMine) {
                    return (
                      <div key={m.id} style={styles.outgoingCard}>
                        <div style={styles.outgoingHeader}>
                          <span style={styles.outgoingAvatar}>Y</span>
                          <span style={styles.outgoingName}>You</span>
                        </div>
                        <div style={styles.outgoingBody}>
                          <div style={styles.msgText}>{m.content}</div>
                          {attachment && renderAttachment(attachment)}
                          <div style={styles.msgTime}>
                            {formatTime(m.createdAt)}
                            {m.read ? ' • Read' : ' • Sent'}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={m.id} style={styles.incomingCard}>
                      <div style={styles.msgText}>{m.content}</div>
                      {attachment && renderAttachment(attachment)}
                      <div style={styles.msgTime}>{formatTime(m.createdAt)}</div>
                    </div>
                  );
                })}
              </>
            )}
            <div ref={bottomRef} />
          </div>

          {selectedId && (
            <div style={styles.composerOuter}>
              <form onSubmit={handleSend} style={styles.composerBox}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />

                <div style={styles.composerToolbar}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={styles.toolbarBtn}
                  >
                    📎 Attach Files
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTemplates((prev) => !prev)}
                    style={styles.toolbarBtn}
                  >
                    Reply from Template
                  </button>
                </div>

                {pendingAttachment && (
                  <div style={styles.pendingChip}>
                    <span style={styles.pendingText}>
                      📎 {pendingAttachment.name} ({formatFileSize(pendingAttachment.size)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setPendingAttachment(null)}
                      style={styles.removeChipBtn}
                      title="Remove attachment"
                    >
                      ×
                    </button>
                  </div>
                )}

                {showTemplates && (
                  <div style={styles.templatesRow}>
                    {QUICK_REPLIES.map((tpl) => (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => {
                          setNewMessage(tpl);
                          setShowTemplates(false);
                        }}
                        style={styles.templateChip}
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  rows={2}
                  maxLength={2000}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Reply..."
                  style={styles.composerInput}
                  disabled={sending}
                />

                <div style={styles.composerFooter}>
                  <span style={styles.charCount}>{newMessage.length}/2000</span>
                  <button
                    type="submit"
                    disabled={!canSend}
                    style={{
                      ...styles.sendBtn,
                      opacity: canSend ? 1 : 0.55,
                    }}
                  >
                    {sending ? 'Sending...' : 'Send ➤'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  pageBg: {
    backgroundColor: '#F3F6FA',
    minHeight: 'calc(100vh - 120px)',
    padding: '20px',
    boxSizing: 'border-box',
  },
  errorBanner: {
    maxWidth: '1240px',
    margin: '0 auto 12px',
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
  },
  appShell: {
    maxWidth: '1240px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '215px 330px 1fr',
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 8px 28px rgba(15, 23, 42, 0.06)',
    overflow: 'hidden',
    height: '640px',
  },

  /* Left Sidebar */
  sidebar: {
    borderRight: '1px solid #E5E7EB',
    padding: '18px 14px',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
    paddingLeft: '4px',
  },
  brandMark: {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: '18px',
    fontWeight: 800,
    color: '#0F172A',
    letterSpacing: '-0.3px',
  },
  browseBtn: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #93C5FD',
    backgroundColor: '#FFFFFF',
    color: '#2563EB',
    fontWeight: 600,
    fontSize: '13px',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  navSectionLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    paddingLeft: '8px',
    marginBottom: '8px',
  },
  navActivePill: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    color: '#FFFFFF',
    padding: '10px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 600,
    marginBottom: '8px',
  },
  badgeActive: {
    backgroundColor: '#FFFFFF',
    color: '#2563EB',
    fontSize: '11px',
    fontWeight: 700,
    padding: '2px 7px',
    borderRadius: '999px',
  },
  navSubItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    border: 'none',
    backgroundColor: 'transparent',
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
    textAlign: 'left',
  },
  badgeMuted: {
    backgroundColor: '#F1F5F9',
    color: '#64748B',
    fontSize: '11px',
    fontWeight: 600,
    padding: '2px 7px',
    borderRadius: '999px',
  },
  sidebarFooter: {
    marginTop: 'auto',
    borderTop: '1px solid #F1F5F9',
    paddingTop: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  footerLink: {
    textAlign: 'left',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 500,
    padding: '6px 8px',
    borderRadius: '6px',
    cursor: 'pointer',
  },

  /* Middle Conversation Pane */
  listPane: {
    borderRight: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  listHeader: {
    padding: '18px 16px 10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 700,
    color: '#1E293B',
  },
  filterTag: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#475569',
    border: '1px solid #CBD5E1',
    borderRadius: '999px',
    padding: '3px 10px',
  },
  searchRow: {
    padding: '0 16px 12px',
  },
  searchInput: {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '13px',
    boxSizing: 'border-box',
    outline: 'none',
  },
  convScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '0 12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  convCard: {
    border: '1px solid #E5E7EB',
    borderRadius: '10px',
    padding: '12px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  convCardTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '6px',
  },
  avatarCircle: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    color: '#FFFFFF',
    fontSize: '11px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  convTitleWrap: {
    minWidth: 0,
  },
  convName: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#0F172A',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  convListing: {
    fontSize: '11px',
    color: '#2563EB',
    fontWeight: 500,
  },
  convPreview: {
    fontSize: '12.5px',
    color: '#475569',
    marginBottom: '8px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  convMetaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
  },
  convSenderLabel: {
    color: '#2563EB',
    fontWeight: 600,
  },
  convDate: {
    color: '#64748B',
  },
  emptyBox: {
    textAlign: 'center',
    padding: '24px 12px',
  },
  emptyText: {
    color: '#64748B',
    fontSize: '13px',
    margin: '0 0 10px',
    textAlign: 'center',
  },
  emptyActionBtn: {
    backgroundColor: '#3B82F6',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '7px 14px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },

  /* Right Chat Pane */
  chatPane: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  chatHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatHeaderTitle: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#0F172A',
  },
  chatHeaderSub: {
    fontSize: '12px',
    color: '#64748B',
    marginTop: '2px',
  },
  messagesScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '18px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  centerEmpty: {
    margin: 'auto',
    color: '#64748B',
    fontSize: '13px',
    textAlign: 'center',
  },
  datePillWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '6px',
  },
  datePill: {
    backgroundColor: '#E2E8F0',
    color: '#475569',
    fontSize: '11px',
    fontWeight: 600,
    padding: '4px 12px',
    borderRadius: '6px',
  },
  incomingCard: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '12px 14px',
    maxWidth: '72%',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
    wordBreak: 'break-word',
  },
  outgoingCard: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFFFFF',
    border: '1px solid #BFDBFE',
    borderRadius: '10px',
    maxWidth: '72%',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(37, 99, 235, 0.08)',
    wordBreak: 'break-word',
  },
  outgoingHeader: {
    backgroundColor: '#3B82F6',
    color: '#FFFFFF',
    padding: '6px 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    fontWeight: 600,
  },
  outgoingAvatar: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#FFFFFF',
    color: '#2563EB',
    fontSize: '10px',
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outgoingName: {
    fontSize: '12px',
    fontWeight: 600,
  },
  outgoingBody: {
    padding: '10px 14px',
  },
  msgText: {
    fontSize: '14px',
    color: '#1E293B',
    lineHeight: 1.45,
    whiteSpace: 'pre-wrap',
  },
  msgTime: {
    fontSize: '11px',
    color: '#64748B',
    marginTop: '6px',
    textAlign: 'right',
  },

  /* Attachment Styles */
  attachmentImageLink: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: '8px',
    textDecoration: 'none',
  },
  attachmentImage: {
    maxWidth: '220px',
    maxHeight: '180px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    objectFit: 'cover',
  },
  attachmentCaption: {
    fontSize: '11px',
    color: '#2563EB',
  },
  attachmentFileCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '8px',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#F8FAFC',
    textDecoration: 'none',
    color: '#0F172A',
  },
  attachmentFileName: {
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '180px',
  },
  attachmentFileSize: {
    fontSize: '11px',
    color: '#64748B',
  },

  /* Bottom Composer */
  composerOuter: {
    padding: '12px 16px 16px',
    backgroundColor: '#F8FAFC',
  },
  composerBox: {
    border: '1.5px solid #60A5FA',
    borderRadius: '10px',
    backgroundColor: '#FFFFFF',
    padding: '10px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  composerToolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  toolbarBtn: {
    border: '1px solid #93C5FD',
    backgroundColor: '#EFF6FF',
    color: '#2563EB',
    borderRadius: '6px',
    padding: '4px 10px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  pendingChip: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    alignSelf: 'flex-start',
    padding: '4px 10px',
    borderRadius: '999px',
    backgroundColor: '#F1F5F9',
    border: '1px solid #CBD5E1',
    fontSize: '12px',
    color: '#334155',
  },
  pendingText: {
    maxWidth: '300px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  removeChipBtn: {
    border: 'none',
    background: 'transparent',
    color: '#DC2626',
    fontWeight: 700,
    fontSize: '14px',
    lineHeight: 1,
    cursor: 'pointer',
    padding: 0,
  },
  templatesRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  templateChip: {
    border: '1px solid #CBD5E1',
    backgroundColor: '#F8FAFC',
    color: '#334155',
    borderRadius: '999px',
    padding: '4px 10px',
    fontSize: '11.5px',
    cursor: 'pointer',
  },
  composerInput: {
    width: '100%',
    border: 'none',
    outline: 'none',
    resize: 'none',
    fontSize: '14px',
    color: '#0F172A',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  composerFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  charCount: {
    fontSize: '11px',
    color: '#94A3B8',
  },
  sendBtn: {
    backgroundColor: '#3B82F6',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 14px',
    fontSize: '12.5px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default Messages;