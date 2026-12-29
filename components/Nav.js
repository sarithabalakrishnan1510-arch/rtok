'use client';
import { usePathname } from 'next/navigation';
import Icon from './icons';
export default function Nav({ labels }) {
  const path = usePathname();
  if (path.startsWith('/product/') || path === '/cart') return null;
  const items = [['/', 'nhome'], ['/account', 'user'], ['/cart', 'cart'], ['/menu', 'menu']];
  return <nav className="nav">{items.map(([href, icon], i) => { const on = path === href || (href === '/account' && path.startsWith('/account/')); return <a key={href} href={href} style={{ color: on ? '#06431A' : '#6B776D' }}><Icon d={icon} c={on ? '#06431A' : '#6B776D'} s={22} /><span>{labels[i]}</span></a>; })}</nav>;
}
