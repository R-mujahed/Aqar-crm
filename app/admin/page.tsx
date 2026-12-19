export default function AdminPage() {
  return <main className="adminPage">
    <a href="/" className="backLink">→ العودة للموقع</a>
    <div className="adminPanel">
      <p className="eyebrow">منطقة الإدارة</p><h1>لوحة التحكم</h1>
      <p className="muted">هذه شاشة تأسيسية للمعاينة وليست نظام دخول فعلياً بعد.</p>
      <div className="adminStats"><div><span>المشاريع</span><strong>—</strong></div><div><span>الوحدات</span><strong>—</strong></div><div><span>الحجوزات</span><strong>—</strong></div><div><span>العقود</span><strong>—</strong></div></div>
      <div className="notice">سيتم تفعيل إدارة المشاريع والوحدات والعملاء والحجوزات والعقود والمدفوعات بعد إعداد قاعدة البيانات وتسجيل الدخول والصلاحيات.</div>
    </div>
  </main>;
}