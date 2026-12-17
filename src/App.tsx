import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Site } from './components/Site';
import Index from './pages/Index';
import Booking, { bookingPaths } from './pages/Booking';
import { ActivityDirectory, ActivityGuide } from './pages/ActivityGuide';
import { CityDirectory, CityGuide, InfoPage, Missing, OccasionDirectory, OccasionGuide } from './pages/Guides';
import Policy from './pages/Policy';
import Admin from './pages/Admin';
import { cities, occasions } from './content';
import { activities } from './activities';
import { policies, siteOrigin } from './policies';
import { SessionProvider } from './integrations/supabase/session';
import './App.css';

const metadata: Record<string, [string, string]> = {
  '/how-it-works': ['How it works', 'Explore the four steps to book platonic companionship.'],
  '/safety': ['Safety & verification', 'Learn about public meeting places, platonic boundaries, and private identity verification.'],
  '/pricing': ['Pricing', 'View the hourly rate, fuel charge, and welcome offer.'],
  '/faq': ['FAQs', 'Answers about WeekendBuddyPK, public outings, and the booking process.'],
  '/cities': ['City directory', 'Explore public outing ideas and local planning tips for 12 cities in Pakistan.'],
  '/occasions': ['Occasion guides', 'Plan a wedding plus-one, coffee outing, dinner, city visit, or other public event.'],
  '/activities': ['Companion + Activities | Friends + Social', 'Explore platonic activity and social outing guides across Pakistan.'],
};
const home = ['WeekendBuddyPK | Platonic Company in Pakistan', 'Book platonic company for weddings, meals, city outings, and public events across Pakistan.'];
function RouteDetails() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const city = cities.find(c => `/cities/${c.id}` === path);
    const occasion = occasions.find(o => `/occasions/${o.id}` === path);
    const policy = policies.find(item => `/${item.slug}` === path);
    const activityPath = path.match(/^\/activities\/([^/]+)(?:\/([^/]+))?$/);
    const activity = activityPath ? activities.find(item => item.id === activityPath[1]) : undefined;
    const activityCity = activityPath?.[2] ? cities.find(item => item.id === activityPath[2]) : undefined;
    const privatePage = bookingPaths.includes(path.slice(1)) || path === '/admin';
    const detail = metadata[path] ?? (policy ? [policy.title.replace('&amp;', '&'), `WeekendBuddyPK ${policy.title.replace('&amp;', '&').toLowerCase()}. Contact ${'info@weekendbuddypk.com'} for support.`] : city ? [`Outing guide for ${city.name}`, `Ideas for platonic public outings in ${city.name}, including ${city.venues}.`] : occasion ? [occasion.name, occasion.guide] : activity ? [`${activity.title}${activityCity ? ` in ${activityCity.name}` : ''} | WeekendBuddyPK`, activity.tip] : null);
    document.title = detail ? `${detail[0]} | WeekendBuddyPK` : privatePage ? 'Your booking | WeekendBuddyPK' : path === '/' ? home[0] : 'Page not found | WeekendBuddyPK';
    document.querySelector('meta[name="description"]')?.setAttribute('content', detail?.[1] ?? home[1]);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', privatePage || (!detail && path !== '/') ? 'noindex, follow' : 'index, follow');
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
    canonical.href = `${siteOrigin}${path}`;
    window.scrollTo(0, 0);
    if (path !== '/') document.getElementById('main')?.focus({preventScroll: true});
  }, [pathname]);
  return null;
}
export default function App() {
  return <SessionProvider><BrowserRouter><RouteDetails/><Routes><Route path="/admin" element={<Admin/>}/><Route element={<Site/>}><Route index element={<Index/>}/><Route path="how-it-works" element={<InfoPage page="how"/>}/><Route path="safety" element={<InfoPage page="safety"/>}/><Route path="pricing" element={<InfoPage page="pricing"/>}/><Route path="faq" element={<InfoPage page="faq"/>}/><Route path="cities" element={<CityDirectory/>}/><Route path="cities/:city" element={<CityGuide/>}/><Route path="occasions" element={<OccasionDirectory/>}/><Route path="occasions/:occasion" element={<OccasionGuide/>}/><Route path="activities" element={<ActivityDirectory/>}/><Route path="activities/:activity" element={<ActivityGuide/>}/><Route path="activities/:activity/:city" element={<ActivityGuide/>}/>{policies.map(policy => <Route key={policy.slug} path={policy.slug} element={<Policy policy={policy}/>}/>)}<Route element={<Booking/>}>{bookingPaths.map(path => <Route path={path} key={path} element={null}/>)}</Route><Route path="*" element={<Missing/>}/></Route></Routes></BrowserRouter></SessionProvider>;
}
