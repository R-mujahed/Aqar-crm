import { NextResponse } from "next/server";

// Public endpoint intentionally exposes only non-sensitive listing fields.
// Replace sample records with rows from the dedicated public_units view/table.
const units = [
  { code: "A-101", project: "أبراج النخيل", type: "شقة", area: 145, rooms: 4, price: 680000, status: "متاح" },
  { code: "V-01", project: "فلل المروج", type: "فيلا", area: 260, rooms: 5, price: 1350000, status: "متاح" }
];

export async function GET() {
  return NextResponse.json({ units }, { headers: { "Cache-Control": "public, max-age=60" } });
}