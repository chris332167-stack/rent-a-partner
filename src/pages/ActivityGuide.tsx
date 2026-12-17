import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BookingLink, Eyebrow } from '../components/Site';
import { cities } from '../content';
import { activities, activityGroups } from '../activities';
import { bookingQuery } from '../content';
import { Missing } from './Guides';

export function ActivityDirectory() {
  return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>COMPANION + ACTIVITIES · FRIENDS + SOCIAL</Eyebrow><h1>Find your kind of outing</h1><p>Explore platonic activity ideas, then choose a city to plan a public meetup.</p></header>{activityGroups.map(group => <section key={group} className="mb-10"><h2 className="mb-5">{group}</h2><div className="city-grid">{activities.filter(item => item.group === group).map(item => <article className="panel" key={item.id}><h3>{item.title}</h3><p>{item.tip}</p><Link className="text-link mt-3" to={`/activities/${item.id}`}>Explore cities <ArrowRight size={16}/></Link></article>)}</div></section>)}</div>;
}

export function ActivityGuide() {
  const { activity: id, city: cityId } = useParams();
  const activity = activities.find(item => item.id === id);
  const city = cityId ? cities.find(item => item.id === cityId) : undefined;
  if (!activity || (cityId && !city)) return <Missing/>;
  return <article className="wrap section"><Link className="text-link back" to="/activities"><ArrowLeft size={16}/> All activities</Link><header className="section-heading page-heading"><Eyebrow>{activity.group}</Eyebrow><h1>{activity.title}{city ? ` in ${city.name}` : ' in Pakistan'}</h1><p>{activity.tip}</p></header><div className="guide-grid"><section className="panel"><h2>Plan a public meetup</h2><p>{city ? `${city.name}: ${city.venues}. ${city.tip}` : 'Choose a public venue in a city near you, then share the meetup point and itinerary with our team.'}</p><p>Set expectations in advance, check venue hours, and note any accessibility needs. Companionship is platonic; tickets and personal purchases are separate from the quoted fare.</p><BookingLink to={`/start-order${bookingQuery(city?.id, activity.occasion)}`}/></section><aside className="panel"><h2>Choose a city</h2><div className="guide-links">{cities.map(item => <Link key={item.id} to={`/activities/${activity.id}/${item.id}`}><span className="flex items-center gap-2"><MapPin size={15}/>{item.name}</span><ArrowRight size={16}/></Link>)}</div></aside></div></article>;
}
