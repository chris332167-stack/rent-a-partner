import { ArrowLeft, ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { DemoLink, Eyebrow, OccasionCards, Questions, StepCards } from '../components/Site';
import { cities, demoQuery, money, occasions, photo } from '../content';

export function CityDirectory() {return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>ACROSS PAKISTAN</Eyebrow><h1>Explore by city</h1><p>Find public venues and outing ideas in 12 Pakistani cities. These are planning guides, not live service listings.</p></header><figure className="mb-7"><img src="/islamabad.svg" alt="Illustration of Faisal Mosque against the Margalla Hills" width="980" height="330" className="w-full max-h-80 object-cover rounded-2xl" /><figcaption className="mt-2 text-xs text-[var(--muted)]">Faisal Mosque · Islamabad</figcaption></figure><div className="city-grid">{cities.map(city => <Link to={`/cities/${city.id}`} key={city.id} className="city-card"><span className="icon-tile"><MapPin size={20} /></span><div><h3>{city.name}</h3><p>{city.region}</p></div><ArrowRight className="ml-auto" size={17} /></Link>)}</div></div>;}
export function OccasionDirectory() {return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>THE OCCASION DIRECTORY</Eyebrow><h1>Make a plan worth sharing</h1><p>Explore ideas for platonic company at public outings and events.</p></header><OccasionCards /></div>;}
export function CityGuide() {
  const { city: id } = useParams();
  const city = cities.find(c => c.id === id);
  if (!city) return <Missing />;
  return <div className="wrap section"><Link className="text-link back" to="/cities"><ArrowLeft size={16} /> All cities</Link><header className="section-heading page-heading"><Eyebrow>{city.region}</Eyebrow><h1>Plan an outing in {city.name}</h1><p>Ideas for public meetups, celebrations, and casual outings.</p></header><div className="guide-grid"><article className="panel"><h2>Where to go</h2><p>Consider {city.venues}. Check venue hours and access before setting your itinerary.</p><h3>A local planning tip</h3><p>{city.tip}</p><h3>Sample budget</h3><p>A two-hour outing with an illustrative 8 km trip costs {money(4200)} in the demo. It’s not a live quote.</p><div className="mt-6"><DemoLink to={`/register${demoQuery(city.id)}`} /></div></article><aside className="panel"><h3>Choose an occasion</h3><div className="guide-links">{occasions.map(o => <Link key={o.id} to={`/occasions/${o.id}${demoQuery(city.id)}`}>{o.name}<ArrowRight size={16} /></Link>)}</div></aside></div></div>;
}
export function OccasionGuide() {
  const { occasion } = useParams();
  const o = occasions.find(x => x.id === occasion);
  const requested = new URLSearchParams(window.location.search).get('city');
  const city = cities.find(c => c.id === requested);
  if (!o) return <Missing />;
  return <div className="wrap section"><Link className="text-link back" to="/occasions"><ArrowLeft size={16} /> All occasions</Link><div className="guide-grid guide-feature"><article><header className="section-heading page-heading"><Eyebrow>OCCASION GUIDE</Eyebrow><h1>{o.name}</h1><p>{o.caption}{city ? ` Planning in ${city.name}?` : ''}</p></header><h2>What to include in your plan</h2><p>{o.guide} Keep the meetup at a public venue and state any timing or accessibility needs upfront.</p><p>Example: two hours of company plus an illustrative 8 km trip comes to {money(4200)}. <Link className="inline-link" to="/pricing">See demo pricing</Link>.</p><DemoLink to={`/register${demoQuery(city?.id, o.id)}`} /></article><img src={photo(o.image)} alt="" className="guide-photo" /></div><h3 className="mt-12">Explore city guides</h3><div className="city-pills">{cities.map(c => <Link key={c.id} to={`/cities/${c.id}`}>{c.name}</Link>)}</div></div>;
}
const info = {
  how: ['THE BOOKING PROCESS', 'How it works', 'Choose what you want to do, where, and when. This is an order-based service concept—not a profile directory.'],
  safety: ['OUR SERVICE BOUNDARIES', 'Safety & verification', 'Companionship is platonic and outings are planned for public venues.'],
  pricing: ['CLEAR, ITEMIZED ESTIMATES', 'Pricing', 'See the hourly rate and a sample travel charge before checkout.'],
  faq: ['GOOD TO KNOW', 'Frequently asked questions', 'Answers about the service, the booking demo, and what is not live yet.'],
};
export function InfoPage({page}: {page: keyof typeof info}) {
  const [label, title, text] = info[page];
  return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>{label}</Eyebrow><h1>{title}</h1><p>{text}</p></header>{page === 'how' ? <><StepCards /><div className="mt-8"><DemoLink /></div></> : page === 'faq' ? <Questions /> : page === 'safety' ? <div className="guide-grid"><article className="panel"><ShieldCheck className="mb-4" /><h2>Public venues only</h2><p>Choose a visible meeting point at a café, mall, public event, or similar venue. Respect boundaries, and leave the outing if you feel unsafe.</p><h3>No personal documents in the demo</h3><p>The verification screen uses built-in sample documents. No selfie or government ID is uploaded or reviewed.</p><DemoLink /></article><div className="panel"><h3>What verification shows</h3><p>The demo shows how a submission might move from pending to reviewed. A sample badge does not certify a real person or guarantee safety.</p></div></div> : <div className="guide-grid"><article className="panel"><h2>{money(2000)} / hour</h2><p>The demo adds an illustrative fuel charge of {money(25)} per kilometre. It does not use live routing. Venue tickets, meals, and purchases are separate.</p><DemoLink /></article><article className="panel"><h3>Example: 2 hours, 8 km</h3><dl className="line-items"><div><dt>Companion time</dt><dd>{money(4000)}</dd></div><div><dt>Sample fuel charge</dt><dd>{money(200)}</dd></div><div className="total"><dt>Estimated total</dt><dd>{money(4200)}</dd></div></dl></article></div>}</div>;
}
export function Missing() {return <div className="wrap section"><Eyebrow>PAGE NOT FOUND</Eyebrow><h1>That page isn’t here.</h1><Link className="text-link mt-6" to="/"><ArrowLeft size={16} /> Return home</Link></div>;}
