import { AppProvider, useApp } from './context/AppContext';
import PlaybookBuilder from './components/PlaybookBuilder/PlaybookBuilder';
import Dashboard from './components/Dashboard/Dashboard';
import './styles/theme.css';

function AppShell() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="app-wrapper">
      <nav className="app-nav">
        <div className="logo">SPD OpsCenter</div>
        <div className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`nav-tab ${activeTab === 'playbook' ? 'active' : ''}`}
            onClick={() => setActiveTab('playbook')}
          >
            Playbook Builder
          </button>
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-dim)' }}>
          Sterile Processing Dept — Capacity Planning
        </div>
      </nav>

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'playbook'  && <PlaybookBuilder />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
