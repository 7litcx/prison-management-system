import React, { useState } from 'react';
import { ShieldCheck, User, Lock, Eye, LogIn, ChevronRight, Settings, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

export default function Signup({ setAuth }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Signup failed');
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('username', username);
      setAuth({ token: data.token, role: data.role, username });
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-page-container">
      <div className="login-card-wrapper">
        
        {/* Left Side */}
        <div className="login-left-panel">
          <div className="login-brand">
            <ShieldCheck size={28} color="#FFF" />
            نظام السجون المركزي
          </div>
          <div className="login-hero-title">البنية التنظيمية</div>
          <p className="login-hero-text">
            إدارة متطورة للمرافق وتنظيم آمن للنزلاء والزيارات.
          </p>

          <div className="login-status-box">
            <div className="login-status-label">حالة الأمان</div>
            <div className="login-status-value">
              <div className="login-status-dot"></div>
              النظام يعمل بالكامل
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="login-right-panel">
          <h2 className="login-header-title">إنشاء حساب زائر</h2>
          <p className="login-header-subtitle">قم بإنشاء حساب لجدولة وإدارة الزيارات الخاصة بك.</p>

          <form onSubmit={handleSignup} style={{display: 'flex', flexDirection: 'column', flex: 1}}>
            <div className="login-input-group" style={{marginTop: '2rem'}}>
              <label className="login-form-label">اسم المستخدم</label>
              <div className="login-input-wrapper">
                <User size={18} className="login-input-icon" />
                <input 
                  type="text" 
                  className="login-input" 
                  placeholder="مثال: ahmad123" 
                  value={username} onChange={e => setUsername(e.target.value)} required 
                />
              </div>
            </div>

            <div className="login-input-group" style={{marginTop: '1.5rem'}}>
              <label className="login-form-label">كلمة المرور</label>
              <div className="login-input-wrapper">
                <Lock size={18} className="login-input-icon" />
                <input 
                  type="password" 
                  className="login-input" 
                  placeholder="••••••••" 
                  value={password} onChange={e => setPassword(e.target.value)} required 
                />
                <Eye size={18} style={{position: 'absolute', right: '1rem', color: '#94A3B8', cursor: 'pointer'}} />
              </div>
            </div>

            {error && <div style={{color: '#EF4444', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600}}>{error}</div>}

            <button type="submit" className="login-submit-btn" style={{marginTop: '2rem'}}>
              إنشاء حساب <UserPlus size={18} />
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#475569', fontWeight: 500 }}>
              لديك حساب بالفعل؟ <Link to="/login" style={{color: '#2563EB', textDecoration: 'none'}}>سجل دخولك هنا</Link>
            </div>

            <div style={{ flex: 1 }}></div>
            <div className="login-footer-links">
              <span>الدعم الفني</span>
              <span>الخصوصية</span>
              <span>الشروط</span>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
