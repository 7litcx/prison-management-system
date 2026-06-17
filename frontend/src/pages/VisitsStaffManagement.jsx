import React, { useState, useEffect } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { fetchApi } from '../utils/api';

export default function VisitsStaffManagement({ token }) {
  const [visits, setVisits] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVisit, setSelectedVisit] = useState(null);
  
  const fetchVisits = () => {
    fetchApi('/api/visits', token)
      .then(res => {
         // Sort visits by ID descending (newest first)
         setVisits(res.sort((a, b) => b.id - a.id));
      })
      .catch(console.error);
  };
  
  useEffect(() => { 
    fetchVisits(); 
  }, [token]);

  const handleUpdate = async (id, status) => {
    try { 
      await fetchApi(`/api/visits/${id}`, token, 'PUT', { status }); 
      fetchVisits(); 
      if (selectedVisit && selectedVisit.id === id) {
         setSelectedVisit({...selectedVisit, status});
      }
    } catch (err) { 
      alert(err.message); 
    }
  };

  const filteredVisits = visits.filter(v => 
    (v.inmate_name||'').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (v.inmate_id||'').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (v.visitor_name||'').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page-content" style={{position: 'relative'}}>
      {selectedVisit && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'}}>
           <div style={{background: '#FFF', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'}}>
             <button onClick={() => setSelectedVisit(null)} style={{position: 'absolute', top: '1.25rem', left: '1.25rem', background: '#F1F5F9', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s ease'}}>
               <X size={20} />
             </button>
             <h2 style={{marginTop: 0, color: '#0F172A', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '1.5rem', fontWeight: 800}}>تفاصيل طلب الزيارة - رقم {selectedVisit.id}</h2>
             
             <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem'}}>
               <div style={{background: '#F8FAFC', padding: '1rem', borderRadius: '8px', border: '1px solid #E2E8F0'}}>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>اسم الزائر</div>
                 <div style={{fontWeight: 700, color: '#0F172A', fontSize: '1.1rem'}}>{selectedVisit.visitor_name || 'غير متوفر'}</div>
               </div>
               <div style={{background: '#F8FAFC', padding: '1rem', borderRadius: '8px', border: '1px solid #E2E8F0'}}>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>صلة القرابة</div>
                 <div style={{fontWeight: 600, color: '#0F172A', fontSize: '1.1rem'}}>{selectedVisit.relation === 'Immediate Family' ? 'عائلة من الدرجة الأولى' : selectedVisit.relation === 'Legal Counsel' ? 'مستشار قانوني' : selectedVisit.relation === 'Other' ? 'أخرى' : selectedVisit.relation || 'غير متوفر'}</div>
               </div>
               <div>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>اسم النزيل</div>
                 <div style={{fontWeight: 700, color: '#0F172A'}}>{selectedVisit.inmate_name || 'غير متوفر'}</div>
               </div>
               <div>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>رقم النزيل</div>
                 <div style={{fontWeight: 600, color: '#0F172A'}}>{selectedVisit.inmate_id}</div>
               </div>
               <div>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>التاريخ المطلوب</div>
                 <div style={{fontWeight: 600, color: '#0F172A'}}>{selectedVisit.visit_date ? new Date(selectedVisit.visit_date).toLocaleDateString('ar-SA', {weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'}) : 'غير متوفر'}</div>
               </div>
               <div>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>الفترة الزمنية المفضلة</div>
                 <div style={{fontWeight: 600, color: '#0F172A'}}>{selectedVisit.time_slot || 'غير متوفر'}</div>
               </div>
               <div>
                 <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 700, marginBottom: '0.25rem', letterSpacing: '0.5px'}}>الحالة الحالية</div>
                 <span className={`badge badge-${selectedVisit.status === 'Pending' ? 'warning' : selectedVisit.status === 'Approved' ? 'success' : 'danger'}`} style={{display: 'inline-flex', padding: '6px 12px', fontSize: '0.9rem'}}>{selectedVisit.status === 'Pending' ? 'قيد الانتظار' : selectedVisit.status === 'Approved' ? 'مقبول' : 'مرفوض'}</span>
               </div>
             </div>

             <div style={{borderTop: '1px solid #E2E8F0', paddingTop: '1.5rem', marginBottom: '1.5rem'}}>
               <div style={{fontSize: '0.85rem', color: '#0F172A', fontWeight: 700, marginBottom: '1rem'}}>الهوية المرفوعة</div>
               {selectedVisit.id_document ? (
                 selectedVisit.id_document.startsWith('data:image/') ? (
                   <img src={selectedVisit.id_document} alt="Visitor ID" style={{width: '100%', maxHeight: '400px', objectFit: 'contain', background: '#F8FAFC', padding: '1rem', border: '1px solid #E2E8F0', borderRadius: '12px', boxSizing: 'border-box'}} />
                 ) : (
                   <iframe src={selectedVisit.id_document} title="Visitor ID Document" style={{width: '100%', height: '400px', border: '1px solid #E2E8F0', borderRadius: '12px', boxSizing: 'border-box'}}></iframe>
                 )
               ) : (
                 <div style={{padding: '3rem 2rem', background: '#F8FAFC', textAlign: 'center', color: '#64748B', borderRadius: '12px', border: '1px dashed #CBD5E1', fontWeight: 500}}>لم يتم تقديم هوية مع هذا الطلب.</div>
               )}
             </div>

             {selectedVisit.status === 'Pending' && (
                <div style={{display: 'flex', gap: '1rem', justifyContent: 'flex-start', borderTop: '1px solid #E2E8F0', paddingTop: '1.5rem'}}>
                   <button className="btn-logout" style={{padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 600}} onClick={() => handleUpdate(selectedVisit.id, 'Rejected')}>رفض الطلب</button>
                   <button className="btn-primary" style={{padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: 600}} onClick={() => handleUpdate(selectedVisit.id, 'Approved')}>قبول الزيارة</button>
                </div>
             )}
           </div>
        </div>
      )}

      <div className="card">
        <div className="table-header">
          <div className="card-title" style={{margin: 0}}>إدارة طلبات الزيارة</div>
          <div style={{ position: 'relative' }}>
             <Search size={18} style={{ position: 'absolute', right: 12, top: 12, color: '#94a3b8' }} />
             <input type="text" className="table-search" placeholder="البحث بالاسم أو الرقم..." style={{ paddingRight: '2.8rem', paddingLeft: '1rem', borderRadius: '8px', height: '42px', border: '1px solid #E2E8F0', outline: 'none' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
        <div className="table-wrapper">
          <table style={{width: '100%'}}>
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>بيانات الزائر</th>
                <th>بيانات النزيل</th>
                <th>الوقت المطلوب</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.map(v => (
                <tr key={v.id}>
                  <td style={{fontWeight: 700, color: '#3B82F6'}}>#{v.id}</td>
                  <td>
                    <div style={{fontWeight: 700, color: '#0F172A'}}>{v.visitor_name || 'غير متوفر'}</div>
                    <div style={{fontSize: '0.8rem', color: '#64748B', marginTop: '2px'}}>{v.relation === 'Immediate Family' ? 'عائلة من الدرجة الأولى' : v.relation === 'Legal Counsel' ? 'مستشار قانوني' : v.relation === 'Other' ? 'أخرى' : v.relation || 'غير متوفر'}</div>
                  </td>
                  <td>
                    <div style={{fontWeight: 700, color: '#0F172A'}}>{v.inmate_name || 'غير متوفر'}</div>
                    <div style={{fontSize: '0.8rem', color: '#64748B', marginTop: '2px'}}>الرقم: {v.inmate_id}</div>
                  </td>
                  <td>
                    <div style={{fontWeight: 600, color: '#0F172A'}}>{v.visit_date ? new Date(v.visit_date).toLocaleDateString('ar-SA') : 'غير متوفر'}</div>
                    <div style={{fontSize: '0.8rem', color: '#64748B', marginTop: '2px'}}>{v.time_slot || 'غير متوفر'}</div>
                  </td>
                  <td><span className={`badge badge-${v.status === 'Pending' ? 'warning' : v.status === 'Approved' ? 'success' : 'danger'}`}>{v.status === 'Pending' ? 'قيد الانتظار' : v.status === 'Approved' ? 'مقبول' : 'مرفوض'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button 
                         style={{padding: '6px 10px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '6px', color: '#3B82F6', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', fontWeight: 600, fontSize: '0.85rem', gap: '6px'}} 
                          title="عرض التفاصيل الكاملة"
                         onClick={() => setSelectedVisit(v)}
                         onMouseOver={(e) => e.currentTarget.style.background = '#E2E8F0'}
                         onMouseOut={(e) => e.currentTarget.style.background = '#F1F5F9'}
                      >
                         <Eye size={16} /> التفاصيل
                      </button>
                      {v.status === 'Pending' && (
                        <>
                          <button className="btn-primary" style={{padding:'6px 12px', fontSize: '0.85rem', borderRadius: '6px'}} onClick={() => handleUpdate(v.id, 'Approved')}>قبول</button>
                          <button className="btn-logout" style={{padding:'6px 12px', fontSize: '0.85rem', borderRadius: '6px'}} onClick={() => handleUpdate(v.id, 'Rejected')}>رفض</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredVisits.length === 0 && (
                <tr>
                  <td colSpan="6" style={{textAlign: 'center', padding: '3rem', color: '#64748B', fontWeight: 500}}>لا توجد طلبات زيارة تطابق بحثك.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
