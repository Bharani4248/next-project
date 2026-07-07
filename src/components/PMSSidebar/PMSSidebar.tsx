import React, { useState } from 'react';
import './PMSSidebar.css';

// ─── Sidebar menu structure (matches sample screen exactly) ──────────────────
//
//  Dashboard
//  Configuration
//  Goal Management
//  Goal Library
//  Performance Feedback  ← expandable group
//    ├── Master Configuration      (non-clickable label)
//    └── Question Template Configuration  ← our page
//  Performance Evaluation
//  Job Performance

interface PMSSidebarProps {
    activePage: string;
    setActivePage: (page: string) => void;
}

// Top-level items that are just plain nav (no submenu)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const topItems = [
    { label: 'Dashboard', icon: 'pi-th-large' },
    { label: 'Configuration', icon: 'pi-cog' },
    { label: 'Goal Management', icon: 'pi-flag' },
    { label: 'Goal Library', icon: 'pi-book' },
    { label: 'Performance Evaluation', icon: 'pi-chart-line' },
    { label: 'Job Performance', icon: 'pi-briefcase' },
];

// Submenu items under "Performance Feedback"
const perfFeedbackSubItems = [
    { label: 'Question Template Configuration', isClickable: true },
];

const PMSSidebar: React.FC<PMSSidebarProps> = ({ activePage, setActivePage }) => {
    const [search, setSearch] = useState('');
    const [perfFeedbackOpen, setPerfFeedbackOpen] = useState(true); // open by default

    // Determine if Performance Feedback group is active
    const perfFeedbackActive = perfFeedbackSubItems.some(s => s.label === activePage);

    return (
        <div className="pms-sidebar-wrapper">

            {/* ── Search ── */}
            <div className="sidebar-search" style={{ padding: '0 14px 10px 14px' }}>
                <div className="search-box">
                    <i className="pi pi-search" style={{ color: '#888', fontSize: '13px' }} />
                    <input type="text" placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            {/* ── Menu ── */}
            <ul className="pms-sidebar-menu">

                {/* Dashboard */}
                <li
                    className={`pms-menu-item ${activePage === 'PMS Dashboard' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('PMS Dashboard')}
                >
                    <i className="pi pi-th-large" />
                    <span>Dashboard</span>
                </li>

                {/* Configuration */}
                <li
                    className={`pms-menu-item ${activePage === 'PMS Configuration' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('PMS Configuration')}
                >
                    <i className="pi pi-cog" />
                    <span>Configuration</span>
                </li>

                {/* Goal Management */}
                <li
                    className={`pms-menu-item ${activePage === 'Goal Management' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('Goal Management')}
                >
                    <i className="pi pi-flag" />
                    <span>Goal Management</span>
                </li>

                {/* Goal Library */}
                <li
                    className={`pms-menu-item ${activePage === 'Goal Library' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('Goal Library')}
                >
                    <i className="pi pi-book" />
                    <span>Goal Library</span>
                </li>

                {/* Master Management */}
                <li
                    className={`pms-menu-item ${activePage === 'Performance Recommendation Configuration' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('Performance Recommendation Configuration')}
                >
                    <i className="pi pi-cog" />
                    <span>Master Management</span>
                </li>

                {/* Performance Feedback — expandable ── */}
                <li
                    className={`pms-menu-item ${perfFeedbackActive ? 'pms-menu-active' : ''}`}
                    onClick={() => setPerfFeedbackOpen(o => !o)}
                >
                    <i className="pi pi-chart-bar" />
                    <span style={{ flex: 1 }}>Performance Feedback</span>
                    <i
                        className={`pi ${perfFeedbackOpen ? 'pi-chevron-up' : 'pi-chevron-down'}`}
                        style={{ fontSize: '11px', marginLeft: 'auto' }}
                    />
                </li>

                {/* Performance Feedback submenu */}
                {perfFeedbackOpen && (
                    <ul className="pms-submenu-list">

                        {/* Master Configuration — non-clickable label */}
                        <li className="pms-submenu-section-label">Master Configuration</li>

                        {/* Question Template Configuration */}
                        <li
                            className={`pms-submenu-item ${activePage === 'Question Template Configuration' ? 'pms-submenu-active' : ''
                                }`}
                            onClick={() => setActivePage('Question Template Configuration')}
                        >
                            Question Template Configuration
                        </li>

                    </ul>
                )}

                {/* Performance Evaluation */}
                <li
                    className={`pms-menu-item ${activePage === 'Performance Evaluation' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('Performance Evaluation')}
                >
                    <i className="pi pi-chart-line" />
                    <span>Performance Evaluation</span>
                </li>

                {/* Job Performance */}
                <li
                    className={`pms-menu-item ${activePage === 'Job Performance' ? 'pms-menu-active' : ''}`}
                    onClick={() => setActivePage('Job Performance')}
                >
                    <i className="pi pi-briefcase" />
                    <span>Job Performance</span>
                </li>

            </ul>
        </div>
    );
};

export default PMSSidebar;