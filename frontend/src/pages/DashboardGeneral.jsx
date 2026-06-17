import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Users, CheckCircle, Calendar, Building2 } from 'lucide-react';
import StatCard from '../components/StatCard';
import { AnimatedSection, AnimatedCard } from '../components/AnimatedSection';
import { fetchApi } from '../utils/api';

export default function DashboardGeneral({ auth }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [staff, inmates, cells, visits] = await Promise.all([
          auth.role === 'admin' ? fetchApi('/api/staff', auth.token) : Promise.resolve([]),
          fetchApi('/api/inmates/search', auth.token),
          fetchApi('/api/cells', auth.token),
          fetchApi('/api/visits', auth.token).catch(() => []),
        ]);

        setData({ staff, inmates, cells, visits });
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, [auth.token, auth.role]);

  if (!data) return <div className="page-content">جاري التحميل...</div>;

  const totalInmates = data.inmates.length;
  const activeInmates = data.inmates.filter(i => i.status === 'Active').length;
  const released = data.inmates.filter(i => i.status === 'Released').length;
  const transferred = data.inmates.filter(i => i.status === 'Transferred').length;

  const totalCells = data.cells.length;
  const cellOccupancySum = data.cells.reduce((sum, c) => sum + c.occupied, 0);
  const cellCapacitySum = data.cells.reduce((sum, c) => sum + c.capacity, 0);
  const occupancyRate = totalCells ? ((cellOccupancySum / cellCapacitySum) * 100).toFixed(1) : 0;

  const visitsToday = data.visits.filter(v => new Date(v.visit_date).toDateString() === new Date().toDateString()).length;
  const pendingVisits = data.visits.filter(v => v.status === 'Pending').length;
  const approvedVisits = data.visits.filter(v => v.status === 'Approved').length;

  const inmatesByStatus = [
    { name: 'نشط', value: activeInmates, color: '#3b82f6' },
    { name: 'مفرج عنه', value: released, color: '#10b981' },
    { name: 'منقول', value: transferred, color: '#f59e0b' },
  ].filter(i => i.value > 0);

  const visitRequestsStatus = [
    { name: 'مقبول', value: approvedVisits, color: '#3b82f6' },
    { name: 'قيد الانتظار', value: pendingVisits, color: '#10b981' },
    { name: 'مرفوض', value: data.visits.filter(v => v.status === 'Rejected').length, color: '#f59e0b' },
  ].filter(v => v.value > 0);

  // Group cells by block
  const blocks = {};
  data.cells.forEach(c => {
    if (!blocks[c.block]) blocks[c.block] = { block: c.block, Occupied: 0, Capacity: 0 };
    blocks[c.block].Occupied += c.occupied;
    blocks[c.block].Capacity += c.capacity;
  });
  const cellOccupancyChart = Object.values(blocks);

  return (
    <div className="page-content">
      <AnimatedSection delay={0.1} className="grid-stats">
        <StatCard title={auth.role === 'admin' ? "إجمالي النزلاء" : "النزلاء النشطين"} 
                  value={auth.role === 'admin' ? totalInmates : activeInmates} 
                  sub={auth.role === 'admin' ? `${activeInmates} نشط` : `من إجمالي ${totalInmates}`} 
                  icon={<Users size={24} />} iconClass="icon-blue" />
        
        {auth.role === 'admin' ? (
          <StatCard title="إجمالي الموظفين" value={data.staff.length} sub="في جميع الأقسام" icon={<Users size={24} />} iconClass="icon-green" />
        ) : (
          <StatCard title="الزيارات قيد الانتظار" value={pendingVisits} sub="في انتظار الموافقة" icon={<Calendar size={24} />} iconClass="icon-orange" />
        )}

        {auth.role === 'admin' ? (
          <StatCard title="زيارات اليوم" value={visitsToday} sub="الزيارات المجدولة" icon={<Calendar size={24} />} iconClass="icon-purple" />
        ) : (
          <StatCard title="الزيارات المقبولة" value={approvedVisits} sub="الزيارات المجدولة" icon={<CheckCircle size={24} />} iconClass="icon-green" />
        )}

        <StatCard title={auth.role === 'admin' ? "معدل الإشغال" : "الزنازين المتاحة"} 
                  value={auth.role === 'admin' ? `${occupancyRate}%` : (cellCapacitySum - cellOccupancySum)} 
                  sub={auth.role === 'admin' ? `${cellOccupancySum}/${cellCapacitySum} مشغول` : `${occupancyRate}% إشغال`} 
                  icon={<Building2 size={24} />} iconClass={auth.role === 'admin' ? "icon-orange" : "icon-purple"} />
      </AnimatedSection>

      <div className="dashboard-grid">
        <AnimatedCard delay={0.2} className="card">
          <div className="card-title">النزلاء حسب الحالة</div>
          <div style={{ height: 250, width: '100%' }}>
            {inmatesByStatus.length > 0 ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={inmatesByStatus} innerRadius={0} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                    {inmatesByStatus.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p style={{textAlign: 'center', color: '#94a3b8', paddingTop: '4rem'}}>لا توجد بيانات للنزلاء</p>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.875rem' }}>
            {inmatesByStatus.map(s => (
              <span key={s.name} style={{ color: s.color }}>■ {s.name}: {s.value}</span>
            ))}
          </div>
        </AnimatedCard>

        {auth.role === 'admin' ? (
          <AnimatedCard delay={0.3} className="card">
            <div className="card-title">إشغال الزنازين حسب الكتلة</div>
            <div style={{ height: 250, width: '100%' }}>
              {cellOccupancyChart.length > 0 ? (
                <ResponsiveContainer>
                  <BarChart data={cellOccupancyChart}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="block" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <RechartsTooltip />
                    <Bar dataKey="Occupied" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar dataKey="Capacity" fill="#e5e7eb" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p style={{textAlign:'center', color:'#94a3b8', paddingTop:'4rem'}}>لا توجد بيانات للزنازين</p>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.875rem', marginTop: '10px' }}>
              <span style={{ color: '#3b82f6' }}>■ مشغول</span>
              <span style={{ color: '#94a3b8' }}>■ السعة</span>
            </div>
          </AnimatedCard>
        ) : (
          <AnimatedCard delay={0.3} className="card">
            <div className="card-title">حالة طلبات الزيارة</div>
            <div style={{ height: 250, width: '100%' }}>
              {visitRequestsStatus.length > 0 ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={visitRequestsStatus} innerRadius={0} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                      {visitRequestsStatus.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p style={{textAlign:'center', color:'#94a3b8', paddingTop:'4rem'}}>لا توجد بيانات للزيارات</p>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '0.875rem', marginTop: '10px' }}>
              {visitRequestsStatus.map(s => (
                <span key={s.name} style={{ color: s.color }}>■ {s.name}: {s.value}</span>
              ))}
            </div>
          </AnimatedCard>
        )}
      </div>
    </div>
  );
}
