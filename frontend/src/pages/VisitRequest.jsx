import React, { useState } from 'react';
import { Landmark, UserSearch, FileBadge, CalendarClock, Shield, Info, ArrowUpFromLine, CheckCircle2, Map, ExternalLink, ArrowRight, HelpCircle, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import VisitorNavbar from '../components/VisitorNavbar';
import VisitorFooter from '../components/VisitorFooter';
import { fetchApi } from '../utils/api';
import './VisitRequest.css';

export default function VisitRequest({ auth, logout }) {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [inmateId, setInmateId] = useState('');
  const [inmateName, setInmateName] = useState('');
  const [inmateVerified, setInmateVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [visitorName, setVisitorName] = useState('');
  const [relation, setRelation] = useState('');
  const [idDoc, setIdDoc] = useState(null);
  const [idDocName, setIdDocName] = useState('');

  const [visitDate, setVisitDate] = useState('');
  const [slot, setSlot] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVerifyInmate = async () => {
    if (!auth?.token) {
      setErrorMsg('يجب تسجيل الدخول لجدولة زيارة.');
      return;
    }
    if (!searchQuery) return;

    setVerifying(true);
    setErrorMsg('');
    setSearchResults([]);
    try {
      const res = await fetchApi(`/api/inmates/search?q=${encodeURIComponent(searchQuery)}`, auth.token);
      if (res && res.length > 0) {
        if (res.length === 1) {
          setInmateId(res[0].inmate_id);
          setInmateName(res[0].name);
          setInmateVerified(true);
        } else {
          setSearchResults(res);
          setInmateVerified(false);
        }
      } else {
        setErrorMsg('لم يتم العثور على نزيل بهذا الاسم. يرجى إدخال الاسم الكامل بشكل صحيح.');
        setInmateVerified(false);
        setInmateId('');
        setInmateName('');
      }
    } catch (err) {
      setErrorMsg(err.message || 'خطأ في التحقق من النزيل');
      setInmateVerified(false);
      setInmateId('');
      setInmateName('');
    } finally {
      setVerifying(false);
    }
  };

  const selectInmate = (inmate) => {
    setInmateId(inmate.inmate_id);
    setInmateName(inmate.name);
    setInmateVerified(true);
    setSearchResults([]);
    setSearchQuery(inmate.inmate_id);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('حجم الملف يتجاوز الحد المسموح (5 ميجابايت)');
        return;
      }
      setIdDocName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setIdDoc(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!auth?.token) {
      setErrorMsg('الرجاء تسجيل الدخول أولاً لإرسال الطلب.');
      return;
    }
    if (!inmateVerified) {
      setErrorMsg('الرجاء التحقق من رقم النزيل أولاً.');
      return;
    }
    if (!visitorName || relation === '' || relation === 'Select Relation' || !idDoc || !visitDate || !slot) {
      setErrorMsg('الرجاء ملء جميع الحقول المطلوبة ورفع الهوية.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await fetchApi('/api/visits', auth.token, 'POST', {
        inmate_id: inmateId,
        inmate_name: inmateName,
        visitor_name: visitorName,
        relation,
        id_document: idDoc,
        visit_date: visitDate,
        time_slot: slot
      });
      setSuccess(true);
    } catch (err) {
      setErrorMsg(err.message || 'فشل في تقديم طلب الزيارة');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="vr-container">
        <VisitorNavbar auth={auth} logout={logout} />
        <div className="vr-content-wrapper" style={{ textAlign: 'center', padding: '10rem 2rem' }}>
          <CheckCircle size={64} color="#10B981" style={{ margin: '0 auto 2rem auto' }} />
          <h1 style={{ color: '#0B192C' }}>تم إرسال طلب الزيارة بنجاح</h1>
          <p style={{ color: '#64748B', maxWidth: '500px', margin: '1rem auto 3rem auto', lineHeight: 1.6 }}>
            تم إرسال طلب الزيارة الخاص بك للمراجعة الأمنية. سيتم إعلامك بمجرد الموافقة عليه. يمكنك تتبع الحالة في بوابة الزوار.
          </p>
          <button className="vr-submit-btn" style={{ maxWidth: '300px', margin: '0 auto' }} onClick={() => navigate('/')}>
            العودة إلى البوابة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="vr-container">
      <VisitorNavbar auth={auth} logout={logout} />

      <div className="vr-content-wrapper">
        <header className="vr-header">
          <h1>طلب زيارة</h1>
          <p>أكمل النموذج أدناه لجدولة الزيارة. تخضع جميع الطلبات لموافقة المنشأة والبروتوكولات الأمنية.</p>
        </header>

        <div className="vr-layout">
          {/* Main Form Area */}
          <div>
            {errorMsg && (
              <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}

            {/* Step 1 */}
            <div className="vr-card">
              <div className="vr-card-header">
                <div className="vr-card-icon"><UserSearch size={24} /></div>
                <div className="vr-card-title">
                  <h3>بيانات النزيل</h3>
                  <p>الخطوة 1 من 3</p>
                </div>
              </div>
              <div className="vr-grid-2">
                <div className="vr-form-group" style={{ position: 'relative' }}>
                  <label className="vr-form-label">الاسم الكامل للنزيل</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="vr-input"
                      placeholder="مثال: محمد خالد"
                      value={searchQuery}
                      onChange={e => { setSearchQuery(e.target.value); setInmateVerified(false); setInmateName(''); setInmateId(''); setSearchResults([]); }}
                      onKeyDown={e => { if (e.key === 'Enter') handleVerifyInmate(); }}
                    />
                    <button
                      type="button"
                      onClick={handleVerifyInmate}
                      disabled={verifying || !searchQuery}
                      style={{ padding: '0 1rem', background: '#e2e8f0', color: '#0F172A', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                    >
                      {verifying ? '...' : 'بحث'}
                    </button>
                  </div>
                  {searchResults.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, marginTop: '0.5rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', maxHeight: '150px', overflowY: 'auto', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                      {searchResults.map(inmate => (
                        <div
                          key={inmate.id}
                          onClick={() => selectInmate(inmate)}
                          style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #e2e8f0', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <span style={{ fontWeight: 600, color: '#0F172A' }}>{inmate.name}</span>
                          <span style={{ color: '#64748B', fontSize: '0.85rem', background: '#F8FAFC', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{inmate.inmate_id}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Removed the auto-filled Inmate Full Name input since we now search exactly by full name in step 1 */}
              </div>
            </div>

            {/* Step 2 */}
            <div className="vr-card">
              <div className="vr-card-header">
                <div className="vr-card-icon"><FileBadge size={24} /></div>
                <div className="vr-card-title">
                  <h3>بيانات الزائر</h3>
                  <p>الخطوة 2 من 3</p>
                </div>
              </div>
              <div className="vr-grid-2" style={{ marginBottom: '1.5rem' }}>
                <div className="vr-form-group">
                  <label className="vr-form-label">اسم الزائر</label>
                  <input
                    type="text"
                    className="vr-input"
                    placeholder="كما هو موضح في الهوية"
                    value={visitorName}
                    onChange={e => setVisitorName(e.target.value)}
                  />
                </div>
                <div className="vr-form-group">
                  <label className="vr-form-label">صلة القرابة</label>
                  <select className="vr-select vr-input" value={relation} onChange={e => setRelation(e.target.value)}>
                    <option>اختر صلة القرابة</option>
                    <option value="Immediate Family">عائلة من الدرجة الأولى</option>
                    <option value="Legal Counsel">مستشار قانوني</option>
                    <option value="Other">أخرى</option>
                  </select>
                </div>
              </div>
              <div className="vr-form-group">
                <label className="vr-form-label" style={{ marginBottom: '0.5rem' }}>رفع الهوية</label>
                <label className="vr-upload-box" style={{ cursor: 'pointer', display: 'block' }}>
                  <input type="file" accept=".png,.jpg,.jpeg,.pdf" style={{ display: 'none' }} onChange={handleFileChange} />
                  <ArrowUpFromLine size={28} color={idDoc ? '#10B981' : '#94A3B8'} style={{ marginBottom: '0.5rem', display: 'inline-block' }} />
                  <div style={{ fontWeight: 600, color: idDoc ? '#10B981' : '#0F172A', fontSize: '0.9rem' }}>
                    {idDoc ? idDocName : 'اضغط للرفع أو قم بالسحب والإفلات'}
                  </div>
                  {!idDoc && <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>PNG، JPG أو PDF (الحد الأقصى 5 ميجابايت)</div>}
                </label>
              </div>
            </div>

            {/* Step 3 */}
            <div className="vr-card">
              <div className="vr-card-header">
                <div className="vr-card-icon"><CalendarClock size={24} /></div>
                <div className="vr-card-title">
                  <h3>التاريخ والوقت</h3>
                  <p>الخطوة 3 من 3</p>
                </div>
              </div>
              <div className="vr-grid-2">
                <div className="vr-form-group">
                  <label className="vr-form-label">التاريخ المفضل</label>
                  <input
                    type="date"
                    className="vr-input"
                    value={visitDate}
                    onChange={e => setVisitDate(e.target.value)}
                  />
                </div>
                <div className="vr-form-group">
                  <label className="vr-form-label">الفترة الزمنية</label>
                  <div className="vr-time-slots">
                    <button type="button" className={`vr-time-btn ${slot === '09:00 - 11:00' ? 'active' : ''}`} onClick={() => setSlot('09:00 - 11:00')}>
                      09:00 - 11:00
                    </button>
                    <button type="button" className={`vr-time-btn ${slot === '14:00 - 16:00' ? 'active' : ''}`} onClick={() => setSlot('14:00 - 16:00')}>
                      14:00 - 16:00
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="vr-footer-action">
              <div className="vr-action-note">
                <Info size={18} color="#F59E0B" />
                بالإرسال، فإنك توافق على اللوائح الأمنية للمنشأة.
              </div>
              <button className="vr-submit-btn" onClick={handleSubmit} disabled={loading}>
                {loading ? 'جاري الإرسال...' : 'إرسال الطلب'}
              </button>
            </div>
          </div>

          {/* Right Sidebar */}
          <div>
            <div className="vr-sidebar-card">
              <div className="vr-sidebar-title">
                <Shield size={20} color="#1E3A8A" /> قواعد المنشأة
              </div>
              <div className="vr-rule-list">
                <div className="vr-rule-item">
                  <CheckCircle2 size={16} color="#0B192C" style={{ marginTop: 2, flexShrink: 0 }} />
                  الهوية الحكومية الصالحة إلزامية لجميع الزوار فوق سن 18 عاماً.
                </div>
                <div className="vr-rule-item">
                  <CheckCircle2 size={16} color="#0B192C" style={{ marginTop: 2, flexShrink: 0 }} />
                  يجب أن يكون اللباس محتشماً ولائقاً.
                </div>
                <div className="vr-rule-item">
                  <CheckCircle2 size={16} color="#0B192C" style={{ marginTop: 2, flexShrink: 0 }} />
                  يجب حفظ الأمتعة الشخصية في الخزانات المخصصة لذلك.
                </div>
              </div>
            </div>

            <div className="vr-sidebar-card" style={{ paddingBottom: '2.5rem' }}>
              <div className="vr-sidebar-title">
                <Map size={20} color="#1E3A8A" /> موقع المنشأة
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>
                 السجن المركزي  
              </div>
              <div className="vr-map-placeholder"></div>
            </div>

            <div className="vr-sidebar-card-alt">
              <div className="vr-sidebar-title" style={{ color: '#9A3412' }}>
                <HelpCircle size={20} /> هل تحتاج إلى مساعدة؟
              </div>
              <p style={{ fontSize: '0.85rem', color: '#9A3412', lineHeight: 1.5, margin: '0 0 1rem 0' }}>
                فريق الدعم لدينا متاح على مدار الساعة للاستفسارات عن الزيارات وحالات الطلب.
              </p>
              <Link to="/contact" className="vr-link">الاتصال بالدعم</Link>
            </div>
          </div>
        </div>
      </div>

      <VisitorFooter />
    </div>
  );
}
