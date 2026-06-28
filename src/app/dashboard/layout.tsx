'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, FolderOpen, MessageSquare,
  LogOut, Search, Bell, Moon, Sun, ChevronDown,
  Car, KanbanSquare, X, Repeat, Settings, FileCheck2,
  Calendar, Brain
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

const agentNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/inquiries', label: 'Client Inquiry Data', icon: FileCheck2 },
  { href: '/dashboard/get-quotation', label: 'Get Quotation', icon: KanbanSquare },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/ai-assistant', label: 'Earnest AI', icon: Brain },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const clientNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/upload', label: 'New Application', icon: Car },
  { href: '/dashboard/documents', label: 'My Documents', icon: FolderOpen },
  { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { href: '/dashboard/quotes', label: 'Quotes', icon: KanbanSquare },
  { href: '/dashboard/calendar', label: 'Calendar', icon: Calendar },
  { href: '/dashboard/ai-assistant', label: 'Earnest AI', icon: Brain },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loggedIn, role, logout, switchRole, theme, toggleTheme, notifications, markNotifRead, conversations, userName: storedName } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);

  if (!hydrated) return null;

  if (!loggedIn) {
    router.push('/login');
    return null;
  }

  const navItems = role === 'agent' ? agentNav : clientNav;
  const unreadCount = notifications.filter(n => !n.read).length;
  const unreadMsgs = conversations.reduce((sum, c) => sum + (role === 'client' ? (c.unreadClient || 0) : (c.unreadAgent || 0)), 0);
  const totalBadge = unreadCount + unreadMsgs;
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const userName = role === 'agent' ? 'Sarah Chen' : (storedName || 'Client User');
  const userInitials = role === 'agent' ? 'SC' : (storedName || 'Client User').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <div className="dashboard-bg min-h-screen flex dash-text">
      {/* Grid overlay */}
      <div className="fixed inset-0 dash-grid-bg pointer-events-none z-0" />

      {/* Overlay backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-30" />
        )}
      </AnimatePresence>

      {/* Unified sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            className="fixed top-0 left-0 h-screen w-64 z-40 flex flex-col sidebar-gradient border-r dash-border shadow-xl">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-3 p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 z-10">
              <X className="w-4 h-4 dash-text-muted" />
            </button>
            <SidebarContent navItems={navItems} pathname={pathname} userName={userName} userInitials={userInitials}
              roleLabel={roleLabel} totalBadge={totalBadge} onNavClick={() => setSidebarOpen(false)} onLogout={handleLogout} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="h-16 sticky top-0 z-20 dash-header flex items-center justify-between px-6 gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition" title="Open menu">
              <svg className="w-5 h-5 dash-text-muted" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <img src="/logo.png" alt="Earnest Insurance" className="h-8 w-auto object-contain shrink-0" />
            <div className="relative max-w-md flex-1 hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 dash-text-muted" />
              <input placeholder="Search..." className="w-full pl-10 pr-4 py-2 rounded-lg dash-input-bg focus:border-brand-blue/40 outline-none text-sm transition placeholder-neutral-400" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition dash-text-muted">
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition dash-text-muted relative">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-brand-red rounded-full" />}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-12 w-80 rounded-xl dash-card shadow-lg overflow-hidden">
                    <div className="p-4 border-b dash-border flex items-center justify-between">
                      <span className="font-semibold text-sm dash-text">Notifications</span>
                      <span className="text-xs dash-text-muted">{unreadCount} unread</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <div className="w-12 h-12 rounded-full dash-hover flex items-center justify-center mx-auto mb-3">
                            <Bell className="w-5 h-5 dash-text-muted" />
                          </div>
                          <p className="text-sm dash-text-muted">You're all caught up — no new notifications</p>
                        </div>
                      ) : notifications.map(n => (
                        <div key={n.id} onClick={() => markNotifRead(n.id)}
                          className={cn("p-4 border-b dash-border hover:bg-black/3 dark:hover:bg-white/5 cursor-pointer transition", !n.read && "bg-brand-blue/5")}>
                          <div className="text-sm font-medium dash-text">{n.title}</div>
                          <div className="text-xs dash-text-muted mt-0.5">{n.desc}</div>
                          <div className="text-xs dash-text-muted mt-1">{n.time}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile dropdown */}
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition">
                <div className="w-8 h-8 rounded-full gradient-blue text-white flex items-center justify-center text-xs font-bold">{userInitials}</div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold dash-text">{userName}</div>
                  <div className="text-xs dash-text-muted">{roleLabel}</div>
                </div>
                <ChevronDown className="w-3 h-3 dash-text-muted hidden sm:block" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-12 w-56 rounded-xl dash-card shadow-lg overflow-hidden">
                    <div className="p-4 border-b dash-border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full gradient-blue text-white flex items-center justify-center text-sm font-bold">{userInitials}</div>
                        <div>
                          <div className="text-sm font-semibold dash-text">{userName}</div>
                          <div className="text-xs dash-text-muted">{roleLabel} account</div>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { switchRole(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-brand-blue/5 text-sm transition border-b dash-border dash-text">
                      <Repeat className="w-4 h-4 text-brand-blue" />
                      <div className="text-left flex-1">
                        <div className="font-medium">Switch to {role === 'client' ? 'Agent' : 'Client'}</div>
                        <div className="text-xs dash-text-muted">View as {role === 'client' ? 'Agent' : 'Client'}</div>
                      </div>
                    </button>
                    <Link href="/dashboard/settings" onClick={() => setProfileOpen(false)}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-black/3 dark:hover:bg-white/5 text-sm transition border-b dash-border dash-text">
                      <Settings className="w-4 h-4 dash-text-muted" />
                      <span className="font-medium">Settings</span>
                    </Link>
                    <button onClick={toggleTheme}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-black/3 dark:hover:bg-white/5 text-sm transition border-b dash-border dash-text">
                      {theme === 'light' ? <Moon className="w-4 h-4 dash-text-muted" /> : <Sun className="w-4 h-4 dash-text-muted" />}
                      <span className="font-medium">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
                    </button>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-brand-red/10 text-sm text-brand-red transition">
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({ navItems, pathname, userName, userInitials, roleLabel, totalBadge, onNavClick, onLogout }: any) {
  return (
    <>
      <div className="h-16 flex items-center gap-2 px-6 border-b dash-border shrink-0">
        <img src="/logo.png" alt="Earnest Insurance" className="h-8 w-auto object-contain" />
        <span className="font-bold text-sm tracking-tight dash-text">Earnest<span className="text-brand-blue">Insurance</span></span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {navItems.map((item: any) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={onNavClick}
              className={cn("sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
                active ? "active text-brand-blue bg-brand-blue/10" : "dash-text-muted hover:bg-black/5 dark:hover:bg-white/5 hover:dash-text")}>
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
              {item.href === '/dashboard/messages' && totalBadge > 0 && (
                <span className="ml-auto bg-brand-red text-white text-xs px-1.5 py-0.5 rounded-full">{totalBadge}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t dash-border shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full gradient-blue text-white flex items-center justify-center text-xs font-bold">{userInitials}</div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate dash-text">{userName}</div>
            <div className="text-xs dash-text-muted">{roleLabel}</div>
          </div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium dash-text-muted hover:bg-brand-red/10 hover:text-brand-red transition">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </>
  );
}