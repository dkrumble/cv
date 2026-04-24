import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { MOCK_PLAYBOOK, MOCK_LIVE_DATA } from '../data/mockData';

const AppContext = createContext(null);

const LS_PLAYBOOK = 'spd_playbook_v1';
const LS_LIVE     = 'spd_live_data_v1';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [playbook, setPlaybookRaw]   = useState(() => load(LS_PLAYBOOK, MOCK_PLAYBOOK));
  const [liveData, setLiveDataRaw]   = useState(() => load(LS_LIVE, MOCK_LIVE_DATA));
  const [activeTab, setActiveTab]    = useState('dashboard');

  const setPlaybook = useCallback((val) => {
    const next = typeof val === 'function' ? val(playbook) : val;
    setPlaybookRaw(next);
    localStorage.setItem(LS_PLAYBOOK, JSON.stringify(next));
  }, [playbook]);

  const setLiveData = useCallback((val) => {
    const next = typeof val === 'function' ? val(liveData) : val;
    setLiveDataRaw(next);
    localStorage.setItem(LS_LIVE, JSON.stringify(next));
  }, [liveData]);

  const importPlaybook = useCallback((json) => {
    try {
      const data = typeof json === 'string' ? JSON.parse(json) : json;
      const pb = data.playbook || data;
      setPlaybook(pb);
      if (data.liveData) setLiveData(data.liveData);
      return true;
    } catch {
      return false;
    }
  }, [setPlaybook, setLiveData]);

  const exportPlaybookJSON = useCallback(() => {
    const payload = { playbook, liveData };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const name = playbook?.facility?.name?.replace(/\s+/g, '_') || 'SPD';
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `playbook_${name}_${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [playbook, liveData]);

  return (
    <AppContext.Provider value={{
      playbook, setPlaybook,
      liveData, setLiveData,
      activeTab, setActiveTab,
      importPlaybook,
      exportPlaybookJSON,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
