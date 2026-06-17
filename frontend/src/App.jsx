import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Login from './components/Login';
import Signup from './components/Signup';
import PageLayout from './components/PageLayout';

import DashboardGeneral from './pages/DashboardGeneral';
import VisitorPortal from './pages/VisitorPortal';
import StaffManagement from './pages/StaffManagement';
import FacilitiesManagement from './pages/FacilitiesManagement';
import InmatesManagement from './pages/InmatesManagement';
import VisitsStaffManagement from './pages/VisitsStaffManagement';
import ReportsManagement from './pages/ReportsManagement';

// New Pages
import VisitRequest from './pages/VisitRequest';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import InmateSearch from './pages/InmateSearch';

function App() {
  const [auth, setAuth] = useState({ 
    token: localStorage.getItem('token') || '', 
    role: localStorage.getItem('role') || '', 
    username: localStorage.getItem('username') || '' 
  });
  
  const logout = () => { 
    localStorage.clear(); 
    setAuth({ token: '', role: '', username: '' }); 
    window.location.href = '/login';
  };

  const isStaffOrAdmin = auth.token && (auth.role === 'admin' || auth.role === 'staff');

  return (
    <>
      <Toaster position="top-right" toastOptions={{ 
        style: { background: 'var(--bg-card)', color: 'var(--text-main)' } 
      }} />
      <Router>
        <Routes>
          {/* Public / Visitor Routes */}
        <Route path="/" element={
          !auth.token ? <Navigate to="/login" /> : (isStaffOrAdmin ? <Navigate to="/dashboard" /> : <VisitorPortal auth={auth} logout={logout} />)
        } />
        
        <Route path="/faq" element={<FAQ auth={auth} logout={logout} />} />
        
        <Route path="/request-visit" element={<VisitRequest auth={auth} logout={logout} />} />

        <Route path="/contact" element={<Contact auth={auth} logout={logout} />} />

        <Route path="/search-inmate" element={<InmateSearch auth={auth} logout={logout} />} />
        
        <Route path="/login" element={
          auth.token ? <Navigate to="/" /> : <Login setAuth={setAuth} />
        } />
        
        <Route path="/signup" element={
          auth.token ? <Navigate to="/" /> : <Signup setAuth={setAuth} />
        } />

        {/* Dashboard Routes for Admin/Staff */}
        <Route path="/dashboard" element={
          isStaffOrAdmin ? 
          <PageLayout auth={auth} logout={logout} title={auth.role === 'admin' ? 'لوحة تحكم المشرف' : 'لوحة تحكم الموظف'}>
            <DashboardGeneral auth={auth} />
          </PageLayout> : <Navigate to="/login" />
        } />
        
        <Route path="/staff" element={
          (auth.token && auth.role === 'admin') ? 
          <PageLayout auth={auth} logout={logout} title="إدارة الموظفين">
            <StaffManagement token={auth.token} />
          </PageLayout> : <Navigate to="/" />
        } />
        
        <Route path="/inmates" element={
          isStaffOrAdmin ? 
          <PageLayout auth={auth} logout={logout} title="إدارة النزلاء">
            <InmatesManagement token={auth.token} />
          </PageLayout> : <Navigate to="/" />
        } />
        
        <Route path="/facilities" element={
          isStaffOrAdmin ? 
          <PageLayout auth={auth} logout={logout} title="إدارة المنشآت">
            <FacilitiesManagement token={auth.token} />
          </PageLayout> : <Navigate to="/" />
        } />
        
        <Route path="/visits" element={
          isStaffOrAdmin ? 
          <PageLayout auth={auth} logout={logout} title="إدارة طلبات الزيارة">
            <VisitsStaffManagement token={auth.token} />
          </PageLayout> : <Navigate to="/" />
        } />
        
        <Route path="/reports" element={
          (auth.token && auth.role === 'admin') ? 
          <PageLayout auth={auth} logout={logout} title="System Reports">
            <ReportsManagement token={auth.token} />
          </PageLayout> : <Navigate to="/" />
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
