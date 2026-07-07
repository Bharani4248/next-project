import React from 'react';
import logo from '../../assets/icons/novanta.svg';
import './Navbar.css';

const navTabs = [
  { label: 'CORE+OD', fullLabel: 'CORE+OD', icon: 'pi-th-large', key: 'CORE+OD' },
  { label: 'TA', fullLabel: 'Talent Acquisition', icon: 'pi-users', key: 'TA' },
  { label: 'PMS', fullLabel: 'Performance Management System', icon: 'pi-chart-bar', key: 'PMS' },
  { label: 'CLM', fullLabel: 'CLM', icon: 'pi-file', key: 'CLM' },
  { label: 'EE', fullLabel: 'EE', icon: 'pi-heart', key: 'EE' },
  { label: 'CPSM', fullLabel: 'CPSM', icon: 'pi-briefcase', key: 'CPSM' },
];

interface NavbarProps {
  activeModule?: string;
  onSwitchToPMS?: () => void;
  onSwitchToTA?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeModule, onSwitchToPMS, onSwitchToTA }) => {
  return (
    <div className="navbar-wrapper">

      {/* Logo */}
      <div className="navbar-logo">
        <img
          src={logo}
          alt="Novanta Logo"
          style={{ height: '45px', width: '140px' }}
        />
      </div>

      {/* Hamburger */}
      <div className="navbar-hamburger">
        <i className="pi pi-bars" />
      </div>

      {/* Nav Tabs */}
      <div className="navbar-tabs">
        {navTabs.map((tab, i) => {
          const isActive =
            (tab.key === 'PMS' && activeModule === 'PMS') ||
            (tab.key === 'TA' && activeModule === 'TA');

          return (
            <div
              key={i}
              className={`nav-tab-item ${isActive ? 'nav-tab-active' : ''}`}
              onClick={() => {
                if (tab.key === 'PMS') onSwitchToPMS?.();
                else if (tab.key === 'TA') onSwitchToTA?.();
              }}
            >
              <i className={`pi ${tab.icon}`} />
              {/* Active = full name, Inactive = short name */}
              <span>{isActive ? tab.fullLabel : tab.label}</span>
            </div>
          );
        })}
      </div>

      {/* Right Side */}
      <div className="navbar-right">

        {/* OU Section Button */}
        <div className="btn-ou-section">
          <i className="pi pi-th-large" />
          <span>OU Section</span>
        </div>

        {/* Settings Icon */}
        <div className="navbar-icon-btn">
          <i className="pi pi-cog" />
        </div>

        {/* Bell Icon with Badge */}
        <div className="navbar-icon-btn" style={{ position: 'relative' }}>
          <i className="pi pi-bell" />
          <span className="bell-badge">10</span>
        </div>

        {/* Avatar */}
        <div className="navbar-avatar">
          <i className="pi pi-user" />
        </div>

      </div>
    </div>
  );
};

export default Navbar;