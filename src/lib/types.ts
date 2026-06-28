export type Role = 'client' | 'agent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  department?: string;
  status?: 'online' | 'away' | 'busy' | 'offline';
}

export interface KPIData {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  stage: LeadStage;
  insuranceType: string;
  assignedAgent?: string;
  createdAt: string;
  updatedAt: string;
  value: string;
}

export type LeadStage =
  | 'new' | 'documents' | 'extracted' | 'review'
  | 'requested' | 'generated' | 'issued' | 'closed' | 'lost';

export interface Conversation {
  id: string;
  clientName: string;
  clientAvatar: string;
  agentName: string;
  agentAvatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  pinned: boolean;
  messages: Message[];
}

export interface Message {
  id: string;
  sender: 'client' | 'agent';
  text: string;
  timestamp: string;
  read: boolean;
  attachment?: { type: string; name: string; size: string };
}

export interface ExtractedField {
  label: string;
  value: string;
  confidence: number;
  edited?: boolean;
}

export interface DocumentCategory {
  id: string;
  name: string;
  sides: { id: string; label: string; uploaded: boolean; fileName?: string; progress?: number }[];
}

export interface Quote {
  id: string;
  leadId: string;
  clientName: string;
  vehicle: string;
  insurer: string;
  premium: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  createdAt: string;
  coverage: string;
}

export interface Notification {
  id: string;
  type: 'upload' | 'message' | 'quote' | 'policy' | 'warning' | 'rejection';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

export const leadStageLabels: Record<LeadStage, string> = {
  new: 'New Lead',
  documents: 'Documents Received',
  extracted: 'Data Extracted',
  review: 'Under Review',
  requested: 'Quote Requested',
  generated: 'Quote Generated',
  issued: 'Policy Issued',
  closed: 'Closed',
  lost: 'Lost',
};

export const leadStageColors: Record<LeadStage, string> = {
  new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  documents: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  extracted: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  review: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  requested: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  generated: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  issued: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  closed: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400',
  lost: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};