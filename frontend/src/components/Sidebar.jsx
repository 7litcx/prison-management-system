import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Building, FileBarChart, LogOut, Calendar } from 'lucide-react';

export default function Sidebar({ role, logout }) {
  const location = useLocation();

  const getNavItems = () => {
    if (role === 'admin') {
      return [
        { name: 'لوحة التحكم', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'إدارة الموظفين', path: '/staff', icon: <Users size={20} /> },
        { name: 'المنشآت', path: '/facilities', icon: <Building size={20} /> },
        { name: 'التقارير', path: '/reports', icon: <FileBarChart size={20} /> },
      ];
    } else if (role === 'staff') {
      return [
        { name: 'لوحة التحكم', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'النزلاء', path: '/inmates', icon: <Users size={20} /> },
        { name: 'الزنازين', path: '/facilities', icon: <Building size={20} /> },
        { name: 'الزيارات', path: '/visits', icon: <Calendar size={20} /> },
      ];
    } else {
      return [
        { name: 'لوحة التحكم', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'طلب زيارة', path: '/visits', icon: <Calendar size={20} /> },
      ];
    }
  }

  const roleLabels = { 'admin': 'المدير', 'staff': 'الموظف', 'visitor': 'الزائر' };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        نظام السجون - {roleLabels[role]}
      </div>
      <div className="sidebar-menu">
        {getNavItems().map(item => (
          <Link key={item.path} to={item.path} className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}>
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={logout} className="sidebar-item" style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
          <LogOut size={20} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
}
