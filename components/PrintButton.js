'use client';
export default function PrintButton({ label }) { return <button type="button" className="btn g noprint" onClick={() => window.print()}>{label}</button>; }
