import { ArrowLeft, ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BookingLink, Eyebrow, OccasionCards, Questions, StepCards } from '../components/Site';
import { EditorialPhoto, occasionTopics } from '../components/EditorialPhoto';
import { cities, bookingQuery, heroPhoto, money, occasions, photo } from '../content';
import { places, venueChoices } from '../places';

export function CityDirectory() {return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>ACROSS PAKISTAN</Eyebrow><h1>Explore by city</h1><p>Find public venues and outing ideas across 12 Pakistani cities.</p></header><div className="city-feature mb-8"><EditorialPhoto topic="Faisal Mosque" fallback={heroPhoto} className="w-full max-h-80 object-cover rounded-2xl" credit /></div><div className="city-grid">{cities.map(city => <Link to={`/cities/${city.id}`} key={city.id} className="city-card"><span className="icon-tile"><MapPin size={20} /></span><div><h3>{city.name}</h3><p>{places[city.id].slice(0,2).map(p => p.name).join(' · ')}</p></div><ArrowRight className="ml-auto shrink-0" size={17} /></Link>)}</div></div>;}
export function OccasionDirectory() {return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>THE OCCASION DIRECTORY</Eyebrow><h1>Make a plan worth sharing</h1><p>Explore ideas for platonic company at public outings and events.</p></header><OccasionCards /></div>;}
export function CityGuide() {
  const {city:id} = useParams();
  const city = cities.find(c => c.id === id);
  if (!city) return <Missing />;
  return <div className="wrap section"><Link className="text-link back" to="/cities"><ArrowLeft size={16} /> All cities</Link><header className="section-heading page-heading"><Eyebrow>{city.region}</Eyebrow><h1>Plan an outing in {city.name}</h1><p>Ideas for public meetups, celebrations, and casual outings.</p></header><div className="guide-grid"><article className="panel"><h2>Where to go</h2><p>{city.tip} Check venue hours and access before setting your itinerary.</p><ul className="venue-list">{places[city.id].map(p => <li key={p.name}><MapPin size={14} />{p.name}</li>)}</ul><div className="mt-6"><BookingLink to={`/start-order${bookingQuery(city.id)}`} /></div></article><aside className="panel"><EditorialPhoto topic={city.name} fallback={heroPhoto} className="guide-photo mb-2" credit /><h3 className="mt-4">Choose an occasion</h3><div className="guide-links">{occasions.map(o => <Link key={o.id} to={`/occasions/${o.id}${bookingQuery(city.id)}`}>{o.name}<ArrowRight size={16} /></Link>)}</div></aside></div></div>;
}
export function OccasionGuide() {
  const { occasion } = useParams();
  const [params] = useSearchParams();
  const o = occasions.find(x => x.id === occasion);
  const city = cities.find(c => c.id === params.get('city'));
  if (!o) return <Missing />;
  const featuredCities = city ? [city] : cities.slice(0,3);
  return <div className="wrap section"><Link className="text-link back" to="/occasions"><ArrowLeft size={16} /> All occasions</Link><div className="guide-grid guide-feature"><article><header className="section-heading page-heading"><Eyebrow>OCCASION GUIDE</Eyebrow><h1>{o.name}</h1><p>{o.caption}{city ? ` Planning in ${city.name}?` : ''}</p></header><h2>What to include in your plan</h2><p>{o.guide} Keep the meetup at a public venue and state any timing or accessibility needs upfront.</p><BookingLink to={`/start-order${bookingQuery(city?.id,o.id)}`} /></article><EditorialPhoto topic={occasionTopics[o.id]} fallback={photo(o.image,1400)} className="guide-photo" credit /></div><h2 className="mt-10">Places to consider</h2><div className="city-grid mt-4">{featuredCities.map(c => <article key={c.id} className="panel"><h3><Link className="inline-link" to={`/cities/${c.id}`}>{c.name}</Link></h3><ul className="venue-list mt-4">{venueChoices(c.id,o.id).relevant.slice(0,4).map(p => <li key={p.name}><MapPin size={14} />{p.name}</li>)}</ul><Link className="text-link mt-4" to={`/occasions/${o.id}${bookingQuery(c.id)}`}>Plan in {c.name}<ArrowRight size={15} /></Link></article>)}</div><div className="city-pills">{cities.map(c => <Link key={c.id} to={`/occasions/${o.id}${bookingQuery(c.id)}`}>{c.name}</Link>)}</div></div>;
}
const info = {
  how: ['THE BOOKING PROCESS', 'How it works', 'Choose what you want to do, where, and when. Then request a quote. There are no profiles to browse.'],
  safety: ['OUR SERVICE BOUNDARIES', 'Safety & verification', 'Companionship is platonic and outings are planned for public venues.'],
  pricing: ['CLEAR, ITEMIZED FARES', 'Pricing', 'See your hourly fare, reviewed fuel charge, and any welcome discount before payment.'],
  faq: ['GOOD TO KNOW', 'Frequently asked questions', 'Answers about booking, verification, pricing and payments.'],
};
export function InfoPage({page}: {page: keyof typeof info}) {
  const [label, title, text] = info[page];
  return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>{label}</Eyebrow><h1>{title}</h1><p>{text}</p></header>{page === 'how' ? <><StepCards /><div className="mt-8"><BookingLink /></div></> : page === 'faq' ? <Questions /> : page === 'safety' ? <div className="guide-grid"><article className="panel"><ShieldCheck className="mb-4" /><h2>Public venues only</h2><p>Choose a visible meeting point at a café, mall, public event, or similar venue. Respect boundaries and leave the outing if you feel unsafe.</p><h3>Private document review</h3><p>Submit a current selfie and a government ID in your account. Your documents are kept in private storage and used to review your identity. Never share them with a companion.</p><BookingLink /></article><div className="panel"><h3>What verification means</h3><p>Our team reviews the submitted documents before you can request an outing. Verification does not guarantee anyone’s safety.</p></div></div> : <div className="guide-grid"><article className="panel"><h2>{money(2000)} / hour</h2><p>Fuel is {money(25)} per kilometre, based on a reviewed route. Tickets, meals, and purchases are separate.</p><p>New members get 50% off their first two eligible bookings within 30 days of signing up.</p><BookingLink /></article><article className="panel"><h3>Example: 2 hours, 8 km</h3><dl className="line-items"><div><dt>Companion time</dt><dd>{money(4000)}</dd></div><div><dt>Fuel</dt><dd>{money(200)}</dd></div><div><dt>Subtotal</dt><dd>{money(4200)}</dd></div><div><dt>Welcome offer · if eligible</dt><dd>−{money(2100)}</dd></div><div className="total"><dt>Total with offer</dt><dd>{money(2100)}</dd></div></dl></article></div>}</div>;
}
export function Missing() {return <div className="wrap section"><Eyebrow>PAGE NOT FOUND</Eyebrow><h1>That page isn’t here.</h1><Link className="text-link mt-6" to="/"><ArrowLeft size={16} /> Return home</Link></div>;}
