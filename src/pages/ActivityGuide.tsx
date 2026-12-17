import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, MapPin, Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BookingLink, Eyebrow, Questions } from '../components/Site';
import { cities, bookingQuery } from '../content';
import { activities, activityGroups } from '../activities';
import { supabase } from '@/integrations/supabase/client';
import { Missing } from './Guides';
import { TopicTags } from '../components/TopicTags';

type KeywordCategory = {id:string;category_group:string;slug:string;title:string;primary_keyword:string;hot_keywords:string[];short_description:string;is_active:boolean;sort_order:number};

export function ActivityDirectory() {
  const [categories,setCategories]=useState<KeywordCategory[]>([]);
  const [query,setQuery]=useState('');
  const [group,setGroup]=useState('All');
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{let active=true;async function load(){setLoading(true);setError('');try{const {data,error}=await supabase.from('companion_categories').select('id,category_group,slug,title,primary_keyword,hot_keywords,short_description,is_active,sort_order').eq('is_active',true).order('sort_order');if(error)throw error;if(active)setCategories(Array.isArray(data)?data as KeywordCategory[]:[]);}catch(e){if(active)setError(e instanceof Error?e.message:'Could not load activity topics.');}finally{if(active)setLoading(false);}}void load();return()=>{active=false;};},[]);
  const visible=useMemo(()=>{const term=query.trim().toLocaleLowerCase();return categories.filter(item=>(group==='All'||item.category_group===group)&&(!term||`${item.title} ${item.primary_keyword} ${item.hot_keywords.join(' ')}`.toLocaleLowerCase().includes(term)));},[categories,group,query]);
  return <div className="wrap section"><header className="section-heading page-heading"><Eyebrow>COMPANION + ACTIVITIES · FRIENDS + SOCIAL</Eyebrow><h1>Find your kind of outing</h1><p>Search 20 managed companion topics and related keywords, then explore them across Pakistani cities. Our team assigns the companion; this is not an open marketplace.</p></header><section className="keyword-browser" aria-label="Filter companionship topics"><label className="keyword-search"><Search size={18}/><input aria-label="Search activity and related keywords" placeholder="Search topics or hot keywords" value={query} onChange={event=>setQuery(event.target.value)}/></label><div className="keyword-filters" role="group" aria-label="Filter by category"><button type="button" className={group==='All'?'active':''} onClick={()=>setGroup('All')}>All topics</button>{activityGroups.map(item=><button type="button" key={item} className={group===item?'active':''} onClick={()=>setGroup(item)}>{item}</button>)}</div></section>{error&&<p className="error-note" role="alert">{error} <button className="inline-link" onClick={()=>window.location.reload()}>Retry</button></p>}{loading?<p role="status">Loading topics…</p>:<><p className="keyword-count">{visible.length} matching topics</p><div className="keyword-grid">{visible.map(item=><article className="panel keyword-card" key={item.id}><span className="keyword-group">{item.category_group}</span><h2>{item.title}</h2><p className="keyword-primary">{item.primary_keyword}</p><p>{item.short_description}</p><div className="hot-keywords">{item.hot_keywords.map(term=><button type="button" key={term} onClick={()=>setQuery(term)}>{term}</button>)}</div><Link className="text-link" to={`/categories/${item.slug}`}>Explore this topic <ArrowRight size={16}/></Link></article>)}</div>{visible.length===0&&<p className="admin-empty">No matching topics. Try a different phrase.</p>}</>}<section className="mt-12"><h2>Explore by activity</h2><div className="city-grid mt-4">{activities.map(item=><article className="panel" key={item.id}><h3>{item.title}</h3><p>{item.tip}</p><Link className="text-link mt-3" to={`/activities/${item.id}`}>Explore cities <ArrowRight size={16}/></Link></article>)}</div></section></div>;
}

export function CategoryGuide() {
  const {slug,city:cityId}=useParams();
  const [category,setCategory]=useState<KeywordCategory|null>(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const city=cities.find(item=>item.id===cityId);
  useEffect(()=>{let active=true;async function load(){setLoading(true);setError('');try{const {data,error}=await supabase.from('companion_categories').select('id,category_group,slug,title,primary_keyword,hot_keywords,short_description,is_active,sort_order').eq('slug',slug).eq('is_active',true).maybeSingle();if(error)throw error;if(active)setCategory(data as KeywordCategory|null);}catch(e){if(active)setError(e instanceof Error?e.message:'Could not load this topic.');}finally{if(active)setLoading(false);}}void load();return()=>{active=false;};},[slug]);
  if(cityId&&!city)return <Missing/>;
  if(loading)return <div className="wrap section" role="status">Loading topic…</div>;
  if(error)return <div className="wrap section"><p className="error-note" role="alert">{error}</p><Link className="text-link" to="/activities">Back to topics</Link></div>;
  if(!category)return <Missing/>;
  return <article className="wrap section"><Link className="text-link back" to="/activities"><ArrowLeft size={16}/> All topics</Link><header className="section-heading page-heading"><Eyebrow>{category.category_group}</Eyebrow><h1>{category.title}{city?` in ${city.name}`:' in Pakistan'}</h1><p>{category.short_description}</p></header><div className="answer-block"><h2>{city?`How to book a companion in ${city.name}`:`How to book ${category.primary_keyword.toLowerCase()}`}</h2><p>WeekendBuddyPK reviews your public-outing request, checks team availability and route distance, and coordinates an approved internal companion. After identity verification, choose your activity, city, public meetup points, date and duration, then review your quote in private checkout.</p><ol><li>Create your account and complete identity review.</li><li>Submit a public outing plan and agree to the customer policies.</li><li>Review the team-checked route, fare, and payment choice before submitting a transfer.</li></ol></div><TopicTags cityId={city?.id}/><div className="hot-keywords">{category.hot_keywords.map(term=><span key={term}>{term}</span>)}</div>{city&&<section className="panel mt-6"><h2>Public places to consider in {city.name}</h2><p>{city.venues}. {city.tip}</p></section>}<div className="mt-6"><BookingLink to={`/start-order${bookingQuery(city?.id,undefined,category.slug)}`}/></div><section className="mt-10"><h2 className="mb-4">Questions about this service</h2><Questions/></section></article>;
}

export function ActivityGuide() {
  const {activity:id,city:cityId}=useParams();
  const activity=activities.find(item=>item.id===id);
  const city=cityId?cities.find(item=>item.id===cityId):undefined;
  if(!activity||(cityId&&!city))return <Missing/>;
  return <article className="wrap section"><Link className="text-link back" to="/activities"><ArrowLeft size={16}/> All activities</Link><header className="section-heading page-heading"><Eyebrow>{activity.group}</Eyebrow><h1>{activity.title}{city?` in ${city.name}`:' in Pakistan'}</h1><p>{activity.tip}</p></header><div className="answer-block"><h2>How to book a {activity.title.toLowerCase()}{city?` in ${city.name}`:''}</h2><p>{activity.tip} WeekendBuddyPK reviews your plan, confirms availability, and assigns an approved companion for a public outing.</p></div><TopicTags cityId={city?.id} activityId={activity.id}/><div className="guide-grid"><section className="panel"><h2>Plan a public meetup</h2><p>{city?`${city.name}: ${city.venues}. ${city.tip}`:'Choose a public venue in a city near you, then share the meetup point and itinerary with our team.'}</p><p>Set expectations in advance, check venue hours, and note any accessibility needs. Companionship is platonic; tickets and personal purchases are separate from the quoted fare.</p><BookingLink to={`/start-order${bookingQuery(city?.id,activity.occasion)}`}/></section><aside className="panel"><h2>Choose a city</h2><div className="guide-links">{cities.map(item=><Link key={item.id} to={`/activities/${activity.id}/${item.id}`}><span className="flex items-center gap-2"><MapPin size={15}/>{item.name}</span><ArrowRight size={16}/></Link>)}</div></aside></div><section className="mt-10"><h2 className="mb-4">Activity and booking questions</h2><Questions/></section></article>;
}
