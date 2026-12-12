import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookingLink, Eyebrow, OccasionCards, Questions, StepCards } from '../components/Site';
import { EditorialPhoto } from '../components/EditorialPhoto';
import { cities, heroPhoto } from '../content';

export default function Index() {
  return <>
    <section className="hero wrap">
      <div className="hero-copy"><Eyebrow>PLATONIC COMPANIONSHIP · PAKISTAN</Eyebrow><h1>Good company.<br /><em>Better occasions.</em></h1><p>Book a platonic companion for weddings, coffee, city outings, and everything in between. No swiping, just a plan.</p><div className="flex flex-wrap items-center gap-3"><BookingLink /><Link className="btn btn-outline" to="/how-it-works">How it works <ArrowRight size={16} /></Link></div><div className="hero-note"><span /> Welcome offer · 50% off your first two eligible meetups</div></div>
      <div className="hero-visual"><EditorialPhoto topic="Lahore Fort" fallback={heroPhoto} eager credit /><div className="hero-stamp"><span className="icon-tile"><MapPin size={21} strokeWidth={1.6} /></span><div><b>Made for Pakistan</b><small>12 cities to explore</small></div></div></div>
    </section>
    <section className="trust" aria-label="Service principles"><div className="wrap trust-items"><span><ShieldCheck />Safety first</span><span><UsersRound />100% platonic</span><span><BadgeCheck />Free to sign up</span><span><MapPin />Across Pakistan</span></div></section>
    <section className="wrap section"><header className="section-heading centered"><Eyebrow>THE PROCESS</Eyebrow><h2>Good company in four simple steps</h2><p>Make a plan, not a profile. Here’s how an order comes together.</p></header><StepCards /></section>
    <section className="section tinted"><div className="wrap"><header className="section-heading section-split"><div><Eyebrow>FIND YOUR OCCASION</Eyebrow><h2>Plans worth sharing</h2><p>From big celebrations to everyday outings.</p></div><Link className="text-link" to="/occasions">Explore all occasions <ArrowRight size={17} /></Link></header><OccasionCards limit={3} /></div></section>
    <section className="wrap section"><header className="section-heading section-split"><div><Eyebrow>THE CITY DIRECTORY</Eyebrow><h2>Find your city</h2><p>Explore public meeting spots and outing ideas across Pakistan.</p></div><Link className="text-link" to="/cities">View all 12 cities <ArrowRight size={17} /></Link></header><div className="city-grid">{cities.slice(0, 6).map(city => <Link to={`/cities/${city.id}`} className="city-card" key={city.id}><span className="icon-tile"><MapPin size={19} /></span><div><h3>{city.name}</h3><p>{city.region}</p></div><ArrowRight className="ml-auto" size={17} /></Link>)}</div></section>
    <section className="section tinted"><div className="wrap faq-layout"><div className="section-heading"><Eyebrow>GOOD TO KNOW</Eyebrow><h2>Common questions</h2><p>What to know before requesting your first outing.</p></div><Questions /></div></section>
  </>;
}
