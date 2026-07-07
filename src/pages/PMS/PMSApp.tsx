import React, { useState } from 'react';
import PMSSidebar from '../../components/PMSSidebar/PMSSidebar';
import QuestionTemplateConfig from '../QuestionTemplateConfig/QuestionTemplateConfig';
import PerformanceRecommendationConfig from './PerformanceRecommendationConfig';
// ─── Types ────────────────────────────────────────────────────────────────────

type FormMode = 'list' | 'add' | 'edit' | 'view';

// ─── Page title map ───────────────────────────────────────────────────────────

const PMS_PAGE_TITLES: Record<string, string> = {
  'Question Template Configuration': 'Question Template Configuration',
  'Performance Recommendation Configuration': 'Performance Recommendation Configuration',
  'PMS Dashboard': 'Dashboard',
  'PMS Configuration': 'Configuration',
  'Goal Management': 'Goal Management',
  'Goal Library': 'Goal Library',
  'Performance Evaluation': 'Performance Evaluation',
  'Job Performance': 'Job Performance',
};

// ─── Component ────────────────────────────────────────────────────────────────

const PMSApp: React.FC = () => {
  const [activePage, setActivePage] = useState('Question Template Configuration');
  const [formMode, setFormMode] = useState<FormMode>('list');
  const [pageKey, setPageKey] = useState(0);

  const handleSetActivePage = (page: string) => {
    setActivePage(page);
    setFormMode('list');
    setPageKey(k => k + 1);
  };

  const handleGoBack = () => {
    setFormMode('list');
    setPageKey(k => k + 1);
  };

  // ── Breadcrumb segments ──────────────────────────────────────────────────
  // PMS > Performance Feedback > Question Template Configuration  (> Add/Edit)
  const isPerfFeedbackPage = activePage === 'Question Template Configuration';
  const isMasterMgmtPage = activePage === 'Performance Recommendation Configuration';

  // ── Page renderer ─────────────────────────────────────────────────────────
  const renderPage = () => {
    switch (activePage) {
      case 'Question Template Configuration':
        return (
          <QuestionTemplateConfig
            key={pageKey}
            onFormModeChange={mode => setFormMode(mode as FormMode)}
          />
        );

      case 'Performance Recommendation Configuration':
        return (
          <PerformanceRecommendationConfig
            key={pageKey}
            onFormModeChange={mode => setFormMode(mode as FormMode)}
          />
        );
      default:
        return (
          <div className="empty-page">
            <i
              className="pi pi-inbox"
              style={{ fontSize: '2.5rem', marginBottom: '14px', color: '#ccc' }}
            />
            <p>
              No data available for <strong>{activePage}</strong>
            </p>
          </div>
        );
    }
  };

  return (
    <div style={{ display: 'flex', flex: 1, alignItems: 'stretch' }}>

      {/* ── PMS Sidebar ── */}
      <PMSSidebar
        activePage={activePage}
        setActivePage={handleSetActivePage}
      />

      {/* ── Content area ── */}
      <div className="layout-content">

        {/* ── Breadcrumb ── */}
        <div className="breadcrumb-nav">

          {/* PMS */}
          <span style={{ color: '#181818', cursor: 'pointer' }} onClick={handleGoBack}>
            PMS
          </span>

          {/* Performance Feedback (only for pages under that group) */}
          {isPerfFeedbackPage && (
            <>
              <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
              <span style={{ color: '#181818', cursor: 'pointer' }} onClick={handleGoBack}>
                Performance Feedback
              </span>
            </>
          )}

          {/* Master Management (only for pages under that group) */}
          {isMasterMgmtPage && (
            <>
              <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
              <span style={{ color: '#181818', cursor: 'pointer' }} onClick={handleGoBack}>
                Master Management
              </span>
            </>
          )}

          <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />

          {/* Active page */}
          <span
            style={{
              color: formMode === 'list' ? '#00897b' : '#181818',
              fontWeight: formMode === 'list' ? 600 : 400,
              cursor: formMode !== 'list' ? 'pointer' : 'default',
            }}
            onClick={() => { if (formMode !== 'list') handleGoBack(); }}
          >
            {PMS_PAGE_TITLES[activePage] ?? activePage}
          </span>

          {/* Add / Edit / View segment */}
          {formMode !== 'list' && (
            <>
              <i className="pi pi-chevron-right mx-1" style={{ fontSize: '10px', color: '#181818' }} />
              <span style={{ color: '#00897b', fontWeight: 600 }}>
                {formMode === 'add' ? 'Add' : formMode === 'edit' ? 'Edit' : 'View'}
              </span>
            </>
          )}

        </div>

        {/* ── Page title ── */}
        <h4 className="page-title">{PMS_PAGE_TITLES[activePage] ?? activePage}</h4>

        {/* ── Page content ── */}
        {renderPage()}

      </div>
    </div>
  );
};

export default PMSApp;