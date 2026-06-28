'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Send, Sparkles, User, FileText, Check, Lock, ChevronRight,
  ChevronLeft, Award, BookOpen, CheckCircle2, AlertCircle, GraduationCap,
  Zap, ClipboardList, ArrowRight, Star, Trophy, Loader2, X, Copy,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════
// INSURANCE TEMPLATES
// ═══════════════════════════════════════════════════════════════════════════

interface Template {
  id: number;
  name: string;
  target: string;
  included: string[];
  notIncluded: string[];
}

const TEMPLATES: Template[] = [
  {
    id: 1,
    name: 'Basic Motor Insurance',
    target: 'Budget-conscious customers, minimum protection.',
    included: [
      'Third-Party Liability',
      'Personal Accident Cover (Driver)',
      'Emergency Roadside Assistance (Basic)',
      'Windscreen Cover (Limited)',
      'UAE-wide Coverage',
    ],
    notIncluded: [
      'Own Damage Cover',
      'Agency Repairs',
      'Off-Road Cover',
      'Replacement Vehicle',
      'Natural Disaster Cover',
    ],
  },
  {
    id: 2,
    name: 'Enhanced Motor Insurance',
    target: 'Customers wanting balanced protection.',
    included: [
      'Third-Party Liability',
      'Own Damage Cover',
      'Personal Accident Cover',
      'Roadside Assistance',
      'Windscreen Cover',
      'Natural Disaster Cover',
      'GCC Coverage',
      'Theft and Fire Protection',
    ],
    notIncluded: [
      'Agency Repairs',
      'Off-Road Cover',
      'Replacement Vehicle (Long-Term)',
    ],
  },
  {
    id: 3,
    name: 'Standard / Premium Motor Insurance',
    target: 'Maximum protection and convenience.',
    included: [
      'Third-Party Liability',
      'Comprehensive Own Damage Cover',
      'Agency Repairs',
      'Personal Accident Cover (Driver & Passengers)',
      'Premium Roadside Assistance',
      'Replacement Vehicle',
      'Natural Disaster Cover',
      'GCC Coverage',
      'Off-Road Cover (4x4)',
      'Windscreen Cover',
      'Theft and Fire Protection',
      'Valet Parking Damage Cover',
      'Personal Belongings Cover',
    ],
    notIncluded: [
      'Intentional Damage',
      'Driving Under the Influence',
      'Unlicensed Drivers',
      'Wear and Tear',
      'Mechanical Breakdown',
    ],
  },
];

function formatTemplate(t: Template): string {
  return `📄 ${t.name}

Target: ${t.target}

✅ INCLUDED:
${t.included.map(i => `   • ${i}`).join('\n')}

❌ NOT INCLUDED:
${t.notIncluded.map(i => `   • ${i}`).join('\n')}

— Earnest Insurance Template #${t.id}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// TRAINING COURSE DATA — 15 levels, only L1 has real content
// ═══════════════════════════════════════════════════════════════════════════

interface CourseLevel {
  id: number;
  title: string;
  description: string;
  duration: string;
  isReal: boolean; // only L1 is real
  content?: { heading: string; body: string }[];
  quiz?: { question: string; options: string[]; correctIdx: number }[];
}

const COURSE_LEVELS: CourseLevel[] = [
  {
    id: 1,
    title: 'Introduction to AI in Insurance Workflows',
    description: 'Learn how AI is transforming the insurance brokerage industry and how to leverage it in your daily operations.',
    duration: '12 min',
    isReal: true,
    content: [
      {
        heading: 'What is AI-Powered Insurance?',
        body: 'Artificial Intelligence in insurance refers to the use of machine learning, natural language processing, and computer vision to automate and enhance insurance processes. In brokerage, AI can extract data from documents (OCR), assess risk, generate quotes, and even communicate with clients through chatbots like Earnest AI.',
      },
      {
        heading: 'The Earnest Insurance AI Workflow',
        body: 'Our platform integrates AI at every step: 1) Client uploads documents → AI OCR extracts 25+ fields automatically. 2) Extracted data maps to CRM fields → no manual data entry. 3) Agent reviews AI-extracted data for accuracy → confidence scores highlight low-certainty fields. 4) Agent generates quotes using AI-assisted pricing. 5) Earnest AI chatbot handles client queries 24/7. This reduces average quote time from 2 hours to 15 minutes.',
      },
      {
        heading: 'Benefits of AI Integration',
        body: '• 99% data extraction accuracy vs 85% manual entry\n• 15-minute average quote time (down from 2+ hours)\n• 24/7 client support through Earnest AI chatbot\n• Reduced human error in data entry and policy generation\n• Automated renewal reminders and calendar events\n• Consistent compliance with UAE insurance regulations\n• Scalable — handle 10x more clients without adding headcount',
      },
      {
        heading: 'Getting Started with AI Tools',
        body: 'As an agent on the Earnest platform, you have access to:\n1. Automated OCR — client documents are processed automatically on upload\n2. Earnest AI Chat — use the chat to answer client questions quickly\n3. Insurance Templates — use pre-built templates (Basic, Enhanced, Premium) to standardize your offerings\n4. Smart Notifications — the system alerts you when documents are uploaded, quotes are needed, or policies are about to expire\n\nIn the next levels, you will learn advanced techniques for each of these tools.',
      },
      {
        heading: 'Key Takeaways',
        body: 'AI is not here to replace insurance agents — it is here to amplify their capabilities. By automating repetitive tasks (data entry, document processing, initial client queries), agents can focus on what they do best: building relationships, providing expert advice, and closing deals. The most successful agents will be those who embrace AI as a tool, not those who resist it.',
      },
    ],
    quiz: [
      {
        question: 'What is the primary benefit of AI-powered OCR in insurance brokerage?',
        options: [
          'It replaces the need for insurance agents entirely',
          'It automates data extraction from documents, reducing manual entry errors',
          'It generates insurance policies without human review',
          'It handles all client communication automatically',
        ],
        correctIdx: 1,
      },
      {
        question: 'How much time does AI integration typically save on quote generation?',
        options: [
          'From 2 hours to 15 minutes',
          'From 1 day to 1 hour',
          'From 5 minutes to 1 minute',
          'No significant time savings',
        ],
        correctIdx: 0,
      },
      {
        question: 'What is the role of confidence scores in AI-extracted data?',
        options: [
          'They determine the final insurance premium',
          'They are cosmetic and have no practical use',
          'They highlight fields with low certainty so agents can focus their review',
          'They replace the need for agent review entirely',
        ],
        correctIdx: 2,
      },
    ],
  },
  // Levels 2-15 are dummy/locked
  ...Array.from({ length: 14 }, (_, i) => ({
    id: i + 2,
    title: [
      'Advanced OCR Techniques & Error Handling',
      'AI-Assisted Risk Assessment & Underwriting',
      'Machine Learning for Premium Pricing',
      'Natural Language Processing in Client Communication',
      'Automating Renewal Workflows with AI Triggers',
      'AI-Driven Fraud Detection & Prevention',
      'Predictive Analytics for Client Retention',
      'Integrating AI with Insurer APIs & Portals',
      'Computer Vision for Document Authentication',
      'AI Chatbot Configuration & Training',
      'Data Privacy & Compliance in AI Workflows',
      'Building Custom AI Pipelines for Your Brokerage',
      'Advanced Analytics & Reporting with AI',
      'Future of AI in Insurance — Trends & Roadmap',
    ][i],
    description: 'This level covers advanced AI integration concepts. Complete the previous level to unlock.',
    duration: `${8 + i * 2} min`,
    isReal: false,
  })),
];

// ═══════════════════════════════════════════════════════════════════════════
// CHAT LOGIC
// ═══════════════════════════════════════════════════════════════════════════

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isTemplate?: boolean;
}

const SUGGESTED_QUESTIONS_CLIENT = [
  'How do I get a quote?',
  'How do I upload documents?',
  'What is my policy status?',
  'When does my policy expire?',
];

const SUGGESTED_QUESTIONS_AGENT = [
  'Give me template 1',
  'Show me the Basic Motor template',
  'Give me template 3',
  'What templates are available?',
];

function generateResponse(input: string, isAgent: boolean): { text: string; isTemplate?: boolean } {
  const text = input.toLowerCase();

  // Agent: template requests
  if (isAgent) {
    // "give me template 1" / "template 3" / "show template 2"
    const templateMatch = text.match(/template\s*(\d)/);
    if (templateMatch) {
      const num = parseInt(templateMatch[1]);
      if (num >= 1 && num <= 3) {
        return { text: formatTemplate(TEMPLATES[num - 1]), isTemplate: true };
      }
      return { text: `I have 3 templates available. Please request template 1, 2, or 3.` };
    }
    // "basic motor" / "enhanced motor" / "premium motor" / "standard"
    if (/basic/.test(text) && /motor|insurance|template/.test(text)) {
      return { text: formatTemplate(TEMPLATES[0]), isTemplate: true };
    }
    if (/enhanced/.test(text) && /motor|insurance|template/.test(text)) {
      return { text: formatTemplate(TEMPLATES[1]), isTemplate: true };
    }
    if (/(premium|standard)/.test(text) && /motor|insurance|template/.test(text)) {
      return { text: formatTemplate(TEMPLATES[2]), isTemplate: true };
    }
    // "what templates" / "available templates" / "list templates"
    if (/template/.test(text) && /(what|which|list|available|show|all)/.test(text)) {
      return {
        text: `I have 3 insurance templates available:\n\n📄 Template 1: Basic Motor Insurance\n   Target: Budget-conscious customers, minimum protection.\n\n📄 Template 2: Enhanced Motor Insurance\n   Target: Customers wanting balanced protection.\n\n📄 Template 3: Standard / Premium Motor Insurance\n   Target: Maximum protection and convenience.\n\nJust say "give me template 1" (or 2/3) to get the full details.`,
      };
    }
  }

  // Shared responses
  if (/(quote|price|premium|cost|rate|how much|afford|cheap)/.test(text)) {
    return { text: 'Great question about quotes! Once you upload your Emirates ID, driving licence, and vehicle registration through the New Application page, our system extracts the key details and your assigned agent generates competitive quotes from multiple insurers. You can compare coverage and premium side-by-side and pick the one that fits you best. Most quotes are ready within minutes of document upload.' };
  }

  if (/(upload|document|file|paper|emirates id|licence|license|registration|mulkiya)/.test(text)) {
    return { text: 'Uploading documents is easy! Head to the New Application page, select your insurance type (currently Motor), and upload clear photos or PDFs of your Emirates ID (front and back), driving licence (front and back), and vehicle registration (mulkiya). Our AI-powered OCR extracts the data automatically — no manual entry needed. Make sure images are well-lit and not cropped for the best extraction accuracy.' };
  }

  if (/(policy|status|active|cover|coverage|comprehensive|third.?party|insurance type)/.test(text)) {
    return { text: 'Your policy details are available on the Dashboard. After your application is reviewed and quoted, the active policy shows your coverage type (Comprehensive or Third-Party), insurer, premium, and policy reference number. If you have a Comprehensive policy, you are covered for accidental damage, theft, fire, and third-party liability. You can always check the status timeline on your Dashboard to see exactly where your application stands.' };
  }

  if (/(expir|renew|calendar|when.*due|deadline|end date)/.test(text)) {
    return { text: 'Policy expiry dates are tracked automatically in your Calendar. You will see upcoming expiries and payment reminders on the Dashboard so you never miss a renewal. When a policy is about to expire (typically 30 days before), you will get a notification and your agent will reach out with renewal options. I recommend starting the renewal process at least 2 weeks before expiry to avoid any coverage gap.' };
  }

  if (/(claim|accident|damage|incident|repair)/.test(text)) {
    return { text: 'To file a claim, contact your insurer directly using the number on your policy document, or reach out to your agent Sarah Chen through the Messages page and she will guide you through the process. Typically you will need: the police report (for accidents in the UAE), photos of the damage, and your policy reference number. Most insurers also offer a digital claim portal. Always report incidents within 48 hours.' };
  }

  if (/(agent|sarah|contact|talk to|human|representative)/.test(text)) {
    return { text: 'Your assigned agent is Sarah Chen, a Motor Insurance Specialist. You can message her directly from the Messages page — she is online during business hours and typically responds quickly. She will review your uploaded documents, generate quotes, and help you through every step of the process. For urgent matters, she can also schedule a call with you.' };
  }

  if (/(hello|hi|hey|greetings|good (morning|afternoon|evening))/.test(text)) {
    return { text: isAgent
      ? 'Hello Sarah! I am Earnest AI. As an agent, you can ask me for insurance templates — just say "give me template 1" (Basic), "template 2" (Enhanced), or "template 3" (Premium). I can also help answer any insurance-related questions you or your clients might have.'
      : 'Hello! I am Earnest AI, your virtual insurance assistant. I can help you understand quotes, guide you through document uploads, explain your policy, check expiry dates, and much more. What would you like to know today?'
    };
  }

  if (/(thank|thanks|appreciate|great|awesome|helpful)/.test(text)) {
    return { text: 'You are very welcome! I am here 24/7 to help with any insurance questions. If you need more personalised assistance, your agent Sarah Chen is just a message away in the Messages tab. Is there anything else I can help you with?' };
  }

  if (isAgent && /(training|course|learn|education|level)/.test(text)) {
    return { text: 'The AI Training Course is available in the Training tab on this page! It has 15 levels covering everything from basic AI concepts to advanced workflow integration. Start with Level 1 — complete the reading and pass the MCQ quiz to unlock Level 2. Click the "Training" tab above to get started.' };
  }

  // Default fallback
  return { text: isAgent
    ? 'I am Earnest AI! As an agent, you can ask me for insurance templates — try "give me template 1" for the Basic Motor Insurance template, "template 2" for Enhanced, or "template 3" for Premium. You can also ask me about any insurance-related topic, or check the Training tab for our AI integration course.'
    : 'I am Earnest AI, here to help with your insurance needs! I can answer questions about quotes, document uploads, policy details, renewal dates, claims, and your application status. Try asking me something like "How do I get a quote?" or "When does my policy expire?" — or head to the Messages page to talk directly with your agent Sarah Chen.'
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function AIAssistantPage() {
  const { role } = useApp();
  const isAgent = role === 'agent';
  const [tab, setTab] = useState<'chat' | 'training'>('chat');

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-5 flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-blue-light flex items-center justify-center shadow-lg shadow-brand-blue/30">
              <Brain className="w-7 h-7 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-white dark:border-slate-900 flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">Earnest AI</h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue">Beta</span>
            </div>
            <p className="text-sm text-neutral-500 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Online • Your intelligent insurance assistant
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800/40">
          <Sparkles className="w-4 h-4 text-brand-blue" />
          <span className="text-xs text-neutral-500">Powered by Earnest Intelligence</span>
        </div>
      </motion.div>

      {/* Tab switcher — agent only sees Training tab */}
      {isAgent && (
        <div className="flex gap-2 p-1 rounded-xl bg-neutral-100 dark:bg-slate-900/50 max-w-md">
          <button onClick={() => setTab('chat')}
            className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition",
              tab === 'chat' ? 'bg-brand-blue text-white shadow-md' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white')}>
            <Brain className="w-4 h-4" /> AI Chat
          </button>
          <button onClick={() => setTab('training')}
            className={cn("flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition",
              tab === 'training' ? 'bg-brand-blue text-white shadow-md' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white')}>
            <GraduationCap className="w-4 h-4" /> Training
          </button>
        </div>
      )}

      {tab === 'chat' ? (
        <ChatTab isAgent={isAgent} />
      ) : (
        <TrainingTab />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CHAT TAB
// ═══════════════════════════════════════════════════════════════════════════

function ChatTab({ isAgent }: { isAgent: boolean }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: isAgent
        ? `Hello Sarah! I am Earnest AI. As an agent, you can ask me for insurance templates — just say "give me template 1" (Basic Motor), "template 2" (Enhanced), or "template 3" (Premium). I can also answer any insurance questions. How can I help?`
        : `Hello! I am Earnest AI, your intelligent insurance assistant. I can help you with quotes, document uploads, policy details, renewals, and more. Ask me anything, or tap a suggested question below to get started.`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestedQuestions = isAgent ? SUGGESTED_QUESTIONS_AGENT : SUGGESTED_QUESTIONS_CLIENT;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (textArg?: string) => {
    const text = (textArg ?? input).trim();
    if (!text || isTyping) return;

    const userMsg: Message = {
      id: `u${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const delay = 900 + Math.random() * 1100;
    setTimeout(() => {
      const result = generateResponse(text, isAgent);
      const aiMsg: Message = {
        id: `a${Date.now()}`,
        sender: 'ai',
        text: result.text,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        isTemplate: result.isTemplate,
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      inputRef.current?.focus();
    }, delay);
  };

  const copyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div
      style={{ height: 'calc(100vh - 16rem)' }}
      className="glass-card rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Messages scroll area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-neutral-50/50 dark:bg-slate-950/30">
        {messages.map(msg => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={cn('flex items-end gap-2.5', msg.sender === 'user' ? 'justify-end' : 'justify-start')}
          >
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-blue to-brand-blue-light flex items-center justify-center shrink-0 shadow-sm">
                <Brain className="w-4 h-4 text-white" />
              </div>
            )}
            <div
              className={cn(
                'max-w-[78%] rounded-2xl px-4 py-3 relative group',
                msg.sender === 'user'
                  ? 'bg-brand-blue text-white rounded-br-sm'
                  : msg.isTemplate
                    ? 'bg-white dark:bg-slate-800 border border-brand-blue/30 rounded-bl-sm'
                    : 'bg-white dark:bg-slate-800 border border-neutral-200 dark:border-neutral-700 rounded-bl-sm'
              )}
            >
              {/* Template badge */}
              {msg.isTemplate && (
                <div className="flex items-center gap-1.5 mb-2 pb-2 border-b border-brand-blue/20">
                  <FileText className="w-3.5 h-3.5 text-brand-blue" />
                  <span className="text-xs font-bold text-brand-blue">Insurance Template</span>
                </div>
              )}
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-mono">{msg.text}</p>
              <div
                className={cn(
                  'flex items-center gap-1 mt-1.5 text-[10px]',
                  msg.sender === 'user' ? 'text-white/50 justify-end' : 'text-neutral-400'
                )}
              >
                {msg.sender === 'ai' && <span className="font-semibold text-brand-blue">Earnest AI</span>}
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>
              {/* Copy button for AI messages */}
              {msg.sender === 'ai' && (
                <button
                  onClick={() => copyMessage(msg.id, msg.text)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                  title="Copy to clipboard"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-neutral-400" />}
                </button>
              )}
            </div>
            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-brand-blue flex items-center justify-center shrink-0 shadow-sm">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-end gap-2.5"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-blue to-brand-blue-light flex items-center justify-center shrink-0 shadow-sm">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl rounded-bl-sm px-4 py-3.5">
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                      className="w-2 h-2 rounded-full bg-brand-blue"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={endRef} />
      </div>

      {/* Suggested questions */}
      {messages.length <= 2 && !isTyping && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-4 sm:px-6 py-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap gap-2"
        >
          {suggestedQuestions.map(q => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-blue/5 hover:bg-brand-blue/10 text-brand-blue text-xs font-medium border border-brand-blue/20 transition"
            >
              <Sparkles className="w-3 h-3" />
              {q}
            </button>
          ))}
        </motion.div>
      )}

      {/* Input bar */}
      <div className="p-4 border-t border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={isAgent ? 'Ask for a template (e.g. "give me template 1") or any question...' : 'Ask Earnest AI anything about your insurance...'}
            className="flex-1 px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm transition"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className="p-3 rounded-xl bg-brand-blue text-white hover:bg-brand-blue-dark disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg shadow-brand-blue/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        {isAgent && (
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {TEMPLATES.map(t => (
              <button key={t.id} onClick={() => handleSend(`give me template ${t.id}`)}
                className="text-[10px] px-2 py-1 rounded-md bg-brand-blue/5 text-brand-blue border border-brand-blue/20 hover:bg-brand-blue/10 transition">
                Template {t.id}: {t.name.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
        )}
        <p className="text-[10px] text-neutral-400 mt-2 text-center">
          {isAgent
            ? 'Templates can be copied to clipboard and shared with clients. Earnest AI also helps with insurance queries.'
            : 'Earnest AI provides general guidance. For policy-specific advice, consult your agent Sarah Chen.'}
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TRAINING TAB
// ═══════════════════════════════════════════════════════════════════════════

function TrainingTab() {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizPassed, setQuizPassed] = useState(false);

  // Load completed levels from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('ei_training_completed_v3');
    if (saved) {
      try { setCompletedLevels(JSON.parse(saved)); } catch {}
    }
  }, []);

  // Save completed levels
  useEffect(() => {
    localStorage.setItem('ei_training_completed_v3', JSON.stringify(completedLevels));
  }, [completedLevels]);

  const currentLevel = COURSE_LEVELS.find(l => l.id === selectedLevel);
  const isLevelUnlocked = (levelId: number) => levelId === 1 || completedLevels.includes(levelId - 1);

  const handleStartQuiz = () => {
    setQuizMode(true);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizPassed(false);
  };

  const handleSubmitQuiz = () => {
    if (!currentLevel?.quiz) return;
    const correct = currentLevel.quiz.filter((q, i) => quizAnswers[i] === q.correctIdx).length;
    const passed = correct >= Math.ceil(currentLevel.quiz.length * 0.7); // 70% to pass
    setQuizSubmitted(true);
    setQuizPassed(passed);
    if (passed && !completedLevels.includes(currentLevel.id)) {
      setCompletedLevels(prev => [...prev, currentLevel.id]);
    }
  };

  const resetQuiz = () => {
    setQuizMode(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizPassed(false);
  };

  // ── Level list view ──────────────────────────────────────────────────
  if (!currentLevel) {
    const progress = Math.round((completedLevels.length / COURSE_LEVELS.length) * 100);
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Progress header */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl gradient-blue flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold tracking-tight">AI Integration Training Course</h2>
              <p className="text-sm text-neutral-500 mt-0.5">Learn how to leverage AI in your insurance brokerage workflow.</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-brand-blue">{completedLevels.length}/{COURSE_LEVELS.length}</div>
              <div className="text-xs text-neutral-400">levels complete</div>
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="h-full gradient-blue rounded-full"
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-neutral-400">
            <span>{progress}% complete</span>
            {completedLevels.length > 0 && (
              <span className="flex items-center gap-1 text-green-600 font-medium">
                <Trophy className="w-3.5 h-3.5" /> {completedLevels.length} {completedLevels.length === 1 ? 'badge' : 'badges'} earned
              </span>
            )}
          </div>
        </div>

        {/* Course levels */}
        <div className="grid sm:grid-cols-2 gap-3">
          {COURSE_LEVELS.map((level, i) => {
            const unlocked = isLevelUnlocked(level.id);
            const completed = completedLevels.includes(level.id);
            return (
              <motion.button
                key={level.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => unlocked && setSelectedLevel(level.id)}
                disabled={!unlocked}
                className={cn(
                  "relative p-5 rounded-2xl text-left transition border-2",
                  completed ? 'border-green-500/40 bg-green-500/5' :
                  unlocked ? 'border-brand-blue/30 bg-brand-blue/5 hover:border-brand-blue cursor-pointer' :
                  'border-neutral-200 dark:border-neutral-800 opacity-50 cursor-not-allowed'
                )}
              >
                {/* Level number */}
                <div className="flex items-start justify-between mb-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm",
                    completed ? 'bg-green-500 text-white' :
                    unlocked ? 'gradient-blue text-white' :
                    'bg-neutral-200 dark:bg-neutral-800 text-neutral-400'
                  )}>
                    {completed ? <CheckCircle2 className="w-5 h-5" /> :
                     unlocked ? level.id :
                     <Lock className="w-4 h-4" />}
                  </div>
                  {completed && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
                      <Star className="w-3.5 h-3.5 fill-green-500" /> Completed
                    </span>
                  )}
                  {!unlocked && (
                    <span className="flex items-center gap-1 text-xs text-neutral-400">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-sm mb-1">{level.title}</h3>
                <p className="text-xs text-neutral-500 line-clamp-2">{unlocked ? level.description : 'Complete the previous level to unlock.'}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-neutral-400">
                  <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {level.duration}</span>
                  {level.isReal && unlocked && !completed && (
                    <span className="flex items-center gap-1 text-brand-blue font-medium">
                      <Zap className="w-3 h-3" /> Start
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // ── Level detail view (reading + quiz) ───────────────────────────────
  if (!currentLevel.isReal) {
    // Dummy level — show "coming soon"
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button onClick={() => setSelectedLevel(null)}
          className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition mb-4">
          <ChevronLeft className="w-4 h-4" /> Back to Course
        </button>
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-neutral-400" />
          </div>
          <h2 className="text-xl font-bold mb-2">{currentLevel.title}</h2>
          <p className="text-sm text-neutral-500 mb-6 max-w-md mx-auto">
            This advanced level is part of the Earnest AI Training curriculum. Content is being finalized and will be available soon.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 text-sm font-medium">
            <AlertCircle className="w-4 h-4" /> Coming Soon
          </div>
          <div className="mt-6">
            <button onClick={() => setSelectedLevel(null)}
              className="text-sm text-brand-blue hover:underline">
              ← Back to Course
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ── Real level (Level 1): reading content + quiz ────────────────────
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Back button */}
      <button onClick={() => { setSelectedLevel(null); resetQuiz(); }}
        className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition">
        <ChevronLeft className="w-4 h-4" /> Back to Course
      </button>

      {/* Level header */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-2xl gradient-blue flex items-center justify-center">
            <span className="text-white font-bold text-lg">{currentLevel.id}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">{currentLevel.title}</h2>
              {completedLevels.includes(currentLevel.id) && (
                <span className="flex items-center gap-1 text-xs font-semibold text-green-600 px-2 py-0.5 rounded-full bg-green-500/10">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                </span>
              )}
            </div>
            <p className="text-sm text-neutral-500 mt-0.5">{currentLevel.description}</p>
          </div>
          <div className="text-right text-xs text-neutral-400">
            <div className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {currentLevel.duration}</div>
          </div>
        </div>
      </div>

      {!quizMode ? (
        <>
          {/* Reading content */}
          <div className="glass-card rounded-2xl p-6 space-y-6">
            {currentLevel.content?.map((section, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-brand-blue/10 flex items-center justify-center text-xs font-bold text-brand-blue">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-sm">{section.heading}</h3>
                </div>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed whitespace-pre-wrap pl-8">
                  {section.body}
                </p>
              </motion.div>
            ))}

            {/* Start quiz button */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
              <p className="text-xs text-neutral-500">
                {completedLevels.includes(currentLevel.id)
                  ? '✅ You have already completed this level. You can retake the quiz if you want.'
                  : 'Ready to test your knowledge? Take the quiz to complete this level and unlock the next one.'}
              </p>
              <button onClick={handleStartQuiz}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-blue text-white text-sm font-semibold hover:opacity-90 transition shrink-0">
                <ClipboardList className="w-4 h-4" />
                {completedLevels.includes(currentLevel.id) ? 'Retake Quiz' : 'Start Quiz'}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Quiz mode */
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-brand-blue" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Level {currentLevel.id} Quiz</h3>
                <p className="text-xs text-neutral-500">Answer all questions. 70% needed to pass.</p>
              </div>
            </div>
            {!quizSubmitted && (
              <button onClick={resetQuiz}
                className="text-xs text-neutral-500 hover:text-neutral-700 transition">
                Cancel
              </button>
            )}
          </div>

          {/* Quiz questions */}
          <div className="space-y-5">
            {currentLevel.quiz?.map((q, qi) => (
              <div key={qi} className="space-y-2">
                <p className="text-sm font-medium">
                  <span className="text-brand-blue font-bold">Q{qi + 1}.</span> {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const isSelected = quizAnswers[qi] === oi;
                    const isCorrect = q.correctIdx === oi;
                    const showResult = quizSubmitted;
                    return (
                      <button
                        key={oi}
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers(prev => ({ ...prev, [qi]: oi }))}
                        className={cn(
                          "w-full text-left px-4 py-2.5 rounded-lg border-2 text-sm transition flex items-center gap-3",
                          !showResult && isSelected ? 'border-brand-blue bg-brand-blue/5' :
                          !showResult ? 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700' :
                          isCorrect ? 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-400' :
                          isSelected ? 'border-red-500 bg-red-500/10 text-red-600 dark:text-red-400' :
                          'border-neutral-200 dark:border-neutral-800 opacity-60'
                        )}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 text-[10px] font-bold",
                          !showResult && isSelected ? 'border-brand-blue text-brand-blue' :
                          !showResult ? 'border-neutral-300 dark:border-neutral-700' :
                          isCorrect ? 'border-green-500 bg-green-500 text-white' :
                          isSelected ? 'border-red-500 bg-red-500 text-white' :
                          'border-neutral-300 dark:border-neutral-700'
                        )}>
                          {String.fromCharCode(65 + oi)}
                        </div>
                        <span className="flex-1">{opt}</span>
                        {showResult && isCorrect && <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />}
                        {showResult && isSelected && !isCorrect && <X className="w-4 h-4 text-red-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Quiz results */}
          {quizSubmitted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "p-5 rounded-xl border-2 flex items-center gap-4",
                quizPassed ? 'border-green-500/40 bg-green-500/5' : 'border-red-500/40 bg-red-500/5'
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                quizPassed ? 'bg-green-500/20' : 'bg-red-500/20'
              )}>
                {quizPassed ? <Trophy className="w-6 h-6 text-green-600" /> : <AlertCircle className="w-6 h-6 text-red-500" />}
              </div>
              <div className="flex-1">
                <div className={cn("font-bold text-sm", quizPassed ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                  {quizPassed ? '🎉 Congratulations! You passed!' : 'Not quite there yet'}
                </div>
                <div className="text-xs text-neutral-500 mt-0.5">
                  Score: {currentLevel.quiz?.filter((q, i) => quizAnswers[i] === q.correctIdx).length}/{currentLevel.quiz?.length}
                  {quizPassed
                    ? ' — Level ' + (currentLevel.id + 1 <= COURSE_LEVELS.length ? currentLevel.id + 1 : 'max') + ' is now unlocked!'
                    : ' — You need 70% to pass. Review the material and try again.'}
                </div>
              </div>
              <button onClick={resetQuiz}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition shrink-0">
                {quizPassed ? 'Back to Course' : 'Try Again'}
              </button>
            </motion.div>
          )}

          {/* Submit button */}
          {!quizSubmitted && (
            <div className="flex justify-end">
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(quizAnswers).length < (currentLevel.quiz?.length || 0)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl gradient-blue text-white text-sm font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Check className="w-4 h-4" /> Submit Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}