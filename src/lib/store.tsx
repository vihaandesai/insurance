'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Role = 'client' | 'agent';

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  category: string;
  side: string;
  uploadedAt: string;
}

export interface ExtractedData {
  [key: string]: { label: string; value: string; confidence: number }[];
}

export interface Quote {
  id: string;
  insurer: string;
  premium: number;
  coverage: string;
  vehicle: string;
  driver: string;
  createdAt: string;
  selected?: boolean;
}

export interface Application {
  id: string;
  insuranceType: string;
  status: 'draft' | 'uploaded' | 'extracted' | 'reviewed' | 'quoted';
  files: UploadedFile[];
  extractedData: ExtractedData | null;
  quotes: Quote[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: Role;
  text: string;
  timestamp: string;
  fileName?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'expiry' | 'reminder' | 'meeting' | 'payment';
  description?: string;
  policyRef?: string;
}

export interface Conversation {
  id: string;
  // Client sees agent info, agent sees client info
  clientName: string;
  clientAvatar: string;
  agentName: string;
  agentAvatar: string;
  messages: ChatMessage[];
  lastMessage: string;
  lastTimestamp: string;
  unreadClient: number;
  unreadAgent: number;
}

export interface QuotationEntry {
  insurer: string;
  coverage: string;
  premium: number;
  deductible: string;
  benefits: string;
}

export interface PolicyInfo {
  policyNumber: string;
  insurer: string;
  coverage: string;
  premium: number;
  deductible: string;
  benefits: string;
  issueDate: string;
  expiryDate: string;
  vehicle: string;
  driver: string;
}

export interface MotorQuestions {
  coverageType: 'comprehensive' | 'thirdParty' | '';
  financingStatus: string;
  financingDoc?: string;
  claimsHistory: string;
  claimsDoc?: string;
  targetPremium: string;
}

export interface PolicyDoc {
  name: string;
  size: number;
  type: string;
  dataUrl: string;
}

export interface ClientInquiry {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  role: Role;
  extractedData: ExtractedData;
  files: { name: string; size: number; type: string; category: string; side: string }[];
  createdAt: string;
  status: 'pending' | 'reviewed' | 'quoted' | 'selected' | 'issued';
  comparisonTable?: QuotationEntry[];
  collatedPdfUrl?: string;
  tocDoc?: { name: string; size: number; type: string; dataUrl: string } | null; // Table of Comparison document uploaded by agent
  clientSelection?: string; // insurer name the client selected
  policy?: PolicyInfo; // set when agent issues the policy
  policyDoc?: PolicyDoc | null; // policy document uploaded by agent at issuance
  motorQuestions?: MotorQuestions;
  insuranceCategory?: string; // e.g. 'motor', 'health', 'life', etc.
}

interface AppState {
  role: Role;
  loggedIn: boolean;
  userName: string;
  userEmail: string;
  login: (r: Role, name: string, email: string) => void;
  logout: () => void;
  switchRole: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  applications: Application[];
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;

  conversations: Conversation[];
  sendMessage: (convId: string, text: string, fileName?: string) => void;

  notifications: { id: string; title: string; desc: string; time: string; read: boolean }[];
  pushNotification: (title: string, desc: string) => void;
  markNotifRead: (id: string) => void;

  calendarEvents: CalendarEvent[];
  addCalendarEvent: (event: CalendarEvent) => void;
  removeCalendarEvent: (id: string) => void;

  inquiries: ClientInquiry[];
  addInquiry: (inquiry: ClientInquiry) => void;
  updateInquiry: (id: string, updates: Partial<ClientInquiry>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

// Versioned storage keys — bump version to force clean slate for all users
const STORAGE_VERSION = 'v3';
const sk = (key: string) => `ei_${key}_${STORAGE_VERSION}`;

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(sk(key));
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveToStorage(key: string, value: any) {
  try { localStorage.setItem(sk(key), JSON.stringify(value)); } catch {}
}

const defaultExtracted: ExtractedData = {
  'emirates-id': [
    { label: 'Full Name', value: 'Abha Atit Desai Gupta Sudhir Kamlaprasad', confidence: 98 },
    { label: 'Nationality', value: 'India', confidence: 96 },
    { label: 'Date of Birth', value: '07/02/1981', confidence: 95 },
    { label: 'ID Number', value: '784-1981-5173936-8', confidence: 97 },
    { label: 'Expiry Date', value: '19/09/2033', confidence: 94 },
    { label: 'Sex', value: 'Female', confidence: 93 },
  ],
  'driving-license': [
    { label: 'License Number', value: '1750785', confidence: 96 },
    { label: 'Issue Date', value: '11/01/2012', confidence: 93 },
    { label: 'Expiry Date', value: '11/01/2027', confidence: 92 },
    { label: 'Vehicle Categories', value: 'Light Vehicle Automatic', confidence: 91 },
    { label: 'Driver Name', value: 'Abha Atit Desai', confidence: 95 },
    { label: 'Nationality', value: 'India', confidence: 92 },
  ],
  'vehicle-registration': [
    { label: 'Plate Code', value: 'AA', confidence: 94 },
    { label: 'Plate Number', value: '29311', confidence: 93 },
    { label: 'Vehicle Type', value: 'Nissan Patrol', confidence: 92 },
    { label: 'Year', value: '2026', confidence: 95 },
    { label: 'VIN Number', value: 'JN8BY3NY3T9058013', confidence: 94 },
    { label: 'Registration Expiry', value: '19/11/2026', confidence: 91 },
    { label: 'Owner Name', value: 'PRISTINE EXCLUSIVE FZCO', confidence: 92 },
    { label: 'Vehicle Color', value: 'N/A', confidence: 0 },
    { label: 'Engine Number', value: 'VQ38 385210D', confidence: 93 },
    { label: 'Capacity', value: '8', confidence: 96 },
  ],
};

export { defaultExtracted };

// Seed conversation: client Ahmed <-> agent Sarah
const seedConversations: Conversation[] = [
  {
    id: 'conv-1',
    clientName: 'Ahmed Al Mansoori',
    clientAvatar: 'AM',
    agentName: 'Sarah Chen',
    agentAvatar: 'SC',
    lastMessage: 'Welcome to Earnest Insurance! Upload your documents to get started.',
    lastTimestamp: new Date(Date.now() - 3600000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    unreadClient: 1,
    unreadAgent: 0,
    messages: [
      { id: 'm1', sender: 'agent', text: 'Welcome to Earnest Insurance! I am Sarah Chen, your assigned insurance agent. You can upload your documents through the New Application page and I will review them and generate quotes for you.', timestamp: new Date(Date.now() - 3600000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) },
    ],
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('agent');
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [applications, setApplications] = useState<Application[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>(seedConversations);
  const [notifications, setNotifications] = useState<{ id: string; title: string; desc: string; time: string; read: boolean }[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedRole = loadFromStorage<Role>('ei_role', 'agent');
    const savedLoggedIn = loadFromStorage<boolean>('ei_loggedIn', false);
    const savedTheme = loadFromStorage<'light' | 'dark'>('ei_theme', 'light');
    const savedApps = loadFromStorage<Application[]>('ei_applications', []);
    const savedConvs = loadFromStorage<any[]>('ei_conversations', []);

    setRole(savedRole);
    setLoggedIn(savedLoggedIn);
    setTheme(savedTheme);
    setApplications(savedApps);
    setUserName(loadFromStorage<string>('ei_userName', ''));
    setUserEmail(loadFromStorage<string>('ei_userEmail', ''));

    // Validate and migrate conversations — if old format or invalid, use seeds
    if (Array.isArray(savedConvs) && savedConvs.length > 0 && savedConvs[0] && savedConvs[0].clientName && savedConvs[0].agentName) {
      setConversations(savedConvs);
    } else {
      setConversations(seedConversations);
    }

    setNotifications(loadFromStorage<any[]>('ei_notifications', []));
    setInquiries(loadFromStorage<ClientInquiry[]>('ei_inquiries', []));
    setCalendarEvents(loadFromStorage<CalendarEvent[]>('ei_calendar', (() => {
      const now = new Date();
      const expiryDate = new Date(now.getTime() + 60 * 86400000);
      const expiryISO = expiryDate.toISOString().slice(0, 10);
      const d60 = new Date(now.getTime() + 0 * 86400000).toISOString().slice(0, 10); // today = 60 days before
      const d45 = new Date(expiryDate.getTime() - 45 * 86400000).toISOString().slice(0, 10);
      const d30 = new Date(expiryDate.getTime() - 30 * 86400000).toISOString().slice(0, 10);
      return [
        { id: 'cal-policy-expiry', title: 'Motor Policy Expiry', date: expiryISO, type: 'expiry', description: 'Nissan Patrol (AA 29311) — Comprehensive policy with AIG Insurance expires. Policy: POL-2025-AIG-4412', policyRef: 'POL-2025-AIG-4412' },
        { id: 'cal-60d-reminder', title: 'Policy Renewal Reminder — 60 Days', date: d60, type: 'reminder', description: '60 days before expiry: Renewal reminder email sent to client. Policy POL-2025-AIG-4412 (Nissan Patrol) expires ' + expiryDate.toLocaleDateString('en-GB') + '.', policyRef: 'POL-2025-AIG-4412' },
        { id: 'cal-45d-email', title: 'Current Policy Email — 45 Days', date: d45, type: 'reminder', description: '45 days before expiry: Email with current policy details and renewal options sent to client.', policyRef: 'POL-2025-AIG-4412' },
        { id: 'cal-30d-benefits', title: 'Table of Benefits — 30 Days', date: d30, type: 'reminder', description: '30 days before expiry: Updated table of benefits and comparison shared with client.', policyRef: 'POL-2025-AIG-4412' },
      ];
    })()));
    setHydrated(true);

    if (savedTheme === 'dark') document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => { if (hydrated) saveToStorage('ei_role', role); }, [role, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_loggedIn', loggedIn); }, [loggedIn, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_theme', theme); }, [theme, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_userName', userName); }, [userName, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_userEmail', userEmail); }, [userEmail, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_applications', applications); }, [applications, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_conversations', conversations); }, [conversations, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_notifications', notifications); }, [notifications, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_calendar', calendarEvents); }, [calendarEvents, hydrated]);
  useEffect(() => { if (hydrated) saveToStorage('ei_inquiries', inquiries); }, [inquiries, hydrated]);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  const login = (r: Role, name: string, email: string) => {
    setRole(r);
    setUserName(name);
    setUserEmail(email);
    setLoggedIn(true);
    // Update conversation to reflect the actual logged-in client's name
    if (r === 'client' && name) {
      setConversations(prev => prev.map(c => ({
        ...c,
        clientName: name,
        clientAvatar: name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      })));
    }
  };
  const logout = () => { setLoggedIn(false); };
  const switchRole = () => { setRole(r => r === 'client' ? 'agent' : 'client'); };
  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  const addApplication = (app: Application) => setApplications(prev => [...prev, app]);

  const updateApplication = (id: string, updates: Partial<Application>) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a));
  };

  const sendMessage = (convId: string, text: string, fileName?: string) => {
    const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const msg: ChatMessage = { id: `m${Date.now()}`, sender: role, text, timestamp: now, fileName };
    setConversations(prev => prev.map(c => {
      if (c.id !== convId) return c;
      const unreadClient = role === 'agent' ? c.unreadClient + 1 : 0;
      const unreadAgent = role === 'client' ? c.unreadAgent + 1 : 0;
      return { ...c, messages: [...c.messages, msg], lastMessage: text, lastTimestamp: now, unreadClient, unreadAgent };
    }));
  };

  const pushNotification = (title: string, desc: string) => {
    setNotifications(prev => [{ id: `n${Date.now()}`, title, desc, time: 'just now', read: false }, ...prev]);
  };

  const markNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const addCalendarEvent = (event: CalendarEvent) => setCalendarEvents(prev => [...prev, event]);
  const removeCalendarEvent = (id: string) => setCalendarEvents(prev => prev.filter(e => e.id !== id));

  const addInquiry = (inquiry: ClientInquiry) => setInquiries(prev => [...prev, inquiry]);
  const updateInquiry = (id: string, updates: Partial<ClientInquiry>) => {
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  return (
    <AppContext.Provider value={{
      role, loggedIn, userName, userEmail, login, logout, switchRole,
      theme, toggleTheme,
      applications, addApplication, updateApplication,
      conversations, sendMessage,
      notifications, pushNotification, markNotifRead,
      calendarEvents, addCalendarEvent, removeCalendarEvent,
      inquiries, addInquiry, updateInquiry,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}