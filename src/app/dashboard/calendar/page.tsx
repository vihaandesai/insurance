'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Bell, Clock, Plus, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/store';
import type { CalendarEvent } from '@/lib/store';
import { cn } from '@/lib/utils';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TYPE_META: Record<CalendarEvent['type'], { label: string; color: string; dot: string; badge: string; icon: typeof Bell }> = {
  expiry: { label: 'Expiry', color: 'text-brand-blue', dot: 'bg-brand-blue', badge: 'bg-brand-blue/10', icon: AlertCircle },
  reminder: { label: 'Reminder', color: 'text-amber-500', dot: 'bg-amber-500', badge: 'bg-amber-500/10', icon: Bell },
  meeting: { label: 'Meeting', color: 'text-brand-blue', dot: 'bg-brand-blue', badge: 'bg-brand-blue/10', icon: Calendar },
  payment: { label: 'Payment', color: 'text-emerald-500', dot: 'bg-emerald-500', badge: 'bg-emerald-500/10', icon: Clock },
};

function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }
function toISO(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function fromISO(s: string): Date { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function daysBetween(s: string) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = fromISO(s); target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
function formatDate(s: string) {
  const d = fromISO(s);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export default function CalendarPage() {
  const { calendarEvents, addCalendarEvent, removeCalendarEvent } = useApp();
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(toISO(today));
  const [showForm, setShowForm] = useState(false);

  // Rolling banner reminders — all upcoming events sorted by date
  const rollingReminders = [...calendarEvents]
    .filter(e => daysBetween(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const todayReminders = calendarEvents.filter(e => daysBetween(e.date) === 0);

  // form state
  const [form, setForm] = useState({
    title: '',
    date: toISO(today),
    type: 'reminder' as CalendarEvent['type'],
    description: '',
    policyRef: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const eventsByDate = (dateStr: string) => calendarEvents.filter(e => e.date === dateStr);

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const gridDays: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // pad to 42 for consistent layout
  while (gridDays.length < 42) gridDays.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };
  const goToday = () => {
    setViewMonth(today.getMonth());
    setViewYear(today.getFullYear());
    setSelectedDate(toISO(today));
  };

  const upcoming = [...calendarEvents]
    .filter(e => daysBetween(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const expired = [...calendarEvents]
    .filter(e => daysBetween(e.date) < 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleAdd = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    addCalendarEvent({
      id: `cal-${Date.now()}`,
      title: form.title.trim(),
      date: form.date,
      type: form.type,
      description: form.description.trim() || undefined,
      policyRef: form.policyRef.trim() || undefined,
    });
    setForm({ title: '', date: toISO(today), type: 'reminder', description: '', policyRef: '' });
    setShowForm(false);
    setSelectedDate(form.date);
  };

  const selectedEvents = selectedDate ? eventsByDate(selectedDate).sort((a, b) => a.date.localeCompare(b.date)) : [];

  const stats = [
    { label: 'Total Events', value: calendarEvents.length, icon: Calendar, color: 'text-brand-blue', bg: 'bg-brand-blue/10' },
    { label: 'Upcoming', value: upcoming.length, icon: Clock, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Expiring', value: calendarEvents.filter(e => e.type === 'expiry' && daysBetween(e.date) <= 30 && daysBetween(e.date) >= 0).length, icon: AlertCircle, color: 'text-brand-blue', bg: 'bg-brand-blue/10' },
    { label: 'Past', value: expired.length, icon: CheckCircle2, color: 'text-neutral-400', bg: 'bg-neutral-400/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Rolling reminder banner */}
      {rollingReminders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border-2 border-brand-blue/20 bg-gradient-to-r from-brand-blue/5 via-brand-red/5 to-brand-blue/5"
        >
          <div className="flex items-center gap-3 px-4 py-2 bg-brand-blue text-white shrink-0">
            <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <Bell className="w-4 h-4" />
            </motion.div>
            <span className="text-xs font-bold uppercase tracking-wider">Reminders</span>
          </div>
          <div className="relative overflow-hidden">
            <motion.div
              className="flex gap-6 py-3 whitespace-nowrap"
              animate={{ x: ['100%', '-100%'] }}
              transition={{ duration: rollingReminders.length * 4, repeat: Infinity, ease: 'linear' }}
            >
              {rollingReminders.concat(rollingReminders).map((e, i) => {
                const meta = TYPE_META[e.type];
                const days = daysBetween(e.date);
                return (
                  <div key={i} className="flex items-center gap-2 px-4">
                    <span className={cn('w-2 h-2 rounded-full shrink-0', meta.dot)} />
                    <span className="text-sm font-semibold dash-text">{e.title}</span>
                    <span className="text-xs dash-text-muted">—</span>
                    <span className="text-xs dash-text-muted">{formatDate(e.date)}</span>
                    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', meta.badge, meta.color)}>
                      {days === 0 ? 'TODAY' : `In ${days}d`}
                    </span>
                    {e.policyRef && <span className="text-xs text-neutral-400">[{e.policyRef}]</span>}
                  </div>
                );
              })}
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="text-neutral-500 text-sm mt-1">Policy expiries, reminders, meetings and payments.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-medium hover:bg-brand-blue-dark transition shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Event
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-card rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', s.bg)}>
                <s.icon className={cn('w-4 h-4', s.color)} />
              </div>
              <div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-neutral-500">{s.label}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Month Grid */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass-card rounded-2xl p-5">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{MONTH_NAMES[viewMonth]} {viewYear}</h2>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition text-sm">
                <X className="w-4 h-4 rotate-45" />
              </button>
              <button onClick={goToday} className="px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-medium hover:bg-neutral-200 dark:hover:bg-neutral-700 transition">
                Today
              </button>
              <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition text-sm">
                <Plus className="w-4 h-4 rotate-45" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS.map(wd => (
              <div key={wd} className="text-center text-xs font-medium text-neutral-400 py-2">{wd}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {gridDays.map((day, idx) => {
              if (day === null) return <div key={idx} className="min-h-[88px] rounded-lg" />;
              const dateStr = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
              const isToday = dateStr === toISO(today);
              const isSelected = dateStr === selectedDate;
              const dayEvents = eventsByDate(dateStr);

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    'min-h-[88px] rounded-lg border p-1.5 text-left transition flex flex-col gap-1',
                    isToday && 'border-brand-blue/50 bg-brand-blue/5',
                    isSelected && !isToday && 'border-brand-blue/30 bg-brand-blue/5',
                    !isToday && !isSelected && 'border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/30',
                  )}
                >
                  <span className={cn(
                    'text-xs font-medium',
                    isToday ? 'text-brand-blue' : 'text-neutral-600 dark:text-neutral-300',
                  )}>{day}</span>
                  <div className="flex flex-wrap gap-0.5 flex-1">
                    {dayEvents.slice(0, 3).map(e => {
                      const meta = TYPE_META[e.type];
                      return <span key={e.id} className={cn('w-1.5 h-1.5 rounded-full', meta.dot)} />;
                    })}
                    {dayEvents.length > 3 && (
                      <span className="text-[10px] text-neutral-400">+{dayEvents.length - 3}</span>
                    )}
                  </div>
                  {dayEvents.length > 0 && (
                    <div className="text-[10px] text-neutral-500 truncate">
                      {dayEvents[0].title}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            {Object.entries(TYPE_META).map(([key, meta]) => (
              <div key={key} className="flex items-center gap-1.5">
                <span className={cn('w-2 h-2 rounded-full', meta.dot)} />
                <span className="text-xs text-neutral-500">{meta.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Selected day events */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-brand-blue" />
            <h2 className="text-lg font-semibold">
              {selectedDate ? formatDate(selectedDate) : 'Select a date'}
            </h2>
          </div>

          {selectedDate && selectedEvents.length === 0 && (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-7 h-7 text-neutral-300" />
              </div>
              <p className="text-sm text-neutral-500">No events on this day</p>
              <button
                onClick={() => { setForm(f => ({ ...f, date: selectedDate })); setShowForm(true); }}
                className="mt-3 text-xs font-medium text-brand-blue hover:underline"
              >
                Add an event
              </button>
            </div>
          )}

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {selectedEvents.map((e, i) => {
                const meta = TYPE_META[e.type];
                const days = daysBetween(e.date);
                return (
                  <motion.div
                    key={e.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.05 }}
                    className="group rounded-xl border border-neutral-100 dark:border-neutral-800 p-3 hover:border-neutral-200 dark:hover:border-neutral-700 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', meta.badge)}>
                        <meta.icon className={cn('w-4 h-4', meta.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{e.title}</span>
                          <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', meta.badge, meta.color)}>
                            {meta.label}
                          </span>
                        </div>
                        {e.description && (
                          <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{e.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1.5">
                          {e.policyRef && (
                            <span className="text-[11px] text-neutral-400">Ref: {e.policyRef}</span>
                          )}
                          {days === 0 && (
                            <span className="text-[11px] font-medium text-brand-blue flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> Today
                            </span>
                          )}
                          {days > 0 && (
                            <span className="text-[11px] text-neutral-400">In {days} day{days !== 1 ? 's' : ''}</span>
                          )}
                          {days < 0 && (
                            <span className="text-[11px] text-neutral-400">{Math.abs(days)} day{Math.abs(days) !== 1 ? 's' : ''} ago</span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => removeCalendarEvent(e.id)}
                        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-brand-blue/10 hover:text-brand-blue transition"
                        aria-label="Remove event"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Upcoming events list */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-brand-blue" />
          <h2 className="text-lg font-semibold">Upcoming Events</h2>
        </div>

        {upcoming.length === 0 && expired.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-7 h-7 text-neutral-300" />
            </div>
            <p className="text-sm text-neutral-500">No events scheduled</p>
          </div>
        ) : (
          <div className="space-y-2">
            {upcoming.map((e, i) => {
              const meta = TYPE_META[e.type];
              const days = daysBetween(e.date);
              return (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="group flex items-center gap-4 rounded-xl border border-neutral-100 dark:border-neutral-800 p-3 hover:border-neutral-200 dark:hover:border-neutral-700 transition"
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', 'bg-neutral-100 dark:bg-neutral-800')}>
                    <meta.icon className={cn('w-5 h-5', meta.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold truncate">{e.title}</span>
                      <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', meta.badge, meta.color)}>
                        {meta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-neutral-400">{formatDate(e.date)}</span>
                      {e.policyRef && <span className="text-xs text-neutral-400">• {e.policyRef}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {days === 0 ? (
                      <span className="text-xs font-medium text-brand-blue">Today</span>
                    ) : (
                      <span className="text-xs font-medium text-neutral-500">{days} day{days !== 1 ? 's' : ''}</span>
                    )}
                  </div>
                  <button
                    onClick={() => removeCalendarEvent(e.id)}
                    className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-brand-blue/10 hover:text-brand-blue transition"
                    aria-label="Remove event"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}

            {expired.length > 0 && (
              <>
                <div className="text-xs font-medium text-neutral-400 uppercase tracking-wider pt-3 pb-1">Past Events</div>
                {expired.slice(0, 5).map((e, i) => {
                  const meta = TYPE_META[e.type];
                  const days = daysBetween(e.date);
                  return (
                    <motion.div
                      key={e.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="group flex items-center gap-4 rounded-xl border border-neutral-100 dark:border-neutral-800 p-3 opacity-60 hover:opacity-100 transition"
                    >
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', 'bg-neutral-100 dark:bg-neutral-800')}>
                        <meta.icon className={cn('w-5 h-5', meta.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{e.title}</span>
                          <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', meta.badge, meta.color)}>
                            {meta.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-xs text-neutral-400">{formatDate(e.date)}</span>
                          {e.policyRef && <span className="text-xs text-neutral-400">• {e.policyRef}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-medium text-neutral-400">{Math.abs(days)} day{Math.abs(days) !== 1 ? 's' : ''} ago</span>
                      </div>
                      <button
                        onClick={() => removeCalendarEvent(e.id)}
                        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-brand-blue/10 hover:text-brand-blue transition"
                        aria-label="Remove event"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </>
            )}
          </div>
        )}
      </motion.div>

      {/* Add event modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="glass-card rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-brand-blue/10 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-brand-blue" />
                  </div>
                  <h2 className="text-lg font-semibold">New Calendar Event</h2>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Title</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Motor Policy Renewal"
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border outline-none text-sm transition',
                      errors.title ? 'border-brand-blue/50' : 'border-transparent focus:border-brand-blue/30',
                    )}
                  />
                  {errors.title && <p className="text-xs text-brand-blue mt-1">{errors.title}</p>}
                </div>

                {/* Date */}
                <div>
                  <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className={cn(
                      'w-full px-3.5 py-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border outline-none text-sm transition',
                      errors.date ? 'border-brand-blue/50' : 'border-transparent focus:border-brand-blue/30',
                    )}
                  />
                  {errors.date && <p className="text-xs text-brand-blue mt-1">{errors.date}</p>}
                </div>

                {/* Type */}
                <div>
                  <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(TYPE_META) as CalendarEvent['type'][]).map(t => {
                      const meta = TYPE_META[t];
                      return (
                        <button
                          key={t}
                          onClick={() => setForm(f => ({ ...f, type: t }))}
                          className={cn(
                            'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition',
                            form.type === t
                              ? 'border-brand-blue/40 bg-brand-blue/5'
                              : 'border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700',
                          )}
                        >
                          <meta.icon className={cn('w-4 h-4', meta.color)} />
                          <span className="text-xs font-medium">{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Policy ref */}
                <div>
                  <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Policy Reference (optional)</label>
                  <input
                    value={form.policyRef}
                    onChange={e => setForm(f => ({ ...f, policyRef: e.target.value }))}
                    placeholder="e.g. POL-2026-001"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 outline-none text-sm transition"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-medium text-neutral-500 mb-1.5 block">Description (optional)</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Additional details..."
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border border-transparent focus:border-brand-blue/30 outline-none text-sm transition resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAdd}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-brand-blue text-white text-sm font-medium hover:bg-brand-blue-dark transition shadow-sm"
                  >
                    Add Event
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}