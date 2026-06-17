import React from 'react';
import { Landmark } from 'lucide-react';
import '../pages/VisitorPortal.css'; // Importing styles from VisitorPortal.css

export default function VisitorFooter() {
  return (
    <footer className="vp-footer">
      <div className="vp-footer-brand">
        <div className="vp-footer-brand-title" style={{ color: 'var(--text-main)' }}>
          <Landmark size={18} /> بوابة الزوار الرسمية
        </div>
        <div className="vp-footer-copyright">
          © 2024 إدارة مراكز الإصلاح والتأهيل.
        </div>
      </div>
      <div className="vp-footer-links">
        <a href="#">سياسة الخصوصية</a>
        <a href="#">الشروط</a>
        <a href="#">إمكانية الوصول</a>
        <a href="#">الدعم الفني</a>
      </div>
    </footer>
  );
}
