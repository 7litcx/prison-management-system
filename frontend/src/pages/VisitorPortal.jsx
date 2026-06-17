import React, { useState } from 'react';
import { 
  Landmark, Globe, CalendarDays, Fingerprint, UserSearch, 
  Info, Clock, HelpCircle, ChevronDown, ArrowRight 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import VisitorNavbar from '../components/VisitorNavbar';
import VisitorFooter from '../components/VisitorFooter';
import { AnimatedSection, AnimatedCard } from '../components/AnimatedSection';
import { toast } from 'react-hot-toast';
import { fetchApi } from '../utils/api';
import heroImage from '../assets/hero_bg.png';
import './VisitorPortal.css';

export default function VisitorPortal({ auth, logout }) {
  const navigate = useNavigate();

  // Visit Status State
  const [refNum, setRefNum] = useState('');
  const [visitStatus, setVisitStatus] = useState(null);
  const [visitError, setVisitError] = useState('');
  const [visitLoading, setVisitLoading] = useState(false);

  // Inmate Search State
  const [inmateId, setInmateId] = useState('');
  const [inmateName, setInmateName] = useState('');
  const [inmateResults, setInmateResults] = useState(null);
  const [inmateError, setInmateError] = useState('');
  const [inmateLoading, setInmateLoading] = useState(false);

  const handleTrackVisit = async () => {
    if (!auth?.token) {
      toast.error('يرجى تسجيل الدخول كزائر لتتبع الزيارات.');
      return;
    }
    if (!refNum) {
      toast.error('يرجى إدخال رقم المرجع.');
      return;
    }
    setVisitLoading(true);
    setVisitStatus(null);
    try {
      const visits = await fetchApi('/api/visits', auth.token);
      const matched = visits.find(v => v.id.toString() === refNum);
      if (matched) {
        setVisitStatus(matched);
        toast.success('تم استرجاع حالة الزيارة!');
      } else {
        toast.error('لم يتم العثور على زيارة بهذا الرقم.');
      }
    } catch (err) {
      toast.error(err.message || 'فشل في التحقق من حالة الزيارة.');
    } finally {
      setVisitLoading(false);
    }
  };

  const handleFindInmate = async () => {
    if (!auth?.token) {
      toast.error('يرجى تسجيل الدخول للبحث في الدليل.');
      return;
    }
    if (!inmateId && !inmateName) {
      toast.error('يرجى إدخال رقم الهوية أو الاسم للبحث.');
      return;
    }
    setInmateLoading(true);
    setInmateResults(null);
    try {
      let query = '';
      if (inmateId) query += `inmate_id=${encodeURIComponent(inmateId)}&`;
      if (inmateName) query += `name=${encodeURIComponent(inmateName)}&`;
      
      const res = await fetchApi(`/api/inmates/search?${query}`, auth.token);
      if (res && res.length > 0) {
        setInmateResults(res);
        toast.success(`تم العثور على ${res.length} نزيل مطابق.`);
      } else {
        toast.error('لم يتم العثور على نزلاء مطابقين لبحثك.');
      }
    } catch (err) {
      toast.error(err.message || 'فشل في البحث عن النزلاء.');
    } finally {
      setInmateLoading(false);
    }
  };

  return (
    <div className="vp-container">
      <VisitorNavbar auth={auth} logout={logout} />

      
      <section className="vp-hero" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="vp-hero-overlay"></div>
        <div className="vp-hero-content">
          <div className="vp-gov-badge">
            <div className="vp-gov-dot"></div>
            قناة حكومية رسمية
          </div>
          <h1 style={{ lineHeight: '1.2' }}>مرحباً بكم في بوابة الزوار</h1>
          <p style={{ marginTop: '1rem', fontSize: '1.2rem', color: '#CBD5E1', maxWidth: '600px', margin: '1rem auto' }}>بوابة رقمية آمنة تسهل التواصل بشفافية بين النزلاء وعائلاتهم.</p>
          
          <button className="vp-hero-main-btn" onClick={() => navigate('/request-visit')} style={{ marginTop: '2rem' }}>
            <CalendarDays color="#3B82F6" size={24} />
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px'}}>
              <span>طلب زيارة جديدة</span>
            </div>
          </button>
        </div>
      </section>

      {/* Independent Sections for Actions */}
      {/* Track Visit Section */}
      <AnimatedSection delay={0.1} className="vp-independent-section">
        <div className="vp-card">
          <div className="vp-card-header">
            <div className="vp-card-title">
              <h3>تتبع حالة الزيارة</h3>
              <p>تحديثات الحالة في الوقت الفعلي</p>
            </div>
            <div className="vp-card-icon" style={{background: '#F1F5F9', color: '#0B192C'}}>
              <Fingerprint size={24} />
            </div>
          </div>
          <div className="vp-input-group">
            <div className="vp-input-wrapper">
              <input 
                type="text" 
                className="vp-input" 
                placeholder="رقم المرجع / Reference ID" 
                value={refNum}
                onChange={e => setRefNum(e.target.value)}
              />
              <div className="vp-input-icon"><Info size={18} /></div>
            </div>
            <button className="vp-action-btn vp-btn-dark" onClick={handleTrackVisit} disabled={visitLoading}>
              {visitLoading ? 'جاري البحث...' : 'بحث عن الحالة'}
            </button>
          </div>
          
          {visitError && <div style={{marginTop: '1rem', color: '#EF4444', fontSize: '0.9rem'}}>{visitError}</div>}
          {visitStatus && (
            <div style={{marginTop: '1.5rem', padding: '1.5rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0'}}>
              <h4 style={{margin: '0 0 1rem 0', color: '#0B192C'}}>تفاصيل طلب الزيارة</h4>
              <div style={{display: 'flex', gap: '2rem', flexWrap: 'wrap'}}>
                <div>
                  <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 600}}>رقم المرجع</div>
                  <div style={{fontWeight: 700}}>{visitStatus.id}</div>
                </div>
                <div>
                  <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 600}}>رقم النزيل</div>
                  <div style={{fontWeight: 700}}>{visitStatus.inmate_id}</div>
                </div>
                <div>
                  <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 600}}>تاريخ الزيارة</div>
                  <div style={{fontWeight: 700}}>{new Date(visitStatus.visit_date).toLocaleDateString()}</div>
                </div>
                <div>
                  <div style={{fontSize: '0.75rem', color: '#64748B', fontWeight: 600}}>الحالة</div>
                  <div style={{
                    fontWeight: 700, 
                    color: visitStatus.status === 'Approved' ? '#10B981' : visitStatus.status === 'Rejected' ? '#EF4444' : '#F59E0B'
                  }}>
                    {visitStatus.status === 'Approved' ? 'مقبول' : visitStatus.status === 'Rejected' ? 'مرفوض' : 'قيد الانتظار'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </AnimatedSection>

      {/* Find Inmate Section */}
      <AnimatedSection delay={0.2} className="vp-independent-section">
        <div className="vp-card">
          <div className="vp-card-header">
            <div className="vp-card-title">
              <h3>البحث عن نزيل</h3>
              <p>تحديد موقع قريبك داخل المنشأة</p>
            </div>
            <div className="vp-card-icon">
              <UserSearch size={24} />
            </div>
          </div>
          <div className="vp-input-group">
            <div className="vp-input-row">
              <div className="vp-input-wrapper">
                <input 
                  type="text" 
                  className="vp-input" 
                  placeholder="رقم النزيل" 
                  value={inmateId}
                  onChange={e => setInmateId(e.target.value)}
                />
                <div className="vp-input-icon" style={{width: 18, height: 18, border: '2px solid currentColor', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800}}>ID</div>
              </div>
              <div className="vp-input-wrapper">
                <input 
                  type="text" 
                  className="vp-input" 
                  placeholder="Full Name / الاسم الكامل" 
                  value={inmateName}
                  onChange={e => setInmateName(e.target.value)}
                />
                <div className="vp-input-icon"><UserSearch size={18} /></div>
              </div>
            </div>
            <button className="vp-action-btn vp-btn-blue" onClick={handleFindInmate} disabled={inmateLoading}>
              {inmateLoading ? 'جاري البحث...' : 'البحث في الدليل'}
            </button>
          </div>

          {inmateLoading && (
            <div style={{marginTop: '1.5rem'}}>
              <div className="skeleton-loader" style={{height: '100px', borderRadius: '12px', marginBottom: '1rem'}}></div>
              <div className="skeleton-loader" style={{height: '100px', borderRadius: '12px'}}></div>
            </div>
          )}

          {inmateResults && !inmateLoading && (
            <div style={{marginTop: '1.5rem'}}>
              <h4 style={{margin: '0 0 1rem 0', color: '#0B192C'}}>نتائج البحث ({inmateResults.length})</h4>
              <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                {inmateResults.map(inmate => (
                  <div key={inmate.id} style={{padding: '1.25rem', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <div>
                      <div style={{fontWeight: 700, fontSize: '1.1rem', color: '#0B192C'}}>{inmate.name}</div>
                      <div style={{fontSize: '0.85rem', color: '#64748B', display: 'flex', gap: '1rem', margin: '0.5rem 0'}}>
                        <span>رقم النزيل: <strong>{inmate.inmate_id}</strong></span>
                        <span>الزنزانة: <strong>{inmate.cell_id || 'غير معين'}</strong></span>
                        <span style={{color: inmate.status === 'Active' ? '#10B981' : '#F59E0B', fontWeight: 600}}>{inmate.status === 'Active' ? 'نشط' : inmate.status}</span>
                      </div>
                      <div style={{fontSize: '0.85rem', color: '#64748B'}}>
                        الحكم: {inmate.sentence} • الجريمة: {inmate.crime}
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/request-visit')}
                      style={{padding: '0.6rem 1.25rem', background: '#3B82F6', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s ease'}}
                      onMouseOver={e => e.target.style.background = '#2563EB'}
                      onMouseOut={e => e.target.style.background = '#3B82F6'}
                    >
                      طلب زيارة
                   </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AnimatedSection>

      {/* Features */}
      <section className="vp-features">
        <AnimatedCard delay={0.1} className="vp-feature-card">
          <div className="vp-feature-icon"><Info size={20} /></div>
          <h4>قواعد الزيارة</h4>
          <p>راجع الممنوعات وقواعد اللباس والسلوك المطلوبة للدخول.</p>
          <Link to="/faq" className="vp-feature-link">قراءة الإرشادات <ArrowRight size={16} /></Link>
        </AnimatedCard>
        <AnimatedCard delay={0.2} className="vp-feature-card">
          <div className="vp-feature-icon"><Clock size={20} /></div>
          <h4>أوقات الزيارة</h4>
          <p>الساعات المعتادة: الإثنين-الجمعة 09:00 - 16:00. أوقات نهاية الأسبوع تختلف.</p>
          <Link to="/faq" className="vp-feature-link">عرض الجدول <ArrowRight size={16} /></Link>
        </AnimatedCard>
        <AnimatedCard delay={0.3} className="vp-feature-card">
          <div className="vp-feature-icon"><HelpCircle size={20} /></div>
          <h4>مركز الدعم</h4>
          <p>فريق الدعم الفني متاح على مدار الساعة للمساعدة في استفسارات البوابة.</p>
          <Link to="/contact" className="vp-feature-link">احصل على المساعدة <ArrowRight size={16} /></Link>
        </AnimatedCard>
      </section>

      {/* FAQ */}
      <AnimatedSection delay={0.4} className="vp-faq-section">
        <div className="vp-section-subtitle">مركز المساعدة</div>
        <h2>الأسئلة الشائعة</h2>
        <div className="vp-faq-divider"></div>

        <div className="vp-faq-list">
          <div className="vp-faq-item">
            <span>ما هي المستندات المطلوبة للزيارة؟</span>
            <div className="vp-faq-icon"><ChevronDown size={20} /></div>
          </div>
          <div className="vp-faq-item">
            <span>كم يستغرق طلب الزيارة للموافقة؟</span>
            <div className="vp-faq-icon"><ChevronDown size={20} /></div>
          </div>
          <div className="vp-faq-item">
            <span>كيف يمكنني حجز موعد زيارة؟</span>
            <div className="vp-faq-icon"><ChevronDown size={20} /></div>
          </div>
        </div>
      </AnimatedSection>

      <VisitorFooter />
    </div>
  );
}
