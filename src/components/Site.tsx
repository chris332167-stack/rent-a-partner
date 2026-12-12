import { ArrowRight, BadgeCheck, CalendarDays, CreditCard, Menu, UserRoundPlus, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { faqs, occasions, photo } from '../content';

const navigation = [['How it works', '/how-it-works'], ['Occasions', '/occasions'], ['Cities', '/cities'], ['Safety', '/safety']];
export function Brand() { return <Link className="brand" to="/"><img src="/brand.svg" width="40" height="40" alt="" /><span>Rent a Partner<small>PAKISTAN</small></span></Link>; }
export function Site() {
  const [menuPath, setMenuPath] = useState('');
  const { pathname } = useLocation();
  const open = menuPath === pathname;
  return <><a className="skip" href="#main">Skip to content</a><header className="site-header"><div className="wrap nav-wrap"><Brand /><nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([text, to]) => <NavLink key={to} to={to}>{text}</NavLink>)}</nav><div className="nav-actions"><Link className="login-link" to="/login">Log in</Link><Link className="btn btn-dark nav-cta" to="/register">Sign up free <ArrowRight size={15} /></Link><button className="menu-toggle" type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setMenuPath(open ? '' : pathname)}>{open ? <X /> : <Menu />}</button></div></div>{open && <nav className="mobile-nav wrap" aria-label="Mobile navigation">{[...navigation, ['Log in', '/login'], ['Sign up free', '/register']].map(([text, to]) => <NavLink key={to} onClick={() => setMenuPath('')} to={to}>{text}</NavLink>)}</nav>}</header><main id="main" tabIndex={-1}><Outlet /></main><footer className="footer"><div className="wrap flex flex-wrap items-start justify-between gap-8"><div><Brand /><p>Platonic company for public outings in Pakistan.</p></div><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-4">{[...navigation, ['Pricing', '/pricing'], ['FAQs', '/faq']].map(([text, to]) => <Link key={to} to={to}>{text}</Link>)}</nav></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Rent a Partner</span><span>Demo only · No live bookings or payments</span></div></footer></>;
}
export function Eyebrow({children}: {children: React.ReactNode}) { return <div className="eyebrow"><span />{children}</div>; }
export function DemoLink({to = '/register', children = 'Try the booking demo'}: {to?: string; children?: React.ReactNode}) { return <Link to={to} className="btn btn-dark">{children}<ArrowRight size={17} /></Link>; }
export const steps = [
  {icon: UserRoundPlus, title: 'Sign up free', text: 'Start with a sample account. No personal details needed.'},
  {icon: BadgeCheck, title: 'Verify your identity', text: 'See how selfie and ID checks work with sample documents.'},
  {icon: CalendarDays, title: 'Plan your outing', text: 'Choose an occasion, set a time, and see your estimated fare.'},
  {icon: CreditCard, title: 'Review & finish', text: 'Try a local transfer option and finish the simulated booking.'},
];
export function StepCards() { return <div className="steps-grid">{steps.map(({icon: Icon, title, text}, i) => <article key={title} className="step-card"><div className="flex items-center justify-between"><span className="icon-tile"><Icon size={21} strokeWidth={1.6} /></span><span className="step-index">0{i + 1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>; }
export function OccasionCards({limit}: {limit?: number}) {return <div className="occasion-grid">{occasions.slice(0, limit ?? occasions.length).map(o => <Link className="occasion-card" to={`/occasions/${o.id}`} key={o.id}><img src={photo(o.image, 720)} alt="" loading="lazy" /><div className="occasion-content"><div><h3>{o.name}</h3><p>{o.caption}</p></div><span className="circle-arrow"><ArrowRight size={17} /></span></div></Link>)}</div>;}
export function Questions() {return <Accordion type="single" collapsible className="questions">{faqs.map(([q, a]) => <AccordionItem className="question" value={q} key={q}><AccordionTrigger className="question-trigger">{q}</AccordionTrigger><AccordionContent className="question-answer">{a}</AccordionContent></AccordionItem>)}</Accordion>;}
