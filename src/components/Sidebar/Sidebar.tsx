import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const subMenuItems = [
  'Candidate Application Form',
  'Result Type',
  'Interview Type',
  'Interview Evaluation Form',
  // 'Question Template Configuration',
  'Assessment Builder',
  'Interview Round',
  'Requisition Form',
  'Recruitment Workflow',
  'Recruitment Lead',
  'Internal Recruiter',
  'RD-JD Consideration',
  'Requisition Allotment Rule',
  'Hiring Manager',
  'Interview panel',
  'Sourcing Distribution Rule',
  'Screening Sheet',
  'Salary Proposal',
  'Admin Settings',
];

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

const pageRoutes: Record<string, string> = {
  'Dashboard': '/dashboard',
  'Assessment Builder': '/assessment-builder',
  'Interview Evaluation Form': '/interview-evaluation-form',
  // 'Question Template Configuration': '/question-template-config',
};

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const [expandedMenu, setExpandedMenu] = useState<string>('Configurations');

  return (
    <div className="sidebar-wrapper" style={{ background: '#fff' }}>

      {/* Search Bar */}
      <div className="sidebar-search">
        <div className="search-box">
          <i className="pi pi-search" style={{ color: '#888', fontSize: '13px' }} />
          <input type="text" placeholder="Search" />
        </div>
      </div>

      {/* Menu Items */}
      <ul className="sidebar-menu">

        {/* Dashboard */}
        <li className={`menu-item ${activePage === 'Dashboard' ? 'menu-active' : ''}`}>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `menu-link ${isActive ? 'menu-active' : ''}`}
            onClick={() => setActivePage('Dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'inherit', width: '100%' }}
          >
            <i className="pi pi-th-large" />
            <span>Dashboard</span>
          </NavLink>
        </li>

        {/* Configurations */}
        <li
          className={`menu-item ${expandedMenu === 'Configurations' ? 'menu-active' : ''}`}
          onClick={() =>
            setExpandedMenu(expandedMenu === 'Configurations' ? '' : 'Configurations')
          }
        >
          <i className="pi pi-cog" />
          <span>Configurations</span>
          <i
            className={`pi ${expandedMenu === 'Configurations' ? 'pi-chevron-up' : 'pi-chevron-down'} ms-auto`}
            style={{ fontSize: '11px' }}
          />
        </li>

        {/* Configurations Submenu */}
        {expandedMenu === 'Configurations' && (
          <ul className="submenu-list">
            {subMenuItems.map((sub, j) => {
              const route = pageRoutes[sub];
              return route ? (
                <li
                  key={j}
                  className={`submenu-item ${activePage === sub ? 'submenu-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePage(sub);
                  }}
                >
                  <NavLink
                    to={route}
                    className={() => `submenu-link`}
                    onClick={() => setActivePage(sub)}
                  >
                    {sub}
                  </NavLink>
                </li>
              ) : (
                <li
                  key={j}
                  className={`submenu-item ${activePage === sub ? 'submenu-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePage(sub);
                  }}
                >
                  {sub}
                </li>
              );
            })}
          </ul>
        )}

        {/* Vendor & External Management */}
        <li className="menu-item">
          <i className="pi pi-users" />
          <span>Vendor & External Management</span>
        </li>

      </ul>
    </div>
  );
};

export default Sidebar;