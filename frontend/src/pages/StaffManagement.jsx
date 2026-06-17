import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { fetchApi } from '../utils/api';

export default function StaffManagement({ token }) {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ id: '', name: '', position: '', department: '', email: '', hire_date: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchStaff = () => fetchApi('/api/staff', token).then(setStaff).catch(console.error);

  useEffect(() => {
    fetchStaff();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await fetchApi(`/api/staff/${form.id}`, token, 'PUT', form);
      } else {
        const res = await fetchApi('/api/staff', token, 'POST', form);
        alert(res.message); // Alert the default password to the admin
      }
      setShowModal(false);
      fetchStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
      try {
        await fetchApi(`/api/staff/${id}`, token, 'DELETE');
        fetchStaff();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const openAdd = () => {
    setForm({ id: '', name: '', position: '', department: '', email: '', hire_date: '' });
    setIsEditing(false);
    setShowModal(true);
  };

  const openEdit = (s) => {
    setForm(s);
    setIsEditing(true);
    setShowModal(true);
  };

  return (
    <div className="page-content">
      <div className="card">
        <div className="table-header">
          <div className="card-title" style={{ margin: 0 }}>إدارة الموظفين</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', right: 10, top: 10, color: '#94a3b8' }} />
              <input type="text" className="table-search" placeholder="البحث عن الموظفين..." style={{ paddingRight: '2.5rem' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={openAdd}><Plus size={18} /> إضافة موظف</button>
          </div>
        </div>
        
        <div className="table-wrapper">
          <table>
            <thead><tr><th>الرقم</th><th>الاسم</th><th>المنصب</th><th>القسم</th><th>البريد الإلكتروني</th><th>تاريخ التعيين</th><th>الإجراءات</th></tr></thead>
            <tbody>
              {staff.filter(s => (s.name||'').toLowerCase().includes(searchTerm.toLowerCase()) || (s.id||'').toLowerCase().includes(searchTerm.toLowerCase()) || (s.department||'').toLowerCase().includes(searchTerm.toLowerCase())).map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: '#111827' }}>{s.id}</td>
                  <td>{s.name}</td>
                  <td><span className="badge badge-staff">{s.position}</span></td>
                  <td>{s.department}</td>
                  <td>{s.email}</td>
                  <td>{s.hire_date}</td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="action-btn edit" onClick={() => openEdit(s)}><Edit size={16} /></button>
                    <button className="action-btn delete" onClick={() => handleDelete(s.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && <tr><td colSpan="7" style={{textAlign:'center', padding:'2rem'}}>لا يوجد موظفين في قاعدة البيانات</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div className="card" style={{ width: '400px' }}>
            <h2>{isEditing ? 'تعديل موظف' : 'إضافة موظف جديد'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <input type="text" className="form-input" placeholder="رقم الموظف (مثال: STF003)" value={form.id} onChange={e => setForm({...form, id: e.target.value})} disabled={isEditing} required />
              <input type="text" className="form-input" placeholder="الاسم الكامل" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <input type="text" className="form-input" placeholder="المنصب" value={form.position} onChange={e => setForm({...form, position: e.target.value})} required />
              <select className="form-input" value={form.department} onChange={e => setForm({...form, department: e.target.value})} required>
                <option value="" disabled>اختر القسم</option>
                <option value="Administration">إدارة</option>
                <option value="Security">أمن</option>
                <option value="Medical">طبي</option>
              </select>
              <input type="email" className="form-input" placeholder="البريد الإلكتروني" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              <input type="date" className="form-input" value={form.hire_date} onChange={e => setForm({...form, hire_date: e.target.value})} required />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem'}}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>{isEditing ? 'حفظ التغييرات' : 'إضافة موظف'}</button>
                <button type="button" className="btn-logout" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowModal(false)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
