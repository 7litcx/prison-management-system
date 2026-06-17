import React, { useState, useRef } from 'react';
import { 
  Landmark, Search, MessageSquare, Phone, FileText, 
  ChevronDown, ChevronUp, MapPin, Clock, Mail, 
  Send, Globe, ArrowRight, ArrowLeft 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import VisitorNavbar from '../components/VisitorNavbar';
import VisitorFooter from '../components/VisitorFooter';
import { fetchApi } from '../utils/api';
import './Contact.css';

export default function Contact({ auth, logout }) {
  const [openFaq, setOpenFaq] = useState(0);
  const formRef = useRef();
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState('');

  const sendEmail = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setSendError('');
    setSendSuccess(false);

    const formData = new FormData(formRef.current);
    const data = Object.fromEntries(formData.entries());

    try {
      // Send the inquiry to the backend API instead
      await fetchApi('/api/inquiries', auth?.token || null, 'POST', data);
      setSendSuccess(true);
      formRef.current.reset();
    } catch (err) {
      setSendError('فشل في إرسال الاستفسار. يرجى المحاولة مرة أخرى.');
      console.error('Inquiry Error:', err);
    } finally {
      setIsSending(false);
    }
  };

  const faqs = [
    {
      q: "جدولة الزيارات والبروتوكولات",
      a: "يجب جدولة الزيارات قبل 48 ساعة على الأقل من خلال البوابة عبر الإنترنت. مطلوب هوية حكومية صالحة لجميع الزوار فوق سن 18."
    },
    {
      q: "الدعم المالي وحسابات الأمانات",
      a: "يمكن إضافة أموال إلى حسابات النزلاء عبر الكشك الإلكتروني في المنشأة أو من خلال مورد الدفع المعتمد عبر الإنترنت."
    },
    {
      q: "إرشادات التمثيل القانوني",
      a: "يتم منح الممثلين القانونيين المعتمدين أولوية الوصول. يرجى التأكد من تحديث بيانات الاعتماد الخاصة بك في دليلنا المركزي."
    },
    {
      q: "التسجيل في برامج التأهيل",
      a: "يمكن للنزلاء التقديم على البرامج المهنية والتعليمية المتخصصة من خلال مستشار التأهيل المعين لهم."
    }
  ];

  return (
    <div className="contact-container">
      <VisitorNavbar auth={auth} logout={logout} />

      {/* Hero Section */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <div className="contact-support-badge">مركز الدعم</div>
          <h1>كيف يمكننا مساعدتك اليوم؟</h1>
          <p>فريقنا المخصص هنا لتقديم الإرشادات والدعم للعائلات والمستشارين القانونيين والزوار.</p>
          <div className="contact-search-wrapper">
            <Search size={20} className="contact-search-icon" />
            <input type="text" className="contact-search-input" placeholder="ابحث عن بروتوكولات الزيارة، الوثائق، أو الأسئلة الشائعة..." />
          </div>
        </div>
      </section>

      {/* Quick Action Cards */}
      <section className="contact-quick-actions">
        <div className="contact-action-card">
          <MessageSquare className="contact-action-icon" size={28} />
          <h3>دعم مباشر</h3>
          <p>تواصل مع مسؤول الدعم في الوقت الفعلي للحصول على مساعدة فورية.</p>
          <a href="#" className="contact-action-link">ابدأ المحادثة <ArrowLeft size={16} /></a>
        </div>
        <div className="contact-action-card">
          <Phone className="contact-action-icon" size={28} />
          <h3>الخط الساخن</h3>
          <p>دعم ذو أولوية للزيارات العاجلة واستفسارات الطوارئ.</p>
          <div className="contact-phone-text">800-JUSTICE-01</div>
        </div>
        <div className="contact-action-card">
          <FileText className="contact-action-icon" size={28} />
          <h3>الوثائق</h3>
          <p>قم بتنزيل النماذج الرسمية لتصاريح الزيارة وطلبات مراجعة الحالة.</p>
          <a href="#" className="contact-action-link">تصفح الملفات <ArrowLeft size={16} /></a>
        </div>
      </section>

      {/* FAQ and Inquiry Form */}
      <section className="contact-main-grid">
        <div className="contact-faq-section">
          <h2>الأسئلة الشائعة</h2>
          <p>اعثر على إجابات سريعة للأسئلة الشائعة المتعلقة بمرافقنا وبروتوكولاتنا.</p>
          
          <div className="contact-faq-list">
            {faqs.map((faq, idx) => (
              <div className="contact-faq-item" key={idx}>
                <div className="contact-faq-question" onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}>
                  {faq.q}
                  {openFaq === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
                {openFaq === idx && (
                  <div className="contact-faq-answer">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="contact-cta-box">
            <h3>لم تجد ما تبحث عنه؟</h3>
            <p>وكلاء الدعم لدينا متاحون لمساعدتك باللغتين العربية والإنجليزية.</p>
            <button className="contact-all-topics-btn">عرض جميع مواضيع الأسئلة الشائعة</button>
            <div style={{position: 'absolute', left: '-40px', bottom: '-20px', fontSize: '150px', fontWeight: 900, color: 'rgba(255,255,255,0.05)', userSelect: 'none'}}>؟</div>
          </div>
        </div>

        <aside className="contact-form-sidebar">
          <h3>إرسال استفسار</h3>
          <p>توقع الرد خلال 12-24 ساعة عمل.</p>
          
          {sendSuccess && (
            <div style={{background: '#D1FAE5', color: '#065F46', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600}}>
              تم إرسال استفسارك بنجاح!
            </div>
          )}
          {sendError && (
            <div style={{background: '#FEE2E2', color: '#B91C1C', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', fontWeight: 600}}>
              {sendError}
            </div>
          )}

          <form ref={formRef} onSubmit={sendEmail} style={{display: 'flex', flexDirection: 'column'}}>
            <div className="contact-input-group">
              <label className="contact-label">الاسم الكامل</label>
              <input type="text" name="from_name" className="contact-input" placeholder="مثال: أحمد محمد" required />
            </div>
            <div className="contact-input-group">
              <label className="contact-label">رقم النزيل (اختياري)</label>
              <input type="text" name="inmate_id" className="contact-input" placeholder="مثال: #992-0441-21" />
            </div>
            <div className="contact-input-group">
              <label className="contact-label">البريد الإلكتروني</label>
              <input type="email" name="reply_to" className="contact-input" placeholder="مثال: ahmad@example.com" required />
            </div>
            <div className="contact-input-group">
              <label className="contact-label">القسم</label>
              <select name="category" className="contact-input" style={{appearance: 'none'}} required>
                <option value="General Inquiry">استفسار عام</option>
                <option value="Visitation Help">مساعدة في الزيارة</option>
                <option value="Financial Inquiry">استفسار مالي</option>
              </select>
            </div>
            <div className="contact-input-group">
              <label className="contact-label">رسالتك</label>
              <textarea name="message" className="contact-input contact-textarea" placeholder="صف استفسارك بالتفصيل..." required></textarea>
            </div>
            <button type="submit" className="contact-submit-btn" disabled={isSending}>
              {isSending ? 'جاري الإرسال...' : <>إرسال الطلب <Send size={18} /></>}
            </button>
          </form>
        </aside>
      </section>

      {/* Facilities Section */}
      <section className="contact-facilities">
        <div className="contact-facilities-content">
          <div className="contact-facility-info">
            <h2>مرافقنا</h2>
            <div className="contact-info-item">
              <div className="contact-info-icon"><MapPin size={24} /></div>
              <div className="contact-info-text">
                <h4>السجن المركزي</h4>
                <p>حضرموت، المكلا</p>
              </div>
            </div>
            <div className="contact-info-item">
              <div className="contact-info-icon"><Clock size={24} /></div>
              <div className="contact-info-text">
                <h4>ساعات الاستقبال</h4>
                <p>الأحد - الخميس: 08:00 صباحاً - 06:00 مساءً<br />الجمعة - السبت: خدمات الطوارئ فقط</p>
              </div>
            </div>
          </div>
          <div className="contact-map-wrapper">
             <img src="/location-map.png" className="contact-map-placeholder" alt="Central Prison Location Map" />
          </div>
        </div>
      </section>

      <VisitorFooter />
    </div>
  );
}
