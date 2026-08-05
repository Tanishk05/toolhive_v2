'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Download,
  Play,
  Save,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { StackState, ArchitectureNode } from '@/lib/stack-builder/engine';

import { ArchitectureCanvas } from './ArchitectureCanvas';
import { LiveArchitectCopilot } from './LiveArchitectCopilot';
import { VersionSelector } from './VersionSelector';
import { VersionBottomSheet } from './VersionBottomSheet';
import { CopilotFAB } from './CopilotFAB';
import { CopilotModal } from './CopilotModal';
import { BottomToolbar } from './BottomToolbar';
import { MobileHeader } from '@/components/studio/MobileHeader';
import { MobileNavDrawer } from '@/components/studio/MobileNavDrawer';
import { useMediaQuery } from '@/hooks';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';

const INITIAL_STATE: StackState = {
  appType: null,
  budget: 'Bootstrapped',
  teamSize: '1-10',
  expertise: 'Intermediate',
  specialRequirements: [],
};

export function StackWizardForm() {
  const router = useRouter();

  // Responsive breakpoints
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isDesktop = useMediaQuery('(min-width: 1280px)');

  // Layout State
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);

  // Mobile-specific UI state
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isVersionSheetOpen, setIsVersionSheetOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Architecture State
  const [state, setState] = useState<StackState>(INITIAL_STATE);

  // Dynamically AI-Generated State
  const [nodes, setNodes] = useState<ArchitectureNode[]>([]);
  const [metrics, setMetrics] = useState({
    cost: 0,
    savings: 0,
    enterpriseCost: 0,
    openSourceCost: 0,
    complexity: 0,
    scalability: 0,
    maintainability: 0,
    security: 0,
  });

  const [versions, setVersions] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [initialMessages, setInitialMessages] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem('studio-copilot-messages');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validate messages have v7 `parts` format; discard stale data
        if (Array.isArray(parsed) && parsed.every((m: any) => Array.isArray(m.parts))) {
          setInitialMessages(parsed);
        } else {
          localStorage.removeItem('studio-copilot-messages');
        }
      } catch (e) {
        console.error('Failed to parse saved messages');
        localStorage.removeItem('studio-copilot-messages');
      }
    }

    // Load versions
    const loadVersions = async () => {
      try {
        const res = await fetch('/api/originals/stack-builder/versions');
        if (res.ok) {
          const data = await res.json();
          if (data.versions) setVersions(data.versions);
        }
      } catch (err) {
        console.error('Failed to load versions', err);
      }
    };

    loadVersions();
    setIsMounted(true);
  }, []);

  // Memoize the transport and mutate the body to prevent AI SDK useChat from
  // destroying the stream context on every state change which caused the browser crash.
  const transportBody = React.useMemo(
    () => ({
      state: INITIAL_STATE,
      metrics: {
        cost: 0,
        savings: 0,
        enterpriseCost: 0,
        openSourceCost: 0,
        complexity: 0,
        scalability: 0,
        maintainability: 0,
        security: 0,
      },
    }),
    []
  );

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    transportBody.state = state;
    transportBody.metrics = metrics;
  }, [state, metrics, transportBody]);

  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/originals/stack-builder/copilot',
        body: transportBody,
      }),
    [transportBody]
  );

  const chat = useChat({
    id: 'studio-copilot-v1',
    messages: initialMessages,
    transport,
  } as any);

  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem('studio-copilot-messages', JSON.stringify(chat.messages));
    }
  }, [chat.messages, isMounted]);

  const debounceRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleStateChange = (key: keyof StackState, value: any) => {
    setState((prev) => ({ ...prev, [key]: value }));

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Auto-trigger copilot to recalculate when user changes a constraint in UI.
    // We debounce this aggressively (1000ms) to ensure that if a user clicks
    // multiple constraints quickly (e.g. AppType -> SpecialReqs), we only
    // send one API request to the AI, preventing overlapping Vercel AI SDK streams.
    debounceRef.current = setTimeout(() => {
      if (chat && chat.sendMessage) {
        chat.sendMessage({
          text: `I updated my constraints. Please recalculate and update my architecture to fit my current needs.`,
        });
      }
    }, 1000);
  };

  const updateArchitecture = (payload: any) => {
    if (!payload) return;

    // Defensively handle if LLM wrapped it in 'architecture'
    if (payload.architecture) {
      payload = { ...payload, ...payload.architecture };
    }

    if (payload.state) setState((prev) => ({ ...prev, ...payload.state }));
    if (payload.nodes) setNodes(payload.nodes);
    if (payload.metrics) setMetrics(payload.metrics);
  };

  const isLoading = chat.status === 'streaming' || chat.status === 'submitted';

  // --- Handlers ---
  const handleSave = async (title: string = 'Draft Architecture') => {
    setIsSaving(true);
    const saveToast = toast.loading('Saving architecture...');

    try {
      const res = await fetch('/api/originals/stack-builder/versions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          state,
          nodes,
          metrics,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');

      const data = await res.json();
      setVersions((prev) => [data.version, ...prev]);
      toast.success('Architecture saved to your history!', { id: saveToast });

      // Dispatch event to refresh TrialIndicator if we eventually link saves to trials
      window.dispatchEvent(new Event('toolhive:refresh-usage'));
    } catch (error) {
      toast.error('Failed to save architecture', { id: saveToast });
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleRun = async () => {
    if (nodes.length === 0) {
      toast.error('Please configure some constraints first');
      return;
    }

    const runToast = toast.loading('Generating production architecture...');

    try {
      const res = await fetch('/api/originals/stack-builder/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputs: state }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate');
      }

      toast.success('Success! Redirecting to results...', { id: runToast });
      window.dispatchEvent(new Event('toolhive:refresh-usage'));
      router.push(`/studio/ai-stack-builder/result/${data.stackId}`);
    } catch (error: any) {
      toast.error(error.message || 'Generation failed', { id: runToast });
    }
  };

  const handleExport = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify({ state, nodes, metrics }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', 'toolhive-architecture.json');
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    toast.success('Configuration exported successfully');
  };

  // ─── Mobile Layout ───────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        {/* Mobile Header */}
        <MobileHeader
          projectName="AI Stack Builder"
          onMenuOpen={() => setIsMobileNavOpen(true)}
          onSave={() => handleSave()}
          onRun={handleRun}
        />

        {/* Mobile Nav Drawer */}
        <MobileNavDrawer isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />

        {/* Version Selector Bar */}
        <div className="px-4 py-3 border-b border-border bg-surface flex items-center justify-between">
          <VersionSelector onOpen={() => setIsVersionSheetOpen(true)} />
        </div>

        {/* Version Bottom Sheet */}
        <VersionBottomSheet
          isOpen={isVersionSheetOpen}
          onClose={() => setIsVersionSheetOpen(false)}
        />

        {/* Main Builder - single scrollable area */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-surface no-scrollbar">
          <ArchitectureCanvas state={state} nodes={nodes} onStateChange={handleStateChange} />
        </div>

        {/* Copilot FAB */}
        <AnimatePresence>
          {!isCopilotOpen && (
            <CopilotFAB onClick={() => setIsCopilotOpen(true)} isLoading={isLoading} />
          )}
        </AnimatePresence>

        {/* Copilot Modal */}
        <CopilotModal
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          state={state}
          metrics={metrics}
          nodes={nodes}
          onUpdateArchitecture={updateArchitecture}
          chat={chat}
        />

        {/* Bottom Toolbar */}
        <BottomToolbar onSave={() => handleSave()} onPreview={() => {}} onRun={handleRun} />
      </>
    );
  }

  // ─── Tablet Layout (768–1279px) ──────────────────────────────
  if (!isDesktop) {
    return (
      <div className="flex w-full h-[calc(100vh-56px)] bg-surface overflow-hidden text-foreground">
        {/* Center Pane - full width on tablet */}
        <div className="flex-1 flex flex-col min-w-0 bg-surface relative z-0">
          {/* Version selector in header area */}
          <div className="px-6 py-3 border-b border-border flex items-center justify-between">
            <VersionSelector onOpen={() => setIsVersionSheetOpen(true)} />
            <button
              onClick={() => setIsCopilotOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/15 text-primary rounded-lg transition-colors text-[13px] font-semibold min-h-[44px]"
              aria-label="Open AI Copilot"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Copilot</span>
            </button>
          </div>

          <ArchitectureCanvas state={state} nodes={nodes} onStateChange={handleStateChange} />
        </div>

        {/* Version Bottom Sheet */}
        <VersionBottomSheet
          isOpen={isVersionSheetOpen}
          onClose={() => setIsVersionSheetOpen(false)}
        />

        {/* Copilot as right drawer on tablet */}
        <AnimatePresence initial={false}>
          {isCopilotOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-background/50 z-40"
                onClick={() => setIsCopilotOpen(false)}
              />
              {/* Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed top-0 right-0 h-full w-[420px] max-w-[85vw] z-50 shadow-2xl"
              >
                <div className="absolute top-3 -left-12 z-30">
                  <button
                    onClick={() => setIsCopilotOpen(false)}
                    className="p-2 bg-surface-elevated border border-foreground/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-foreground/20 transition-all shadow-xl min-w-[44px] min-h-[44px] flex items-center justify-center"
                    aria-label="Close AI Copilot"
                  >
                    <PanelRightClose className="w-4 h-4" />
                  </button>
                </div>
                <LiveArchitectCopilot
                  state={state}
                  metrics={metrics as any}
                  nodes={nodes as any}
                  onUpdateArchitecture={updateArchitecture}
                  chat={chat}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Bottom Toolbar */}
        <BottomToolbar onSave={() => handleSave()} onPreview={() => {}} onRun={handleRun} />
      </div>
    );
  }

  // ─── Desktop Layout (1280px+) — UNCHANGED ────────────────────
  return (
    <div className="flex w-full h-[calc(100vh-56px)] bg-surface overflow-hidden text-foreground">
      {/* Left Pane - History & Nav */}
      <AnimatePresence initial={false}>
        {isLeftOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full border-r border-border bg-surface-elevated shrink-0 flex flex-col z-20"
          >
            <div className="h-14 border-b border-border px-4 flex items-center justify-between shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/80">
                Project History
              </span>
              <button
                onClick={() => setIsLeftOpen(false)}
                className="p-1.5 hover:bg-foreground/5 rounded text-muted-foreground/60 hover:text-foreground transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest mb-2">
                  Versions
                </div>
                {versions.map((v, i) => (
                  <button
                    key={v._id || i}
                    onClick={() => {
                      setState(v.state);
                      setNodes(v.nodes);
                      setMetrics(v.metrics);
                      toast.success(`Loaded version: ${v.title || v.version}`);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-[12px] font-medium transition-colors ${i === 0 ? 'bg-foreground/5 border border-foreground/10 text-foreground/90' : 'hover:bg-foreground/5 text-muted-foreground/70'}`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-primary' : 'bg-foreground/20'}`}
                    />{' '}
                    {v.title || v.version}
                  </button>
                ))}
                {versions.length === 0 && (
                  <div className="text-xs text-muted-foreground/50 py-2">No saved versions yet</div>
                )}
              </div>
            </div>
            <div className="p-4 border-t border-border space-y-2">
              <button
                onClick={() => handleSave()}
                disabled={isSaving}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-semibold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save Architecture'}
              </button>
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-semibold text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-colors border border-transparent hover:border-foreground/10"
              >
                <Download className="w-4 h-4" /> Export Config
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Pane - Interactive Canvas */}
      <div className="flex-1 flex flex-col min-w-0 bg-surface relative z-0">
        <div className="absolute top-4 left-4 z-30 flex gap-2">
          {!isLeftOpen && (
            <button
              onClick={() => setIsLeftOpen(true)}
              className="p-2 bg-surface-elevated border border-foreground/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-foreground/20 transition-all shadow-xl"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="absolute top-4 right-4 z-30 flex gap-2">
          {!isRightOpen && (
            <button
              onClick={() => setIsRightOpen(true)}
              className="p-2 bg-surface-elevated border border-foreground/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-foreground/20 transition-all shadow-xl"
            >
              <PanelRightOpen className="w-4 h-4" />
            </button>
          )}
        </div>

        <ArchitectureCanvas state={state} nodes={nodes} onStateChange={handleStateChange} />
      </div>

      {/* Right Pane - AI Copilot */}
      <AnimatePresence initial={false}>
        {isRightOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full relative z-20 flex shrink-0"
          >
            <div className="absolute top-2 -left-10 z-30">
              <button
                onClick={() => setIsRightOpen(false)}
                className="p-1.5 bg-surface-elevated border border-foreground/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-foreground/20 transition-all shadow-xl"
              >
                <PanelRightClose className="w-4 h-4" />
              </button>
            </div>
            <LiveArchitectCopilot
              state={state}
              metrics={metrics as any}
              nodes={nodes as any}
              onUpdateArchitecture={updateArchitecture}
              chat={chat}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
