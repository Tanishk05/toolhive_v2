'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ShieldCheck, Terminal, Sparkles, User, Bot, Loader2, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { StackState, StackMetrics, ArchitectureNode } from '@/lib/stack-builder/engine';

export function LiveArchitectCopilot({
  state,
  metrics,
  nodes,
  onUpdateArchitecture,
  chat,
  variant = 'panel',
}: {
  state: StackState;
  metrics: StackMetrics;
  nodes: ArchitectureNode[];
  onUpdateArchitecture: (updates: any) => void;
  chat: any;
  variant?: 'panel' | 'modal';
}) {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, addToolResult } = chat;

  const isLoading = status === 'streaming' || status === 'submitted';

  // Track tool call IDs that have already been applied to avoid duplicate updates
  const appliedToolCallsRef = useRef<Set<string>>(new Set());

  // Helper to extract tool args from a message part
  const extractToolArgs = useCallback((part: any) => {
    const toolInvocation = part.toolInvocation || part;
    if (!toolInvocation) return null;

    // The result from the server execute is the args themselves
    let args =
      toolInvocation.result ||
      toolInvocation.output ||
      toolInvocation.args ||
      toolInvocation.arguments ||
      toolInvocation.input ||
      {};

    if (typeof args === 'string') {
      try {
        args = JSON.parse(args);
      } catch {
        return null;
      }
    }

    // Defensively extract from an 'architecture' wrapper
    if (args && args.architecture) {
      args = { ...args, ...args.architecture };
    }

    if (!args.nodes || !Array.isArray(args.nodes) || args.nodes.length === 0) return null;
    return args;
  }, []);

  // Auto-apply completed tool calls from server-side execute
  useEffect(() => {
    for (const m of messages) {
      if (m.role !== 'assistant' || !m.parts) continue;
      for (const part of m.parts) {
        if (!part) continue;

        const isUpdateArchitectureTool =
          part.type === 'tool-updateArchitecture' ||
          (part.type === 'dynamic-tool' && part.toolName === 'updateArchitecture');
        if (!isUpdateArchitectureTool) continue;

        const toolInvocation = part.toolInvocation || part;
        if (!toolInvocation) continue;

        const toolCallId = toolInvocation.toolCallId;
        if (!toolCallId || appliedToolCallsRef.current.has(toolCallId)) continue;

        const partState = toolInvocation.state;
        const isCompleted =
          toolInvocation.result !== undefined ||
          toolInvocation.output !== undefined ||
          partState === 'result' ||
          partState === 'output-available';

        if (!isCompleted) continue;

        const args = extractToolArgs(part);
        if (args) {
          appliedToolCallsRef.current.add(toolCallId);
          onUpdateArchitecture(args);
        }
      }
    }
  }, [messages, onUpdateArchitecture, extractToolArgs]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const isModal = variant === 'modal';

  return (
    <div
      className={
        isModal
          ? 'flex-1 flex flex-col min-h-0 relative overflow-hidden'
          : 'w-[380px] xl:w-[420px] h-full flex flex-col bg-background border-l border-border shrink-0 relative overflow-hidden z-10 shadow-2xl'
      }
    >
      {/* Header - only in panel mode (modal has its own header) */}
      {!isModal && (
        <div className="h-14 border-b border-border px-6 flex items-center gap-3 shrink-0 bg-background/80 backdrop-blur-md sticky top-0 z-20">
          <div className="relative flex h-2 w-2">
            {isLoading ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            )}
          </div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/80">
            AI Architect Copilot
          </span>
        </div>
      )}

      <div
        className={`flex-1 overflow-y-auto p-4 space-y-6 ${isModal ? 'no-scrollbar' : 'custom-scrollbar'} pb-32`}
      >
        {/* Condensed Telemetry Header - only in panel mode */}
        {!isModal && (
          <div className="bg-foreground/[0.02] border border-border p-3 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Est. Cost
              </span>
            </div>
            <span className="text-sm font-bold text-foreground">${metrics.cost}/mo</span>
          </div>
        )}

        {/* Chat Feed */}
        <div className="space-y-6">
          {messages.length === 0 && (
            <div className="text-center p-6 space-y-3">
              <div className="w-12 h-12 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-2 text-primary">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-foreground/90">I am your AI Architect.</h3>
              <p className="text-[12px] text-muted-foreground/70 leading-relaxed">
                Ask me to compare databases, optimize costs, or explain our architecture choices.
              </p>
            </div>
          )}

          <AnimatePresence>
            {messages.map((m: any) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-1 ${m.role === 'user' ? 'bg-foreground/10 text-primary-foreground' : 'bg-primary/20 text-primary'}`}
                >
                  {m.role === 'user' ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                </div>

                <div
                  className={`flex flex-col gap-2 max-w-[85%] ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {m.parts?.map((part: any, i: number) => {
                    if (!part) return null;

                    if (part.type === 'text') {
                      return (
                        <div
                          key={i}
                          className={`p-3 rounded-2xl text-[13px] leading-relaxed ${
                            m.role === 'user'
                              ? 'bg-foreground/10 text-foreground rounded-tr-sm'
                              : 'bg-transparent text-foreground/90 prose prose-invert prose-p:leading-relaxed prose-pre:bg-foreground/5 prose-pre:border prose-pre:border-foreground/10 prose-a:text-primary max-w-none'
                          }`}
                        >
                          {m.role === 'user' ? (
                            part.text
                          ) : (
                            <ReactMarkdown>{part.text}</ReactMarkdown>
                          )}
                        </div>
                      );
                    }

                    const isUpdateArchitectureTool =
                      part.type === 'tool-updateArchitecture' ||
                      (part.type === 'dynamic-tool' && part.toolName === 'updateArchitecture');

                    if (isUpdateArchitectureTool) {
                      const toolInvocation = part.toolInvocation || part;
                      if (!toolInvocation) return null;

                      const toolCallId = toolInvocation.toolCallId;
                      const partState = toolInvocation.state;

                      const isCompleted =
                        toolInvocation.result !== undefined ||
                        toolInvocation.output !== undefined ||
                        partState === 'result' ||
                        partState === 'output-available' ||
                        partState === 'output-error' ||
                        partState === 'output-denied';

                      if (isCompleted) {
                        return (
                          <div
                            key={toolCallId || i}
                            className="bg-success/10 border border-success/20 text-success px-3 py-2 rounded-xl text-[11px] font-bold flex items-center gap-2 mt-2"
                          >
                            <Check className="w-3.5 h-3.5" /> Architecture Updated
                          </div>
                        );
                      }

                      if (
                        partState === 'input-available' ||
                        partState === 'input-streaming' ||
                        partState === 'call'
                      ) {
                        let rawArgs =
                          part.args ||
                          part.arguments ||
                          part.input ||
                          toolInvocation.args ||
                          toolInvocation.arguments ||
                          toolInvocation.input ||
                          {};
                        let args = rawArgs;

                        if (typeof args === 'string') {
                          try {
                            args = JSON.parse(args);
                          } catch (e) {
                            args = {};
                          }
                        }

                        // Defensively extract from an 'architecture' wrapper if the LLM hallucinates one
                        if (args && args.architecture) {
                          args = { ...args, ...args.architecture };
                        }

                        // Ensure we have fallback empty arrays/objects if AI streamed partial response
                        args.nodes = args.nodes || [];
                        args.metrics = args.metrics || {
                          cost: 0,
                          savings: 0,
                          complexity: 0,
                          maintainability: 0,
                          scalability: 0,
                          security: 0,
                        };

                        return (
                          <div
                            key={toolCallId || i}
                            className="bg-primary/10 border border-primary/20 p-3 rounded-xl space-y-3 w-full mt-2"
                          >
                            <div className="flex items-center gap-2 text-primary">
                              <ShieldCheck className="w-4 h-4" />
                              <span className="text-[12px] font-semibold">
                                Suggested Architecture Change
                              </span>
                            </div>

                            <div className="text-[11px] text-muted-foreground/80 bg-background/20 p-3 rounded-lg flex flex-col gap-2 max-h-[200px] overflow-y-auto custom-scrollbar">
                              {args?.nodes?.map((n: any) => (
                                <div
                                  key={n.id}
                                  className="flex justify-between items-center border-b border-border pb-1 last:border-0 last:pb-0"
                                >
                                  <span className="font-semibold text-primary">{n.name}</span>
                                  <span className="text-[9px] uppercase tracking-widest">
                                    {n.category}
                                  </span>
                                </div>
                              ))}
                              {args?.metrics && (
                                <div className="mt-2 pt-2 border-t border-foreground/10 flex justify-between font-semibold text-foreground">
                                  <span>Est. Cost:</span>
                                  <span>${args.metrics.cost}/mo</span>
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                onUpdateArchitecture(args);
                                if (chat.addToolOutput) {
                                  try {
                                    chat.addToolOutput(
                                      toolCallId,
                                      'Architecture updated successfully by user.'
                                    );
                                  } catch (e) {}
                                } else if (chat.addToolResult) {
                                  try {
                                    chat.addToolResult({
                                      toolCallId,
                                      result: 'Architecture updated successfully by user.',
                                    });
                                  } catch (e) {}
                                }
                              }}
                              className="w-full py-2 bg-primary text-primary-foreground font-semibold text-[12px] rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 min-h-[44px]"
                            >
                              Apply Changes
                            </button>
                          </div>
                        );
                      }
                    }
                    return null;
                  })}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Natural Language Command */}
      <div
        className={`absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-background via-background to-transparent pt-12 ${isModal ? 'pb-safe' : ''}`}
      >
        <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl group-focus-within:bg-primary/30 transition-all opacity-0 group-focus-within:opacity-100" />
          <div className="relative flex items-center bg-foreground/5 border border-foreground/10 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)] focus-within:border-primary/50 transition-colors">
            <div className="pl-3 text-muted-foreground/50">
              <Terminal className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder={isLoading ? 'Architect is thinking...' : 'Ask me anything...'}
              className="w-full bg-transparent border-none text-[13px] text-foreground p-3 focus:outline-none placeholder:text-muted-foreground/40 disabled:opacity-50 min-h-[44px]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="pr-3 pl-2 text-primary hover:text-primary/80 transition-colors disabled:opacity-50 min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
