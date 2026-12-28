import Icon from './icons';
export default function AccHead({ title, back }) {
  return <header className="head acc"><div className="row" style={{ justifyContent: 'flex-start' }}>{back && <a className="round" href={back} aria-label="Back"><Icon d="back" c="#fff" /></a>}<b>{title}</b></div></header>;
}
