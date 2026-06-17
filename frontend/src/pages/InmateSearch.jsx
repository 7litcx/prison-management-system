import React, { useState, useEffect } from 'react';
import { 
  Landmark, Filter, Landmark as Building, Search, 
  Info, ArrowRight, User, Globe, ChevronDown 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import VisitorNavbar from '../components/VisitorNavbar';
import VisitorFooter from '../components/VisitorFooter';
import { fetchApi } from '../utils/api';
import './InmateSearch.css';

export default function InmateSearch({ auth, logout }) {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchedText, setSearchedText] = useState('');

  const handleSearch = async () => {
    if (!auth?.token) return;
    setLoading(true);
    setSearchedText(searchTerm);
    try {
      let query = '';
      if (searchTerm) query = `name=${encodeURIComponent(searchTerm)}`;
      const url = query ? `/api/inmates/search?${query}` : '/api/inmates';
      const res = await fetchApi(url, auth.token);
      setResults(res || []);
    } catch(err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auth?.token) {
      handleSearch();
    }
  }, [auth]);

  return (
    <div className="search-container">
      <VisitorNavbar auth={auth} logout={logout} />

      <div className="search-content">
        <header className="search-header">
          <div className="search-header-text">
            <h1>البحث في الدليل</h1>
            <p><Search size={18} /> عرض {results.length} نتائج {searchedText ? `لـ "${searchedText}"` : ''}</p>
          </div>
          <div className="search-header-actions">
            <div style={{display: 'flex', gap: '0.5rem'}}>
              <input 
                type="text" 
                placeholder="ابحث بالاسم الكامل..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #CBD5E1', outline: 'none', width: '250px'}}
              />
              <button className="search-btn search-btn-primary" onClick={handleSearch} disabled={loading}>
                {loading ? '...' : <Search size={18} />} بحث
              </button>
            </div>
            <button className="search-btn search-btn-secondary"><Filter size={18} /> تصفية</button>
          </div>
        </header>

        <div className="search-layout">
          {/* Sidebar */}
          <aside>
            <div className="search-card search-sidebar-card">
              <h3>معايير البحث</h3>
              <div className="search-param-list">
                <div className="search-param-item">
                  <div className="search-param-label">الاسم</div>
                  <div className="search-param-value">{searchedText || 'الكل'}</div>
                </div>
                <div className="search-param-item">
                  <div className="search-param-label">الحالة</div>
                  <div className="search-param-value">جميع الحالات</div>
                </div>
              </div>
            </div>

            <div className="search-help-box">
               <div className="search-help-icon"><Info size={20} /></div>
               <h4>تحتاج إلى مساعدة؟</h4>
               <p>إذا لم تتمكن من العثور على الشخص الذي تبحث عنه، يرجى الاتصال بمركز الدعم الخاص بنا للتحقق الرسمي.</p>
            </div>
          </aside>

          {/* Result List */}
          <main className="search-results-list">
             {results.map((inmate, idx) => (
               <div className="search-result-card" key={idx}>
                 <div className="search-result-photo">
                   {inmate.image ? (
                     <img src={inmate.image} alt={inmate.name} />
                   ) : (
                     <User size={64} color="#94A3B8" />
                   )}
                   {inmate.status && <div className="search-result-badge">{inmate.status}</div>}
                 </div>
                 
                 <div className="search-result-info">
                    <h2>{inmate.name}</h2>
                    <div className="search-result-id">رقم النزيل: #{inmate.inmate_id || inmate.id}</div>
                    
                    <div className="search-result-meta">
                      <div className="search-meta-item">
                        <div className="search-meta-item-label">المنشأة المعينة</div>
                        <div className="search-meta-item-value search-meta-facility">{inmate.cell_id ? `خلية ${inmate.cell_id}` : 'غير معين'}</div>
                      </div>
                      <div className="search-meta-item">
                        <div className="search-meta-item-label">الجريمة</div>
                        <div className="search-meta-item-value">{inmate.crime || "غير متوفر"}</div>
                      </div>
                      <div className="search-meta-item">
                        <div className="search-meta-item-label">الحكم</div>
                        <div className="search-meta-item-value">{inmate.sentence || "غير متوفر"}</div>
                      </div>
                      <div className="search-meta-item">
                        <div className="search-meta-item-label">الجنسية</div>
                        <div className="search-meta-item-value">{inmate.nationality || "غير متوفر"}</div>
                      </div>
                    </div>
                 </div>

                 <div className="search-result-actions">
                   <button className="search-request-btn" onClick={() => navigate('/request-visit')}>طلب زيارة</button>
                   <Link to="/" className="search-view-link">عرض الحالة كاملة</Link>
                 </div>
               </div>
             ))}

             {loading && (
               <div className="search-loading-footer">
                 <div className="search-spinner"></div>
                 <div className="search-loading-text">جاري البحث في قاعدة البيانات...</div>
               </div>
             )}
             
             {!loading && results.length === 0 && (
               <div style={{padding: '3rem', textAlign: 'center', color: '#64748B', background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0'}}>
                 لم يتم العثور على نزلاء يطابقون معايير البحث الخاصة بك.
               </div>
             )}
          </main>
        </div>
      </div>

      <VisitorFooter />
    </div>
  );
}
