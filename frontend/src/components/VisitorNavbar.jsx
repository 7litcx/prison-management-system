import React, { useState } from 'react';
import { Landmark, Globe, Menu, X, Sun, Moon } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import './VisitorNavbar.css';

export default function VisitorNavbar({ auth, logout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className={`vp-nav ${isMobileMenuOpen ? 'menu-open' : ''}`}>
      <div className="vp-brand" onClick={() => { navigate('/'); closeMenu(); }} style={{ cursor: 'pointer' }}>
        <Landmark size={24} color="#FFF" />
        <span>بوابة <span style={{ color: '#3B82F6' }}>الزوار</span></span>
      </div>

      <button className="vp-mobile-toggle" onClick={toggleMenu}>
        {isMobileMenuOpen ? <X size={28} color="#FFF" /> : <Menu size={28} color="#FFF" />}
      </button>

      <div className={`vp-links ${isMobileMenuOpen ? 'open' : ''}`}>
        <Link to="/" className={`vp-link ${location.pathname === '/' ? 'active' : ''}`} onClick={closeMenu}>حالة الزيارة</Link>
        <Link to="/search-inmate" className={`vp-link ${location.pathname === '/search-inmate' ? 'active' : ''}`} onClick={closeMenu}>البحث عن نزيل</Link>
        <Link to="/faq" className={`vp-link ${location.pathname === '/faq' ? 'active' : ''}`} onClick={closeMenu}>قواعد الزيارة</Link>
        <Link to="/contact" className={`vp-link ${location.pathname === '/contact' ? 'active' : ''}`} onClick={closeMenu}>تواصل معنا</Link>
      </div>
      <div className={`vp-actions ${isMobileMenuOpen ? 'open' : ''}`}>
        <button onClick={toggleTheme} className="vp-icon-btn" title="تغيير المظهر">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {auth?.token ? (
          <button className="vp-login-btn" onClick={() => { logout(); closeMenu(); }}>تسجيل الخروج</button>
        ) : (
          <button className="vp-login-btn" onClick={() => { navigate('/login'); closeMenu(); }}>تسجيل الدخول</button>
        )}
      </div>
    </nav>
  );
}
