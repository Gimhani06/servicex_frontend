import React, { useState } from 'react';
import { Link } from 'react-router-dom';

type Message = {
  id: string;
  text: string;
  time: string;
  fromMe?: boolean;
};

type Thread = {
  id: string;
  name: string;
  avatarText: string;
  listingId: string;
  preview: string;
  tag: string;
  time: string;
  unread: number;
  messages: Message[];
};

const INITIAL_THREADS: Thread[] = [
  {
    id: '1',
    name: 'User 1',
    avatarText: '1',
    listingId: '6b31ea6eb6ab...',
    preview: 'Hi, is this listing still available?',
    tag: 'Marketplace Chat',
    time: '1:57 PM',
    unread: 1,
    messages: [
      { id: 'm1', text: 'hi', time: '1:55 PM' },
      { id: 'm2', text: 'bgdf', time: '1:55 PM' },
      { id: 'm3', text: 'Hi, is this listing still available?', time: '1:57 PM' },
    ],
  },
];

const Messages: React.FC = () => {
  const [threads, setThreads] = useState<Thread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState<string>('1');
  const [activeTab, setActiveTab] = useState<'inbox' | 'all' | 'active'>('inbox');
  const [search, setSearch] = useState<string>('');
  const [draft, setDraft] = useState<string>('');

  const selectedThread = threads.find((t) => t.id === selectedId) || threads[0];

  const filteredThreads = threads.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.preview.toLowerCase().includes(search.toLowerCase())
  );

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !selectedThread) return;

    const now = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newMessage: Message = {
      id: String(Date.now()),
      text,
      time: now,
      fromMe: true,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === selectedThread.id
          ? {
              ...t,
              preview: text,
              time: now,
              unread: 0,
              messages: [...t.messages, newMessage],
            }
          : t
      )
    );
    setDraft('');
  };

  const handleTemplate = () => {
    setDraft('Hi! Yes, this listing is still available. How can I help you?');
  };

  return (
    <div style={styles.page}>
      <div style={styles.layout}>
        {/* Left Sidebar */}
        <aside style={styles.sidebar}>
          <div>
            <div style={styles.brandRow}>
              <span style={styles.brandBadge}>S</span>
              <span style={styles.brandName}>ServiceX</span>
            </div>

            <Link to="/services" style={styles.browseBtn}>
              Browse Listings
            </Link>

            <div style={styles.sectionLabel}>MESSAGES</div>

            <nav style={styles.sideNav} aria-label="Message folders">
              <button
                type="button"
                onClick={() => setActiveTab('inbox')}
                style={{
                  ...styles.sideNavItem,
                  ...(activeTab === 'inbox' ? styles.sideNavItemActive : {}),
                }}
              >
                <span>Inbox</span>
                <span
                  style={{
                    ...styles.badge,
                    ...(activeTab === 'inbox' ? styles.badgeActive : {}),
                  }}
                >
                  {threads.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('all')}
                style={{
                  ...styles.sideNavItem,
                  ...(activeTab === 'all' ? styles.sideNavItemActive : {}),
                }}
              >
                <span>All Chats</span>
                <span style={styles.countText}>{threads.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('active')}
                style={{
                  ...styles.sideNavItem,
                  ...(activeTab === 'active' ? styles.sideNavItemActive : {}),
                }}
              >
                <span>Active Threads</span>
                <span style={styles.countText}>{threads.length}</span>
              </button>
            </nav>
          </div>

          <div style={styles.sidebarFooter}>
            <Link to="/dashboard" style={styles.footerLink}>
              Dashboard
            </Link>
            <Link to="/profile" style={styles.footerLink}>
              Profile
            </Link>
          </div>
        </aside>

        {/* Middle Thread List */}
        <section style={styles.inboxCard} aria-label="Inbox">
          <div style={styles.inboxHeader}>
            <h2 style={styles.inboxTitle}>Inbox</h2>
            <button type="button" style={styles.filterBtn}>
              Filter
            </button>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user or message..."
            style={styles.searchInput}
          />

          <div style={styles.threadList}>
            {filteredThreads.map((thread) => {
              const isSelected = thread.id === selectedThread?.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setSelectedId(thread.id)}
                  style={{
                    ...styles.threadItem,
                    ...(isSelected ? styles.threadItemActive : {}),
                  }}
                >
                  <div style={styles.threadTop}>
                    <span style={styles.avatar}>{thread.avatarText}</span>
                    <span style={styles.threadName}>{thread.name}</span>
                  </div>
                  <div style={styles.threadPreview}>{thread.preview}</div>
                  <div style={styles.threadMeta}>
                    <span style={styles.threadTag}>{thread.tag}</span>
                    <span style={styles.threadTime}>{thread.time}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Chat Window */}
        <section style={styles.chatCard} aria-label="Conversation">
          {selectedThread && (
            <>
              <div style={styles.chatHeader}>
                <h2 style={styles.chatTitle}>{selectedThread.name}</h2>
                <div style={styles.listingId}>
                  Listing ID: {selectedThread.listingId}
                </div>
              </div>

              <div style={styles.messagesArea}>
                <div style={styles.datePill}>Today</div>

                <div style={styles.messagesStack}>
                  {selectedThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        ...styles.bubble,
                        ...(msg.fromMe ? styles.bubbleMe : styles.bubbleOther),
                      }}
                    >
                      <div style={styles.bubbleText}>{msg.text}</div>
                      <div
                        style={{
                          ...styles.bubbleTime,
                          color: msg.fromMe ? '#FFE4D6' : '#64748B',
                        }}
                      >
                        {msg.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.composer}>
                <div style={styles.composerTools}>
                  <button type="button" style={styles.toolBtn}>
                    Attach Files
                  </button>
                  <button
                    type="button"
                    onClick={handleTemplate}
                    style={styles.toolBtn}
                  >
                    Reply from Template
                  </button>
                </div>

                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                  placeholder="Reply..."
                  rows={3}
                  style={styles.textarea}
                />

                <div style={styles.composerFooter}>
                  <span style={styles.charCount}>{draft.length}/2000</span>
                  <button
                    type="button"
                    onClick={handleSend}
                    style={styles.sendBtn}
                  >
                    Send ➤
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: '#FAF9F6',
    padding: '22px 24px 32px',
    boxSizing: 'border-box',
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    color: '#16302B',
  },
  layout: {
    maxWidth: '1320px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '240px 330px 1fr',
    gap: '20px',
    minHeight: '640px',
  },
  sidebar: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '20px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '16px',
  },
  brandBadge: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    backgroundColor: '#16302B',
    color: '#FFFFFF',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 700,
    fontSize: '16px',
  },
  brandName: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#16302B',
  },
  browseBtn: {
    display: 'block',
    width: '100%',
    textAlign: 'center',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #F26419',
    color: '#E65100',
    backgroundColor: '#FFFFFF',
    fontSize: '13px',
    fontWeight: 600,
    textDecoration: 'none',
    boxSizing: 'border-box',
    marginBottom: '22px',
  },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.06em',
    color: '#64748B',
    textAlign: 'center',
    marginBottom: '12px',
  },
  sideNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  sideNavItem: {
    width: '100%',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#16302B',
    borderRadius: '10px',
    padding: '10px 12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  sideNavItemActive: {
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(242, 100, 25, 0.22)',
  },
  badge: {
    minWidth: '22px',
    height: '22px',
    borderRadius: '999px',
    backgroundColor: '#FCE8D9',
    color: '#E65100',
    fontSize: '12px',
    fontWeight: 700,
    display: 'grid',
    placeItems: 'center',
    padding: '0 6px',
    boxSizing: 'border-box',
  },
  badgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    color: '#FFFFFF',
  },
  countText: {
    fontSize: '13px',
    color: '#64748B',
    fontWeight: 600,
  },
  sidebarFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    paddingTop: '16px',
    borderTop: '1px solid #F1EFE9',
  },
  footerLink: {
    textDecoration: 'none',
    color: '#16302B',
    fontSize: '14px',
    fontWeight: 500,
    padding: '2px 4px',
  },
  inboxCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '20px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
  },
  inboxHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inboxTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 700,
    color: '#0F172A',
  },
  filterBtn: {
    border: '1px solid #D6D9E0',
    backgroundColor: '#FFFFFF',
    color: '#16302B',
    borderRadius: '999px',
    padding: '6px 14px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  searchInput: {
    width: '100%',
    height: '40px',
    borderRadius: '10px',
    border: '1px solid #D6D9E0',
    padding: '0 12px',
    fontSize: '13px',
    color: '#0F172A',
    backgroundColor: '#FAF9F6',
    boxSizing: 'border-box',
    outline: 'none',
  },
  threadList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  threadItem: {
    width: '100%',
    textAlign: 'left',
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '12px',
    padding: '14px',
    cursor: 'pointer',
  },
  threadItemActive: {
    border: '1.5px solid #F26419',
    backgroundColor: '#FFF9F5',
  },
  threadTop: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '6px',
  },
  avatar: {
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    backgroundColor: '#FCE8D9',
    color: '#E65100',
    fontSize: '13px',
    fontWeight: 700,
    display: 'grid',
    placeItems: 'center',
  },
  threadName: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#0F172A',
  },
  threadPreview: {
    fontSize: '13px',
    color: '#334155',
    marginBottom: '8px',
  },
  threadMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '12px',
  },
  threadTag: {
    color: '#E65100',
    fontWeight: 600,
  },
  threadTime: {
    color: '#64748B',
  },
  chatCard: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
  },
  chatHeader: {
    textAlign: 'center',
    paddingBottom: '14px',
    borderBottom: '1px solid #F1EFE9',
  },
  chatTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 700,
    color: '#0F172A',
  },
  listingId: {
    marginTop: '4px',
    fontSize: '12px',
    color: '#64748B',
  },
  messagesArea: {
    flex: 1,
    padding: '18px 4px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  datePill: {
    alignSelf: 'center',
    padding: '4px 14px',
    borderRadius: '999px',
    backgroundColor: '#F3F1EC',
    color: '#64748B',
    fontSize: '12px',
    fontWeight: 600,
  },
  messagesStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  bubble: {
    maxWidth: '72%',
    padding: '12px 16px',
    borderRadius: '12px',
    fontSize: '14px',
    lineHeight: 1.4,
  },
  bubbleOther: {
    alignSelf: 'flex-start',
    backgroundColor: '#F6F4EF',
    color: '#0F172A',
    border: '1px solid #ECEAE4',
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
  },
  bubbleText: {
    marginBottom: '6px',
  },
  bubbleTime: {
    fontSize: '11px',
    textAlign: 'right',
  },
  composer: {
    border: '1.5px solid #F26419',
    borderRadius: '12px',
    padding: '12px',
    backgroundColor: '#FFFFFF',
  },
  composerTools: {
    display: 'flex',
    gap: '8px',
    marginBottom: '10px',
    flexWrap: 'wrap',
  },
  toolBtn: {
    border: '1px solid #D6D9E0',
    backgroundColor: '#FAF9F6',
    color: '#16302B',
    borderRadius: '8px',
    padding: '6px 12px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  textarea: {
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '8px',
  },
  charCount: {
    fontSize: '12px',
    color: '#64748B',
  },
  sendBtn: {
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    padding: '8px 18px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(242, 100, 25, 0.24)',
  },
};

export default Messages;