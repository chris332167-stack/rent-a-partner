import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Site } from './components/Site';
import Index from './pages/Index';
import Booking, { bookingPaths } from './pages/Booking';
import { CityDirectory, CityGuide, InfoPage, Missing, OccasionDirectory, OccasionGuide } from './pages/Guides';
import { cities, occasions } from './content';
import { SessionProvider } from './integrations/supabase/session';
import './App.css';

const metadata: Record<string, [string, string]> = {
  '/how-it-works': ['How it works', 'Explore the four steps to book platonic companionship.'],
  '/safety': ['Safety & verification', 'Learn about public meeting places, platonic boundaries, and private identity verification.'],
  '/pricing': ['Pricing', 'View the hourly rate, fuel charge, and welcome offer.'],
  '/faq': ['FAQs', 'Answers about Rent a Partner, public outings, and the booking process.'],
  '/cities': ['City directory', 'Explore public outing ideas and local planning tips for 12 cities in Pakistan.'],
  '/occasions': ['Occasion guides', 'Plan a wedding plus-one, coffee outing, dinner, city visit, or other public event.'],
};
const home = ['Rent a Partner | Platonic Company in Pakistan', 'Book platonic company for weddings, meals, city outings, and public events across Pakistan.'];
function RouteDetails() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const city = cities.find(c => `/cities/${c.id}` === path);
    const occasion = occasions.find(o => `/occasions/${o.id}` === path);
    const privatePage = bookingPaths.includes(path.slice(1));
    const detail = metadata[path] ?? (city ? [`Outing guide for ${city.name}`, `Ideas for platonic public outings in ${city.name}, including ${city.venues}.`] : occasion ? [occasion.name, occasion.guide] : null);
    document.title = detail ? `${detail[0]} | Rent a Partner` : privatePage ? 'Your booking | Rent a Partner' : path === '/' ? home[0] : 'Page not found | Rent a Partner';
    document.querySelector('meta[name="description"]')?.setAttribute('content', detail?.[1] ?? home[1]);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', privatePage || (!detail && path !== '/') ? 'noindex, follow' : 'index, follow');
    window.scrollTo(0, 0);
    if (path !== '/') document.getElementById('main')?.focus({preventScroll: true});
  }, [pathname]);
  return null;
}
export default function App() {return <SessionProvider><BrowserRouter><RouteDetails /><Routes><Route element={<Site />}><Route index element={<Index />} /><Route path="how-it-works" element={<InfoPage page="how" />} /><Route path="safety" element={<InfoPage page="safety" />} /><Route path="pricing" element={<InfoPage page="pricing" />} /><Route path="faq" element={<InfoPage page="faq" />} /><Route path="cities" element={<CityDirectory />} /><Route path="cities/:city" element={<CityGuide />} /><Route path="occasions" element={<OccasionDirectory />} /><Route path="occasions/:occasion" element={<OccasionGuide />} /><Route element={<Booking />}>{bookingPaths.map(path => <Route path={path} key={path} element={null} />)}</Route><Route path="*" element={<Missing />} /></Route></Routes></BrowserRouter></SessionProvider>;}
