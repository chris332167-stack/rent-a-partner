import { ArrowRight, BadgeCheck, CalendarDays, CreditCard, Menu, UserRoundPlus, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/integrations/supabase/session';
import { faqs, occasions, photo } from '../content';
import { policies, supportEmail } from '../policies';
import { EditorialPhoto, occasionTopics } from './EditorialPhoto';

const navigation = [['How it works', '/how-it-works'], ['Activities', '/activities'], ['Cities', '/cities'], ['Safety', '/safety']];
export function Brand() {return <Link className="brand weekend-brand" to="/"><img className="brand-mark" src="/brand.svg" alt="" /><span>WeekendBuddyPK</span></Link>;}
export function Site() {
  const [menuPath, setMenuPath] = useState('');
  const [error,setError] = useState('');
  const { pathname } = useLocation();
  const {session} = useSession();
  const open = menuPath === pathname;
  const accountLinks = session ? [['My bookings','/bookings'],['Start booking','/start-order']] : [['Log in','/login'],['Sign up free','/register']];
  async function signOut() {setError(''); try {const {error} = await supabase.auth.signOut(); if (error) throw error; setMenuPath('');} catch {setError('Could not sign out right now. Please try again.');}} 
  return <><a className="skip" href="#main">Skip to content</a><header className="site-header"><div className="wrap nav-wrap"><Brand /><nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([text, to]) => <NavLink key={to} to={to}>{text}</NavLink>)}</nav><div className="nav-actions"><Link className="login-link" to={accountLinks[0][1]}>{accountLinks[0][0]}</Link><Link className="btn btn-dark nav-cta" to={accountLinks[1][1]}>{accountLinks[1][0]} <ArrowRight size={15} /></Link><button className="menu-toggle" type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setMenuPath(open ? '' : pathname)}>{open ? <X /> : <Menu />}</button></div></div>{open && <nav className="mobile-nav wrap" aria-label="Mobile navigation">{[...navigation, ...accountLinks].map(([text, to]) => <NavLink key={to} onClick={() => setMenuPath('')} to={to}>{text}</NavLink>)}<a className="py-2" href={`mailto:${supportEmail}`}>Email support</a>{session && <button type="button" className="text-left text-sm py-2" onClick={signOut}>Log out</button>}</nav>}</header><main id="main" tabIndex={-1}><Outlet /></main><footer className="footer"><div className="wrap flex flex-wrap items-start justify-between gap-8"><div><Brand /><p>Platonic company for public outings in Pakistan.</p><a className="mt-3 inline-block font-semibold underline" href={`mailto:${supportEmail}`}>{supportEmail}</a></div><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-4">{[...navigation, ['Pricing', '/pricing'], ['FAQs', '/faq'], ...policies.filter(policy => policy.slug !== 'safety').map(policy => [policy.title, `/${policy.slug}`])].map(([text, to]) => <Link key={to} to={to}>{text}</Link>)}{session && <button type="button" onClick={signOut}>Log out</button>}</nav></div><div className="wrap footer-bottom"><span>© 2026 WeekendBuddyPK · All rights reserved</span>{error && <span role="alert">{error}</span>}</div></footer></>;
}
export function Eyebrow({children}: {children: React.ReactNode}) {return <div className="eyebrow"><span />{children}</div>;}
export function BookingLink({to = '/start-order', children = 'Start a booking'}: {to?: string; children?: React.ReactNode}) {
  const {session} = useSession();
  return <Link to={session ? to : to.replace('/start-order','/register')} className="btn btn-dark">{children}<ArrowRight size={17} /></Link>;
}
export const steps = [
  {icon: UserRoundPlus, title: 'Sign up free', text: 'Create your account with email or Google.'},
  {icon: BadgeCheck, title: 'Verify your identity', text: 'Submit a current selfie and government ID for private review.'},
  {icon: CalendarDays, title: 'Plan your outing', text: 'Pick the places, date, and occasion, then request a fare quote.'},
  {icon: CreditCard, title: 'Pay & confirm', text: 'Choose advance or full payment in your signed-in checkout. We’ll review the transfer before confirming.'},
];
export function StepCards() {return <div className="steps-grid">{steps.map(({icon: Icon, title, text}, i) => <article key={title} className="step-card"><div className="flex items-center justify-between"><span className="icon-tile"><Icon size={21} strokeWidth={1.6} /></span><span className="step-index">0{i + 1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>;}
export function OccasionCards({limit}: {limit?: number}) {return <div className="occasion-grid">{occasions.slice(0, limit ?? occasions.length).map(o => <article className="occasion-card" key={o.id}><EditorialPhoto topic={occasionTopics[o.id]} fallback={photo(o.image, 900)} credit /><Link className="occasion-content" to={`/occasions/${o.id}`}><div><h3>{o.name}</h3><p>{o.caption}</p></div><span className="circle-arrow"><ArrowRight size={17} /></span></Link></article>)}</div>;}
export function Questions() {return <Accordion type="single" collapsible className="questions">{faqs.map(([q, a]) => <AccordionItem className="question" value={q} key={q}><AccordionTrigger className="question-trigger">{q}</AccordionTrigger><AccordionContent className="question-answer">{a}</AccordionContent></AccordionItem>)}</Accordion>;}
