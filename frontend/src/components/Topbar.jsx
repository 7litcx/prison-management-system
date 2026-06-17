import React from 'react';
import { LogOut, UserCircle, Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export default function Topbar({ title, auth, logout }) {
  const { theme, toggleTheme } = useTheme();
  const displayNames = { admin: 'مدير النظام', staff: 'ضابط سجن', visitor: 'زائر' };
  const displayName = auth.username === 'admin' || auth.username === 'staff1' || auth.username === 'visitor1'
    ? displayNames[auth.role] : auth.username;

  return (
    <div className="topbar">
      <div className="topbar-title">{title}</div>
      <div className="topbar-user">
        <button onClick={toggleTheme} className="action-btn" title="تغيير المظهر" style={{ display: 'flex', alignItems: 'center' }}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="user-profile">
          <UserCircle size={22} />
          <span>{displayName}</span>
        </div>
        <button className="btn-logout" onClick={logout}>
          <LogOut size={16} /> تسجيل خروج
        </button>
      </div>
    </div>
  );
}
