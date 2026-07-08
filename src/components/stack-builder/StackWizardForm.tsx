'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  History,
  Settings,
  FileText,
  Download,
  Play,
  Save,
  Sparkles,
} from 'lucide-react';
import { StackState, ArchitectureNode } from '@/lib/stack-builder/engine';

import { ArchitectureCanvas } from './ArchitectureCanvas';
import { LiveArchitectCopilot } from './LiveArchitectCopilot';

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

  // Layout State
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);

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

  const [initialMessages, setInitialMessages] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem('studio-copilot-messages');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validate messages have v7 `parts` format; discard stale data
        if (Array.isArray(parsed) && parsed.every((m: any) => Array.isArray(m.parts))) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setInitialMessages(parsed);
        } else {
          localStorage.removeItem('studio-copilot-messages');
        }
      } catch (e) {
        console.error('Failed to parse saved messages');
        localStorage.removeItem('studio-copilot-messages');
      }
    }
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

  return (
    <div className="flex w-full h-[calc(100vh-56px)] bg-[#050505] overflow-hidden text-foreground">
      {/* Left Pane - History & Nav */}
      <AnimatePresence initial={false}>
        {isLeftOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full border-r border-white/5 bg-[#0A0A0A] shrink-0 flex flex-col z-20"
          >
            <div className="h-14 border-b border-white/5 px-4 flex items-center justify-between shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/80">
                Project History
              </span>
              <button
                onClick={() => setIsLeftOpen(false)}
                className="p-1.5 hover:bg-white/5 rounded text-muted-foreground/60 hover:text-foreground transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest mb-2">
                  Versions
                </div>
                <button className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-white/5 border border-white/10 text-[12px] font-medium text-foreground/90">
                  <div className="w-2 h-2 rounded-full bg-primary" /> Current Draft
                </button>
                <button className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 text-[12px] font-medium text-muted-foreground/70">
                  <div className="w-2 h-2 rounded-full bg-white/20" /> Initial Blank
                </button>
              </div>
            </div>
            <div className="p-4 border-t border-white/5 space-y-2">
              <button className="w-full flex items-center gap-2 px-3 py-2 text-[12px] font-semibold bg-white text-black rounded-lg hover:bg-white/90 transition-colors">
                <Save className="w-4 h-4" /> Save Architecture
              </button>
              <button className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-semibold text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10">
                <Download className="w-4 h-4" /> Export Config
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Pane - Interactive Canvas */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#050505] relative z-0">
        <div className="absolute top-4 left-4 z-30 flex gap-2">
          {!isLeftOpen && (
            <button
              onClick={() => setIsLeftOpen(true)}
              className="p-2 bg-[#0A0A0A] border border-white/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-white/20 transition-all shadow-xl"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="absolute top-4 right-4 z-30 flex gap-2">
          {!isRightOpen && (
            <button
              onClick={() => setIsRightOpen(true)}
              className="p-2 bg-[#0A0A0A] border border-white/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-white/20 transition-all shadow-xl"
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
                className="p-1.5 bg-[#0A0A0A] border border-white/10 rounded-lg text-muted-foreground/60 hover:text-foreground hover:border-white/20 transition-all shadow-xl"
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
