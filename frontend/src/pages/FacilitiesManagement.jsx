import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Building2, AlertCircle, CheckCircle, Wrench } from 'lucide-react';
import StatCard from '../components/StatCard';
import { fetchApi } from '../utils/api';

export default function FacilitiesManagement({ token }) {
  const [cells, setCells] = useState([]);
  const [form, setForm] = useState({ id: '', block: '', capacity: '', occupied: '', status: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCells = () => fetchApi('/api/cells', token).then(setCells).catch(console.error);
  useEffect(() => { fetchCells(); }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await fetchApi(`/api/cells/${form.id}`, token, 'PUT', form);
      } else {
        await fetchApi('/api/cells', token, 'POST', form);
      }
      setShowModal(false);
      fetchCells();
    } catch (err) { alert(err.message); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الخلية؟')) {
      try { await fetchApi(`/api/cells/${id}`, token, 'DELETE'); fetchCells(); } 
      catch (err) { alert(err.message); }
    }
  };

  const openAdd = () => { setForm({ id: '', block: '', capacity: '', occupied: '0', status: 'available' }); setIsEditing(false); setShowModal(true); };
  const openEdit = (c) => { setForm(c); setIsEditing(true); setShowModal(true); };

  const totalCells = cells.length;
  const occupied = cells.filter(c => c.occupied > 0).length;
  const available = cells.filter(c => c.occupied < c.capacity).length;
  const maintenance = cells.filter(c => c.status === 'maintenance').length;

  return (
    <div className="page-content">
      <div className="grid-stats">
        <StatCard title="إجمالي الخلايا" value={totalCells} icon={<Building2 size={24} />} iconClass="icon-blue" />
        <StatCard title="مشغولة (جزئياً/كلياً)" value={occupied} icon={<AlertCircle size={24} />} iconClass="icon-orange" />
        <StatCard title="خلايا متاحة" value={available} icon={<CheckCircle size={24} />} iconClass="icon-green" />
        <StatCard title="صيانة" value={maintenance} icon={<Wrench size={24} />} iconClass="icon-red" />
      </div>

      <div className="card">
        <div className="table-header">
          <div className="card-title" style={{ margin: 0 }}>إدارة الخلايا</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', right: 10, top: 10, color: '#94a3b8' }} />
              <input type="text" className="table-search" placeholder="البحث عن الخلايا..." style={{ paddingRight: '2.5rem' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={openAdd}><Plus size={18} /> إضافة خلية</button>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead><tr><th>رقم الخلية</th><th>القسم</th><th>السعة</th><th>مشغول</th><th>الحالة</th><th>نسبة الإشغال</th><th>الإجراءات</th></tr></thead>
            <tbody>
              {cells.filter(c => (c.id||'').toLowerCase().includes(searchTerm.toLowerCase()) || (c.block||'').toLowerCase().includes(searchTerm.toLowerCase())).map(c => {
                const util = c.capacity ? Math.round((c.occupied / c.capacity) * 100) : 0;
                return (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600, color: '#111827' }}>{c.id}</td>
                  <td>{c.block}</td><td>{c.capacity}</td><td>{c.occupied}</td>
                  <td><span className={`badge badge-${c.status === 'full' ? 'danger' : 'success'}`}>{c.status === 'available' ? 'متاح' : c.status === 'full' ? 'ممتلئ' : c.status === 'maintenance' ? 'صيانة' : c.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ height: 6, width: 40, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${util}%`, background: util >= 100 ? '#ef4444' : util >= 75 ? '#f59e0b' : '#10b981' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem' }}>{util}%</span>
                    </div>
                  </td>
                  <td style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="action-btn edit" onClick={() => openEdit(c)}><Edit size={16} /></button>
                    <button className="action-btn delete" onClick={() => handleDelete(c.id)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div className="card" style={{ width: '400px' }}>
            <h2>{isEditing ? 'تعديل الخلية' : 'إضافة خلية جديدة'}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <input type="text" className="form-input" placeholder="رقم الخلية (مثال: A-101)" value={form.id} onChange={e => setForm({...form, id: e.target.value})} disabled={isEditing} required />
              <input type="text" className="form-input" placeholder="القسم (مثال: A)" value={form.block} onChange={e => setForm({...form, block: e.target.value})} required />
              <input type="number" className="form-input" placeholder="السعة" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} required />
              <input type="number" className="form-input" placeholder="مشغول" value={form.occupied} onChange={e => setForm({...form, occupied: e.target.value})} required />
              <select className="form-input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option value="available">متاح</option><option value="full">ممتلئ</option><option value="maintenance">صيانة</option>
              </select>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem'}}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>{isEditing ? 'حفظ' : 'إضافة'}</button>
                <button type="button" className="btn-logout" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowModal(false)}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
