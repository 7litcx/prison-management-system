import React from 'react';
import { Landmark, Users, CheckCircle2, Info, UserX, UserCheck, Shirt, EyeOff, Ban, PhoneOff, Banknote, Coffee, Pill, Navigation, Mail, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';
import VisitorNavbar from '../components/VisitorNavbar';
import VisitorFooter from '../components/VisitorFooter';
import './FAQ.css';

export default function FAQ({ auth, logout }) {
  return (
    <div className="faq-container">
      <VisitorNavbar auth={auth} logout={logout} />

      <section className="faq-hero">
        <div className="faq-badge">إرشادات رسمية</div>
        <h1>قواعد وإرشادات الزيارة</h1>
        <p>الحفاظ على بيئة آمنة ومحترمة للعائلات وتقدم التأهيل.</p>
      </section>

      <div className="faq-layout">
        {/* Left Content Area */}
        <div>
          {/* Card 1: ID Req */}
          <div className="faq-card">
            <div className="faq-card-header">
              <div className="faq-card-title">
                <div className="faq-card-icon"><Users size={24} /></div>
                <div>
                  <h3>متطلبات تحديد الشخصية</h3>
                </div>
              </div>
              <div className="faq-mandatory-badge">إلزامي</div>
            </div>

            <div className="faq-check-list">
              <div className="faq-check-item">
                <div className="faq-check-header">
                  <span className="ar">هوية حكومية صالحة <CheckCircle2 size={18} color="#0B192C" /></span>
                </div>
                <div className="faq-check-content">
                  <p className="ar">يجب على جميع الزوار الذين تبلغ أعمارهم 18 عامًا أو أكثر تقديم هوية حكومية صالحة وغير منتهية الصلاحية (جواز سفر، رخصة قيادة، أو هوية وطنية).</p>
                </div>
              </div>
            </div>

            <div className="faq-info-box">
              <Info size={24} color="#0F172A" style={{flexShrink: 0}} />
              <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1}}>
                <span className="ar" style={{alignSelf: 'flex-start'}}>يجب أن يكون القاصرون برفقة ولي أمر قانوني مع تقديم شهادة الميلاد.</span>
              </div>
            </div>
          </div>

          {/* Dress Code Section and Behavior moved outside */}
        </div>

        {/* Right Sidebar */}
        <div>
          <div className="faq-prohibited">
            <div className="faq-prohibited-bg-icon"></div>
            <div className="faq-prohibited-header">
              <Ban size={28} color="#FCA5A5" style={{flexShrink: 0}} />
              <div>
                <h3>المواد المحظورة</h3>
              </div>
            </div>

            <div className="faq-prohibited-list">
              <div className="faq-prohibited-item">
                <div className="ar" style={{display: 'flex', gap: '8px', alignItems: 'center'}}><PhoneOff size={16} color="#94A3B8" /> الهواتف المحمولة</div>
              </div>
              <div className="faq-prohibited-item">
                <div className="ar" style={{display: 'flex', gap: '8px', alignItems: 'center'}}><Banknote size={16} color="#94A3B8" /> مبالغ نقدية زائدة</div>
              </div>
              <div className="faq-prohibited-item">
                <div className="ar" style={{display: 'flex', gap: '8px', alignItems: 'center'}}><Coffee size={16} color="#94A3B8" /> أطعمة خارجية</div>
              </div>
              <div className="faq-prohibited-item">
                <div className="ar" style={{display: 'flex', gap: '8px', alignItems: 'center'}}><Pill size={16} color="#94A3B8" /> المواد المخدرة</div>
              </div>
            </div>

            <div className="faq-prohibited-warning">
              محاولة تهريب أي مواد محظورة قد تؤدي إلى المنع الدائم من الزيارة والمساءلة القانونية.
            </div>
          </div>
        </div>
      </div>

      {/* Dress Code Section */}
      <div className="faq-standalone-section">
        <div className="faq-section-title">
          <h3>معايير اللباس</h3>
          <Shirt size={28} color="#0B192C" />
        </div>

        <div className="faq-grid-3">
          <div className="faq-small-card">
            <div className="faq-small-card-icon"><Shirt size={16} /></div>
            <div className="faq-small-card-ar">
              <h4>اللباس المحتشم</h4>
              <p>يجب أن تكون الملابس محافظة. لا يسمح بالأقمشة الشفافة أو الكاشفة.</p>
            </div>
          </div>
          
          <div className="faq-small-card">
            <div className="faq-small-card-icon"><UserCheck size={16} /></div>
            <div className="faq-small-card-ar">
              <h4>الأحذية المناسبة</h4>
              <p>يجب ارتداء أحذية مغلقة. يمنع منعا باتا الصنادل أو الأحذية المفتوحة.</p>
            </div>
          </div>

          <div className="faq-small-card">
            <div className="faq-small-card-icon"><EyeOff size={16} /></div>
            <div className="faq-small-card-ar">
              <h4>الألوان المحظورة</h4>
              <p>تجنب الملابس التي تشبه زي النزلاء (مثل البرتقالي أو الكاكي).</p>
            </div>
          </div>
        </div>
      </div>

      {/* Behavior Expectations */}
      <div className="faq-standalone-section">
        <div className="faq-behavior">
          <div className="faq-behavior-left">
            <UserX size={32} color="#FFF" />
            <h3>توقعات السلوك</h3>
            <p>يجب أن تظل التفاعلات منظمة ومحترمة في جميع الأوقات لضمان سلامة جميع الزوار والموظفين.</p>
          </div>
          <div className="faq-behavior-right">
            <div className="faq-behavior-item">
              <div className="faq-behavior-icon"><Info size={16} /></div>
              <div className="faq-behavior-text">
                <h4>التحكم في مستوى الصوت</h4>
                <p>الحفاظ على مستوى صوت منخفض.</p>
              </div>
            </div>
            <div className="faq-behavior-item">
              <div className="faq-behavior-icon"><Users size={16} /></div>
              <div className="faq-behavior-text">
                <h4>الإشراف على الأطفال</h4>
                <p>يجب على أولياء الأمور الإشراف على القاصرين.</p>
              </div>
            </div>
            <div className="faq-behavior-item">
              <div className="faq-behavior-icon"><Info size={16} /></div>
              <div className="faq-behavior-text">
                <h4>التواصل الجسدي</h4>
                <p>يقتصر على تحية قصيرة فقط.</p>
              </div>
            </div>
            <div className="faq-behavior-item">
              <div className="faq-behavior-icon"><Ban size={16} /></div>
              <div className="faq-behavior-text">
                <h4>منع الإزعاج</h4>
                <p>يمنع منعاً باتاً الصراخ أو العدوانية.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="faq-contact-area">
        <h3>هل لديك استفسارات محددة حول الزيارة؟</h3>
        <p>تواصل مع مركز تنسيق الزيارات للحصول على الدعم.</p>
        <div className="faq-contact-buttons">
          <a href="#" className="faq-btn faq-btn-dark"><PhoneCall size={18} /> الاتصال بالمركز</a>
          <Link to="/contact" className="faq-btn faq-btn-outline"><Mail size={18} /> مراسلة الدعم</Link>
        </div>
      </div>

      <VisitorFooter />
    </div>
  );
}
