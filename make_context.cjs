const fs = require('fs');
let content = fs.readFileSync('src/hooks/useAppState.tsx', 'utf8');

// Replace "export function useAppState()" with "function useAppStateInternal()"
content = content.replace('export function useAppState() {', 'export function useAppStateInternal() {');

// Add Context and Provider at the bottom
const contextCode = `
import { createContext, useContext } from 'react';

type AppState = ReturnType<typeof useAppStateInternal>;

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const state = useAppStateInternal();
  return <AppContext.Provider value={state}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
}
`;

content = content + contextCode;

// Fix imports in useAppState to include createContext and useContext
if (!content.includes('createContext')) {
  content = content.replace("import { useState, useRef, useCallback, useEffect } from 'react';", "import { useState, useRef, useCallback, useEffect, createContext, useContext } from 'react';");
}

fs.writeFileSync('src/hooks/useAppState.tsx', content);
