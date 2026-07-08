'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type CursorType =
  | 'default'
  | 'button'
  | 'link'
  | 'card'
  | 'input'
  | 'image'
  | 'video'
  | 'code'
  | 'search'
  | 'drag'
  | 'disabled';

interface CursorState {
  type: CursorType;
  label: string | null;
  icon: string | null;
  color: string | null;
  isMagnetic: boolean;
  size: number | null; // Override size if needed
}

interface CursorContextProps {
  state: CursorState;
  setType: (type: CursorType) => void;
  setLabel: (label: string | null) => void;
  setIcon: (icon: string | null) => void;
  setColor: (color: string | null) => void;
  setIsMagnetic: (isMagnetic: boolean) => void;
  setSize: (size: number | null) => void;
  resetCursor: () => void;
}

const defaultState: CursorState = {
  type: 'default',
  label: null,
  icon: null,
  color: null,
  isMagnetic: false,
  size: null,
};

export const CursorContext = createContext<CursorContextProps | undefined>(undefined);

export function CursorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CursorState>(defaultState);

  const setType = (type: CursorType) => setState((s) => ({ ...s, type }));
  const setLabel = (label: string | null) => setState((s) => ({ ...s, label }));
  const setIcon = (icon: string | null) => setState((s) => ({ ...s, icon }));
  const setColor = (color: string | null) => setState((s) => ({ ...s, color }));
  const setIsMagnetic = (isMagnetic: boolean) => setState((s) => ({ ...s, isMagnetic }));
  const setSize = (size: number | null) => setState((s) => ({ ...s, size }));

  const resetCursor = () => setState(defaultState);

  return (
    <CursorContext.Provider
      value={{
        state,
        setType,
        setLabel,
        setIcon,
        setColor,
        setIsMagnetic,
        setSize,
        resetCursor,
      }}
    >
      {children}
    </CursorContext.Provider>
  );
}
