import React from 'react';

export default function StatCard({ title, value, sub, icon, iconClass }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <span className="stat-label">{title}</span>
        <span className="stat-value">{value}</span>
        <span className="stat-sub">{sub}</span>
      </div>
      <div className={`stat-icon ${iconClass}`}>{icon}</div>
    </div>
  );
}
