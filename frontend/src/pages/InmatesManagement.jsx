import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { fetchApi } from '../utils/api';

export default function InmatesManagement({ token }) {
  const [inmates, setInmates] = useState([]);
  const [form, setForm] = useState({ name: '', inmate_id: '', crime: '', sentence: '', cell_id: '', status: 'نشط' });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchInmates = () => fetchApi('/api/inmates/search', token).then(setInmates).catch(console.error);
  useEffect(() => { fetchInmates(); }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) { await fetchApi(`/api/inmates/${editId}`, token, 'PUT', form); } 
      else { await fetchApi('/api/inmates', token, 'POST', form); }
      setShowModal(false); fetchInmates();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا النزيل؟')) {
      try { await fetchApi(`/api/inmates/${id}`, token, 'DELETE'); fetchInmates(); } 
      catch (err) { alert(err.message); }
    }
  };

  const openAdd = () => { setForm({ name: '', inmate_id: '', crime: '', sentence: '', cell_id: '', status: 'نشط' }); setIsEditing(false); setShowModal(true); };
  const openEdit = (i) => { setForm(i); setEditId(i.id); setIsEditing(true); setShowModal(true); };

  return (
    <div className="page-content">
      <div className="card">
        <div className="table-header">
          <div className="card-title" style={{ margin: 0 }}>إدارة النزلاء</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', right: 10, top: 10, color: '#94a3b8' }} />
              <input type="text" className="table-search" placeholder="البحث عن النزلاء..." style={{ paddingRight: '2.5rem' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={openAdd}><Plus size={18} /> إضافة نزيل</button>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>رقم النزيل</th><th>الاسم</th><th>الجريمة</th><th>الحكم</th><th>الخلية</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
            <tbody>
              {inmates.filter(i => (i.name||'').toLowerCase().includes(searchTerm.toLowerCase()) || (i.inmate_id||'').toLowerCase().includes(searchTerm.toLowerCase())).map(i => (
                <tr key={i.id}>
                  <td style={{ fontWeight: 600, color: '#111827' }}>{i.inmate_id}</td>
                  <td>{i.name}</td><td>{i.crime}</td><td>{i.sentence}</td><td>{i.cell_id}</td>
                  <td><span className={`badge badge-${i.status === 'نشط' || i.status === 'Active' ? 'success' : 'warning'}`}>{i.status === 'Active' ? 'نشط' : i.status === 'Released' ? 'مفرج عنه' : i.status === 'Transferred' ? 'منقول' : i.status}</span></td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="action-btn edit" onClick={() => openEdit(i)}><Edit size={16} /></button>
                    <button className="action-btn delete" onClick={() => handleDelete(i.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div className="card" style={{ width: '400px' }}>
            <h2>{isEditing ? 'تعديل النزيل' : 'إضافة نزيل جديد'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <input type="text" className="form-input" placeholder="رقم النزيل (مثال: INM-005)" value={form.inmate_id} onChange={e => setForm({...form, inmate_id: e.target.value})} required />
              <input type="text" className="form-input" placeholder="الاسم الكامل" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <input type="text" className="form-input" placeholder="الجريمة" value={form.crime} onChange={e => setForm({...form, crime: e.target.value})} required />
              <input type="text" className="form-input" placeholder="الحكم (مثال: 5 سنوات)" value={form.sentence} onChange={e => setForm({...form, sentence: e.target.value})} required />
              <input type="text" className="form-input" placeholder="رقم الخلية (مثال: A-101)" value={form.cell_id} onChange={e => setForm({...form, cell_id: e.target.value})} required />
              <select className="form-input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option value="نشط">نشط</option><option value="مفرج عنه">مفرج عنه</option><option value="منقول">منقول</option>
              </select>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem'}}><button type="submit" className="btn-primary">حفظ</button><button type="button" className="btn-logout" onClick={() => setShowModal(false)}>إلغاء</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
