'use client';
export default function ConfirmButton({ ask, label, className }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(ask)) e.preventDefault(); }}>{label}</button>;
}
