"use client";

import { useMemo, useState } from "react";

type Unit = { id: number; code: string; project: string; type: string; area: number; rooms: number; price: number; status: "متاح" | "محجوز" | "مباع" };
const sampleUnits: Unit[] = [
  { id: 1, code: "A-101", project: "أبراج النخيل", type: "شقة", area: 145, rooms: 4, price: 680000, status: "متاح" },
  { id: 2, code: "A-203", project: "أبراج النخيل", type: "شقة", area: 132, rooms: 3, price: 610000, status: "متاح" },
  { id: 3, code: "B-105", project: "واجهة جدة", type: "شقة", area: 168, rooms: 4, price: 790000, status: "محجوز" },
  { id: 4, code: "V-01", project: "فلل المروج", type: "فيلا", area: 260, rooms: 5, price: 1350000, status: "متاح" },
  { id: 5, code: "A-304", project: "واجهة جدة", type: "شقة", area: 151, rooms: 4, price: 720000, status: "مباع" },
  { id: 6, code: "V-03", project: "فلل المروج", type: "فيلا", area: 290, rooms: 6, price: 1490000, status: "متاح" }
];

export default function UnitsExplorer() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("الكل");
  const [type, setType] = useState("الكل");
  const units = useMemo(() => sampleUnits.filter(u =>
    (status === "الكل" || u.status === status) &&
    (type === "الكل" || u.type === type) &&
    (u.code + u.project).toLowerCase().includes(query.toLowerCase())
  ), [query, status, type]);

  return <div>
    <div className="filters">
      <input aria-label="بحث" placeholder="ابحث باسم المشروع أو كود الوحدة..." value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="حالة الوحدة" value={status} onChange={e => setStatus(e.target.value)}><option>الكل</option><option>متاح</option><option>محجوز</option><option>مباع</option></select>
      <select aria-label="نوع العقار" value={type} onChange={e => setType(e.target.value)}><option>الكل</option><option>شقة</option><option>فيلا</option></select>
    </div>
    <p className="resultsCount">عدد النتائج: {units.length}</p>
    <div className="unitGrid">{units.map(unit => <article className="unitCard" key={unit.id}>
      <div className="unitVisual"><span className={"status " + (unit.status === "متاح" ? "available" : unit.status === "محجوز" ? "reserved" : "sold")}>{unit.status}</span><div className="miniBuilding">⌂</div><small>{unit.project}</small></div>
      <div className="unitInfo"><div className="unitTop"><h3>{unit.type} — {unit.code}</h3><span>{unit.area} م²</span></div><p>{unit.rooms} غرف · {unit.project}</p><strong>{unit.price.toLocaleString("ar-SA")} ر.س</strong></div>
    </article>)}</div>
    {units.length === 0 && <div className="emptyState">لا توجد وحدات مطابقة لخيارات البحث.</div>}
  </div>;
}