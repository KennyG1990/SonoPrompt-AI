import React, { createContext, useContext, useState, useEffect } from 'react';

interface ProjectVaultState {
  dawProjects: any[];
  setDawProjects: React.Dispatch<React.SetStateAction<any[]>>;
  activeProjectId: string | null;
  setActiveProjectId: React.Dispatch<React.SetStateAction<string | null>>;
  saveProjectName: string;
  setSaveProjectName: React.Dispatch<React.SetStateAction<string>>;
  isProjectDrawerOpen: boolean;
  setIsProjectDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ProjectVaultContext = createContext<ProjectVaultState | null>(null);

export function useProjectVaultInternal() {
  const [dawProjects, setDawProjects] = useState<any[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [saveProjectName, setSaveProjectName] = useState('');
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);

  useEffect(() => {
    const savedProjects = localStorage.getItem('daw-projects');
    if (savedProjects) {
      try {
        setDawProjects(JSON.parse(savedProjects));
      } catch (e) {
        console.error('Failed to load projects', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('daw-projects', JSON.stringify(dawProjects));
  }, [dawProjects]);

  return {
    dawProjects, setDawProjects,
    activeProjectId, setActiveProjectId,
    saveProjectName, setSaveProjectName,
    isProjectDrawerOpen, setIsProjectDrawerOpen
  };
}

export function ProjectVaultProvider({ children }: { children: React.ReactNode }) {
  const state = useProjectVaultInternal();
  return <ProjectVaultContext.Provider value={state}>{children}</ProjectVaultContext.Provider>;
}

export function useProjectVault() {
  const context = useContext(ProjectVaultContext);
  if (!context) {
    throw new Error('useProjectVault must be used within a ProjectVaultProvider');
  }
  return context;
}
