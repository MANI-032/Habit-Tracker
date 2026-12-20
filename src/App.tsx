import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddHabitBar } from './components/AddHabitBar';
import { ArchivedSection } from './components/ArchivedSection';
import { ConfirmDialog } from './components/ConfirmDialog';
import { HabitEditModal } from './components/HabitEditModal';
import { HabitMatrix } from './components/HabitMatrix';
import { Header } from './components/Header';
import { SummaryStrip } from './components/SummaryStrip';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { TodayView } from './components/TodayView';
import { useHabits } from './store/useHabits';
import type { DateRange, Habit } from './types';
import { get30DayWindow, get7DayWindow, getTodayKey } from './utils/dates';

export default function App() {
  const {
    theme,
    activeHabits,
    archivedHabits,
    storageWarning,
    dismissWarning,
    addHabit,
    updateHabit,
    toggleCompletion,
    setArchived,
    deleteHabit,
    reorderHabit,
    moveHabit,
    toggleTheme,
    exportJson,
    importJson,
    resetDemoData,
  } = useHabits();

  const [dateRange, setDateRange] = useState<DateRange>('7d');
  const [todayKey, setTodayKey] = useState(() => getTodayKey());
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Refresh local date key if tab is reopened or left open past midnight.
  useEffect(() => {
    const syncToday = () => {
      const next = getTodayKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    const interval = window.setInterval(syncToday, 60_000);
    return () => {
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
      window.clearInterval(interval);
    };
  }, []);

  // Auto-dismiss success toasts after 4 seconds.
  useEffect(() => {
    if (!toast || toast.type !== 'success') return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dateKeys = useMemo(() => {
    if (dateRange === '30d') return get30DayWindow(todayKey);
    return get7DayWindow(todayKey);
  }, [dateRange, todayKey]);

  const handleExport = useCallback(() => {
    exportJson();
    setToast({ type: 'success', text: 'Exported habits to JSON file.' });
  }, [exportJson]);

  const handleImportFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const result = importJson(text);
        setToast({
          type: result.ok ? 'success' : 'error',
          text: result.message,
        });
      } catch {
        setToast({
          type: 'error',
          text: 'Could not read the selected file.',
        });
      }
    },
    [importJson]
  );

  const handleConfirmReset = useCallback(() => {
    resetDemoData();
    setConfirmResetOpen(false);
    setToast({ type: 'success', text: 'Reset to 4 starter demo habits.' });
  }, [resetDemoData]);

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return;
    const deletedName = pendingDelete.name;
    deleteHabit(pendingDelete.id);
    setPendingDelete(null);
    setToast({ type: 'success', text: `Deleted "${deletedName}".` });
  }, [pendingDelete, deleteHabit]);

  const handleArchive = useCallback(
    (id: string) => {
      const target = activeHabits.find((h) => h.id === id);
      setArchived(id, true);
      if (target) {
        setToast({ type: 'success', text: `Archived "${target.name}".` });
      }
    },
    [activeHabits, setArchived]
  );

  const handleRestore = useCallback(
    (id: string) => {
      const target = archivedHabits.find((h) => h.id === id);
      setArchived(id, false);
      if (target) {
        setToast({ type: 'success', text: `Restored "${target.name}".` });
      }
    },
    [archivedHabits, setArchived]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExport={handleExport}
        onImportFile={handleImportFile}
        onResetDemo={() => setConfirmResetOpen(true)}
      />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {storageWarning && (
          <ToastBanner
            message={{ type: 'warning', text: storageWarning }}
            onDismiss={dismissWarning}
          />
        )}

        {toast && <ToastBanner message={toast} onDismiss={() => setToast(null)} />}

        <SummaryStrip habits={activeHabits} todayKey={todayKey} />

        <AddHabitBar
          onAdd={(input) => {
            addHabit(input);
            setToast({ type: 'success', text: `Added "${input.name.trim()}".` });
          }}
        />

        {dateRange === 'today' ? (
          <TodayView
            habits={activeHabits}
            todayKey={todayKey}
            onToggle={toggleCompletion}
            onEdit={setEditingHabit}
            onArchive={handleArchive}
            onDelete={setPendingDelete}
            onReorder={(id, direction) => reorderHabit(id, direction, false)}
          />
        ) : (
          <HabitMatrix
            habits={activeHabits}
            dateKeys={dateKeys}
            todayKey={todayKey}
            mode={dateRange}
            onToggle={toggleCompletion}
            onEdit={setEditingHabit}
            onArchive={handleArchive}
            onDelete={setPendingDelete}
            onReorder={(id, direction) => reorderHabit(id, direction, false)}
            onMoveHabit={moveHabit}
          />
        )}

        <ArchivedSection
          habits={archivedHabits}
          onRestore={handleRestore}
          onDelete={setPendingDelete}
        />
      </main>

      <HabitEditModal
        habit={editingHabit}
        onClose={() => setEditingHabit(null)}
        onSave={(id, patch) => {
          updateHabit(id, patch);
          setToast({ type: 'success', text: `Updated "${patch.name}".` });
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete habit?"
        description={
          pendingDelete
            ? `Permanently delete "${pendingDelete.name}" and all of its completion history? Consider archiving if you want to keep your past streaks.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset demo data?"
        description="This replaces your current habits and completion logs with the 4 starter habits. Your theme preference will stay the same."
        confirmLabel="Reset Data"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
