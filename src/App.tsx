import React, { useEffect, useState } from 'react';
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Sidebar from './components/Sidebar/Sidebar';
import AssessmentBuilder from './pages/AssessmentBuilder/AssessmentBuilder';
import InterviewEvaluation from './pages/InterviewEvaluation/InterviewEvaluation';
import Dashboard from './pages/Dashboard/Dashboard';
import PMSApp from './pages/PMS/PMSApp';
import RequisitionForm from './pages/RequisitionForm/RequisitionForm';
import './index.css';

type FormMode = 'list' | 'add' | 'edit' | 'view';

// ─── Active module ─────────────────────────────────────────────────────────────
// 'TA'  → shows TA sidebar + TA pages
// 'PMS' → shows PMS sidebar + PMS pages (PMSApp handles its own sidebar & routing)

type ActiveModule = 'TA' | 'PMS';

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/assessment-builder': 'Assessment Builder',
  '/interview-evaluation-form': 'Interview Evaluation Form',
};

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState<ActiveModule>('TA');
  const [activePage, setActivePage] = useState('Assessment Builder');
  const [formMode, setFormMode] = useState<FormMode>('list');
  const [pageKey, setPageKey] = useState(0);

  // Sync URL → TA page title on route change
  useEffect(() => {
    if (activeModule !== 'TA') return;

    if (location.pathname === '/') {
      navigate('/dashboard', { replace: true });
      return;
    }

    const pageTitle = routeTitles[location.pathname];
    if (pageTitle) {
      setActivePage(pageTitle);
      setPageKey(prev => prev + 1);
      setFormMode('list');
    }
  }, [location.pathname, navigate, activeModule]);

  const handleGoBack = () => {
    setFormMode('list');
    setPageKey(prev => prev + 1);
  };

  // ── Switch to PMS module ────────────────────────────────────────────────────
  const switchToPMS = () => {
    setActiveModule('PMS');
  };

  // ── Switch back to TA module ────────────────────────────────────────────────
  const switchToTA = () => {
    setActiveModule('TA');
  };

  // ── TA page renderer ────────────────────────────────────────────────────────
  const renderTAPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard key={pageKey} />;
      case 'Assessment Builder':
        return (
          <AssessmentBuilder
            key={pageKey}
            onFormModeChange={mode => setFormMode(mode as FormMode)}
          />
        );
      case 'Interview Evaluation Form':
        return (
          <InterviewEvaluation
            key={pageKey}
            onFormModeChange={mode => setFormMode(mode as FormMode)}
          />
        );
      case 'Requisition Form':
        return (
          <RequisitionForm
            key={pageKey}
            onFormModeChange={mode => setFormMode(mode as FormMode)}
          />
        );
      default:
        return (
          <div className="empty-page">
            <i className="pi pi-inbox" style={{ fontSize: '2.5rem', marginBottom: '14px', color: '#ccc' }} />
            <p>No data available for <strong>{activePage}</strong></p>
          </div>
        );
    }
  };

  return (
    <div className="layout-wrapper">

      {/* ── Navbar — pass module switchers so PMS/TA tabs work ── */}
      <Navbar
        activeModule={activeModule}
        onSwitchToPMS={switchToPMS}
        onSwitchToTA={switchToTA}
      />

      <div className="layout-body">

        {/* ════════════════════════════════════════
            PMS MODULE
            PMSApp renders its own sidebar + content
        ════════════════════════════════════════ */}
        {activeModule === 'PMS' && <PMSApp />}

        {/* ════════════════════════════════════════
            TA MODULE
            Original sidebar + content
        ════════════════════════════════════════ */}
        {activeModule === 'TA' && (
          <>
            <Sidebar
              activePage={activePage}
              setActivePage={page => {
                setActivePage(page);
                setFormMode('list');
                setPageKey(prev => prev + 1);
              }}
            />

            <div className="layout-content">

              {/* Breadcrumb */}
              <div className="breadcrumb-nav">
                <span style={{ color: '#181818', cursor: 'pointer' }} onClick={handleGoBack}>
                  TA
                </span>
                <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
                <span style={{ color: '#181818', cursor: 'pointer' }} onClick={handleGoBack}>
                  Configurations
                </span>
                <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
                <span
                  style={{
                    color: formMode === 'list' ? '#00897b' : '#181818',
                    fontWeight: formMode === 'list' ? 600 : 400,
                    cursor: formMode !== 'list' ? 'pointer' : 'default',
                  }}
                  onClick={() => { if (formMode !== 'list') handleGoBack(); }}
                >
                  {activePage}
                </span>
                {formMode !== 'list' && (
                  <>
                    <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
                    <span style={{ color: '#00897b', fontWeight: 600 }}>
                      {formMode === 'add' ? 'Add' : formMode === 'edit' ? 'Edit' : 'View'}
                    </span>
                  </>
                )}
              </div>

              {/* Page Title */}
              <h4 className="page-title">{activePage}</h4>

              {/* Page Content */}
              {renderTAPage()}

            </div>
          </>
        )}

      </div>

      <div className="layout-footer">
        © 2025 Novanta, All rights reserved
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;