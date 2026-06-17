import React, { useState } from 'react';
import { fetchApi } from '../utils/api';

export default function ReportsManagement({ token }) {
  const [reportType, setReportType] = useState('staff');
  const [data, setData] = useState([]);
  
  const generateReport = async () => {
    try {
      let endpoint = '';
      if (reportType === 'staff') endpoint = '/api/staff';
      else if (reportType === 'inmates') endpoint = '/api/inmates/search';
      else if (reportType === 'cells') endpoint = '/api/cells';
      else if (reportType === 'visits') endpoint = '/api/visits';
      
      const res = await fetchApi(endpoint, token);
      setData(res);
    } catch (err) {
      alert(err.message);
    }
  };

  const getCsvContent = () => {
    if (data.length === 0) return '';
    const keys = Object.keys(data[0]);
    const header = keys.join(',');
    const rows = data.map(obj => keys.map(k => `"${String(obj[k]).replace(/"/g, '""')}"`).join(','));
    return [header, ...rows].join('\n');
  };

  const downloadReport = () => {
    const csvContent = getCsvContent();
    if (!csvContent) return;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-content">
      <div className="card">
        <h2 className="card-title">إنشاء التقارير</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <select className="form-input" style={{ width: '200px', margin: 0 }} value={reportType} onChange={e => { setReportType(e.target.value); setData([]); }}>
            <option value="staff">تقرير الموظفين</option>
            <option value="inmates">تقرير النزلاء</option>
            <option value="cells">تقرير الخلايا</option>
            <option value="visits">تقرير الزيارات</option>
          </select>
          <button className="btn-primary" onClick={generateReport}>جلب البيانات</button>
          <button className="btn-primary" style={{ background: '#10b981', color: '#fff', border: 'none' }} onClick={downloadReport} disabled={data.length === 0}>
            تصدير إلى CSV
          </button>
        </div>
        
        {data.length > 0 && (
          <div className="table-wrapper" style={{ maxHeight: '400px', overflowY: 'auto' }}>
             <table style={{ minWidth: '100%' }}>
               <thead style={{ position: 'sticky', top: 0, background: '#f8fafc' }}>
                 <tr>{Object.keys(data[0]).map(k => <th key={k}>{k.toUpperCase()}</th>)}</tr>
               </thead>
               <tbody>
                 {data.map((row, i) => (
                   <tr key={i}>
                     {Object.keys(row).map(k => <td key={k}>{String(row[k])}</td>)}
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        )}
      </div>
    </div>
  );
}
