import UnitsExplorer from "@/components/UnitsExplorer";

export default function Home() {
  return (
    <main>
      <header className="siteHeader">
        <a className="brand" href="/">تحديث الوحدات العقارية</a>
        <nav><a href="#units">الوحدات</a><a href="#about">عن المنصة</a><a className="adminLink" href="/admin">دخول الإدارة</a></nav>
      </header>
      <section className="hero">
        <div className="heroContent">
          <p className="eyebrow">منصتك العقارية في مكان واحد</p>
          <h1>اعثر على وحدتك<br/><span>العقارية القادمة</span></h1>
          <p className="heroText">استعرض المشاريع والوحدات المتاحة، وقارن التفاصيل واختر ما يناسبك بسهولة.</p>
          <a className="primaryButton" href="#units">استعرض الوحدات</a>
        </div>
        <div className="heroArt"><div className="building buildingBack"></div><div className="building buildingFront"></div><div className="sun"></div></div>
      </section>
      <section id="units" className="unitsSection">
        <div className="sectionHeading"><div><p className="eyebrow">اكتشف الخيارات</p><h2>الوحدات العقارية</h2></div><span className="muted">بيانات تجريبية للمعاينة</span></div>
        <UnitsExplorer />
      </section>
      <section id="about" className="aboutSection"><h2>تجربة عقارية أوضح</h2><p>واجهة عامة لاستعراض الوحدات، مع لوحة إدارة منفصلة لحفظ بيانات العملاء والعقود والمدفوعات بشكل خاص.</p></section>
      <footer>© {new Date().getFullYear()} تحديث الوحدات العقارية — جميع الحقوق محفوظة</footer>
    </main>
  );
}