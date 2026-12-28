export const P = {
  honey: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', food: 'M4 13h16a8 8 0 0 1-16 0zM9 9c0-2 2-2 2-4M14 9c0-2 2-2 2-4',
  pickle: 'M8 3h8v3H8zM7 8h10l1 3v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8z', beauty: 'M12 21c-5 0-8-3-8-8 5 0 8 3 8 8zM12 21c5 0 8-3 8-8-5 0-8 3-8 8zM12 17c-3-3-3-8 0-13 3 5 3 10 0 13z',
  craft: 'M4 9h16l-2 11H6zM8 9l4-6 4 6M9 13v4M15 13v4', home: 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5',
  nhome: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', shop: 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0', sell: 'M12 5v14M5 12h14', back: 'M15 5l-7 7 7 7',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z', share: 'M12 3v12M8 7l4-4 4 4M5 13v7h14v-7', cart: 'M3 4h2l2.4 11h10.4l2.2-8H6M9 20h.01M17 20h.01',
  cash: 'M4 7h16v10H4zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19h.01M17 19h.01', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5' };
export default function Icon({ d, c = '#123A35', s = 24, w = 1.8, fill = 'none' }) {
  return <svg aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[d] || d} /></svg>;
}
