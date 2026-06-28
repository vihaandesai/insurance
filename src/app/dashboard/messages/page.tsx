'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Paperclip, Send, CheckCheck, Phone, MoreVertical, Circle, FileText, ChevronLeft, MessageSquare } from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function MessagesPage() {
  const { conversations, sendMessage, role } = useApp();
  const [activeId, setActiveId] = useState(conversations[0]?.id || '');
  const [messageText, setMessageText] = useState('');
  const [search, setSearch] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const active = conversations.find(c => c.id === activeId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages.length]);

  const handleSend = () => {
    if (!messageText.trim() || !activeId) return;
    sendMessage(activeId, messageText);
    setMessageText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeId) {
      const sizeStr = Math.round(file.size / 1024) + 'KB';
      sendMessage(activeId, 'Shared a file: ' + file.name + ' (' + sizeStr + ')', file.name);
    }
  };

  const otherPerson = (conv: any) => {
    if (!conv) return { name: '', avatar: '' };
    if (role === 'client') {
      return { name: conv.agentName || '', avatar: conv.agentAvatar || '' };
    }
    return { name: conv.clientName || '', avatar: conv.clientAvatar || '' };
  };

  const unreadForRole = (conv: any) => {
    if (!conv) return 0;
    if (role === 'client') return conv.unreadClient || 0;
    return conv.unreadAgent || 0;
  };

  const q = search.toLowerCase();
  const filtered = conversations.filter(c => {
    const other = otherPerson(c);
    return other.name.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q);
  });

  const other = active ? otherPerson(active) : null;

  return (
    <div style={{ height: 'calc(100vh - 7rem)' }} className="flex lg:gap-6">
      {/* Conversations list */}
      <div className={cn(
        'w-full lg:w-80 shrink-0 glass-card rounded-2xl flex flex-col overflow-hidden',
        showMobileChat && 'hidden lg:flex'
      )}>
        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800">
          <h2 className="font-semibold text-lg mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm transition"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm p-8 text-center">
              <MessageSquare className="w-10 h-10 mb-3 opacity-50" />
              No conversations yet.
            </div>
          )}
          {filtered.map(conv => {
            const other = otherPerson(conv);
            const unread = unreadForRole(conv);
            return (
              <button
                key={conv.id}
                onClick={() => { setActiveId(conv.id); setShowMobileChat(true); }}
                className={cn(
                  'w-full flex items-start gap-3 p-4 border-b border-neutral-50 dark:border-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition text-left',
                  activeId === conv.id && 'bg-brand-blue/5'
                )}
              >
                <div className="relative shrink-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-blue to-brand-blue-light text-white flex items-center justify-center text-sm font-bold">
                    {other.avatar}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{other.name}</div>
                  <div className="text-xs text-neutral-500 truncate">{conv.lastMessage}</div>
                  <div className="text-xs text-neutral-400 mt-0.5">{conv.lastTimestamp}</div>
                </div>
                {unread > 0 && (
                  <span className="bg-brand-blue text-white text-xs px-1.5 py-0.5 rounded-full font-semibold shrink-0">
                    {unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat window */}
      <div className={cn(
        'flex-1 glass-card rounded-2xl flex flex-col overflow-hidden',
        !showMobileChat && 'hidden lg:flex'
      )}>
        {active && other && (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowMobileChat(false)}
                  className="lg:hidden p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-blue to-brand-blue-light text-white flex items-center justify-center text-sm font-bold">
                    {other.avatar}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-slate-900" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{other.name}</div>
                  <div className="text-xs text-green-600 flex items-center gap-1">
                    <Circle className="w-2 h-2 fill-current" /> Online
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  <Phone className="w-4 h-4 text-neutral-400" />
                </button>
                <button className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                  <MoreVertical className="w-4 h-4 text-neutral-400" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50/50 dark:bg-slate-950/30">
              {active.messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-4">
                    <MessageSquare className="w-7 h-7" />
                  </div>
                  No messages yet. Say hello!
                </div>
              )}
              {active.messages.map(msg => {
                const isMine = msg.sender === role;
                const senderName = msg.sender === 'client' ? active.clientName : active.agentName;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn('flex', isMine ? 'justify-end' : 'justify-start')}
                  >
                    <div className={cn(
                      'max-w-[75%] rounded-2xl p-3',
                      isMine
                        ? 'bg-brand-blue text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-800 border border-neutral-200 dark:border-neutral-700 rounded-bl-sm'
                    )}>
                      {!isMine && (
                        <div className="text-xs font-semibold text-brand-blue mb-1">{senderName}</div>
                      )}
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      {msg.fileName && (
                        <div className={cn(
                          'mt-2 flex items-center gap-2 p-2 rounded-lg',
                          isMine ? 'bg-white/10' : 'bg-neutral-100 dark:bg-neutral-700/50'
                        )}>
                          <FileText className="w-4 h-4 shrink-0" />
                          <div className="text-xs font-medium truncate">{msg.fileName}</div>
                        </div>
                      )}
                      <div className={cn(
                        'flex items-center gap-1 mt-1 text-xs',
                        isMine ? 'text-white/60 justify-end' : 'text-neutral-400'
                      )}>
                        {msg.timestamp}
                        {isMine && <CheckCheck className="w-3 h-3" />}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                >
                  <Paperclip className="w-4 h-4 text-neutral-400" />
                </button>
                <input
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={'Message ' + other.name + '...'}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm transition"
                />
                <button
                  onClick={handleSend}
                  disabled={!messageText.trim()}
                  className="p-2.5 rounded-xl bg-brand-blue text-white hover:bg-brand-blue-dark disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right panel — Case info */}
      <div className="w-72 shrink-0 glass-card rounded-2xl p-5 overflow-y-auto hidden xl:block">
        {active && other && (
          <>
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-blue to-brand-blue-light text-white flex items-center justify-center text-2xl font-bold mx-auto mb-3">
                {other.avatar}
              </div>
              <div className="font-semibold">{other.name}</div>
              <div className="text-xs text-neutral-500 mt-0.5">
                {role === 'client' ? 'Your Insurance Agent' : 'Client'}
              </div>
            </div>

            <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-blue/10 text-brand-blue text-sm font-medium hover:bg-brand-blue/20 transition mb-4">
              <Phone className="w-4 h-4" /> Call
            </button>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Case Information</div>
                <div className="space-y-2 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/30">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Insurance</span>
                    <span className="font-medium">Motor</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Status</span>
                    <span className="font-medium text-green-600">Active</span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30">
                <div className="text-xs text-amber-700 dark:text-amber-400">
                  <strong>Demo Tip:</strong> Use the profile menu (top-right) to switch between Client and Agent roles. Messages you send as one role appear when you switch to the other.
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}