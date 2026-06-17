import React, { useState } from 'react';
import { ShieldCheck, User, Lock, Eye, LogIn, ChevronRight, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Login.css';

export default function Login({ setAuth }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setSelectedRole] = useState('admin');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('username', username);
      setAuth({ token: data.token, role: data.role, username });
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
          <h2 className="login-header-title">تسجيل الدخول</h2>
          <p className="login-header-subtitle">الرجاء إدخال بيانات الاعتماد الخاصة بك للوصول.</p>

          <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', flex: 1}}>
            <div className="login-form-label">نوع الحساب</div>
            <div className="login-role-selection">
              <button type="button" className={`login-role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setSelectedRole('admin')}>
                <ShieldCheck size={24} /> مدير
              </button>
              <button type="button" className={`login-role-btn ${role === 'staff' ? 'active' : ''}`} onClick={() => setSelectedRole('staff')}>
                <User size={24} /> موظف
              </button>
              <button type="button" className={`login-role-btn ${role === 'visitor' ? 'active' : ''}`} onClick={() => setSelectedRole('visitor')}>
                <User size={24} /> زائر
              </button>
            </div>

            <div className="login-input-group">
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

            <div className="login-input-group">
              <label className="login-form-label">كلمة المرور</label>
              <a href="#" className="login-forgot">نسيت؟</a>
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

            <button type="submit" className="login-submit-btn">
              تسجيل الدخول <LogIn size={18} />
            </button>
            
            {role === 'visitor' && (
              <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: '#475569', fontWeight: 500 }}>
                ليس لديك حساب زائر؟ <Link to="/signup" style={{color: '#2563EB', textDecoration: 'none'}}>سجل من هنا</Link>
              </div>
            )}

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
