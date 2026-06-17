import React from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function PageLayout({ auth, logout, title, children }) {
  return (
    <div className="app-layout">
      <Sidebar role={auth.role} logout={logout} />
      <div className="main-content">
        <Topbar title={title} auth={auth} logout={logout} />
        {children}
      </div>
    </div>
  );
}
