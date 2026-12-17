import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Site } from './components/Site';
import { ErrorBoundary } from './components/ErrorBoundary';
import Index from './pages/Index';
import Booking, { bookingPaths } from './pages/Booking';
import { ActivityDirectory, ActivityGuide, CategoryGuide } from './pages/ActivityGuide';
import { CityDirectory, CityGuide, InfoPage, Missing, OccasionDirectory, OccasionGuide } from './pages/Guides';
import Policy from './pages/Policy';
import Admin from './pages/Admin';
import { activities } from './activities';
import { cities, faqs, occasions } from './content';
import { policies, siteOrigin, supportEmail } from './policies';
import { SessionProvider } from './integrations/supabase/session';
import './App.css';

const pages: Record<string,{title:string;description:string;keywords?:string[]}> = {
  '/':{title:'WeekendBuddyPK | Managed Friendship & Social Companionship in Pakistan',description:'WeekendBuddyPK is a managed platonic friendship and social companionship service in Pakistan. Our team reviews requests and assigns companions for public outings.'},
  '/how-it-works':{title:'How it works',description:'Learn how WeekendBuddyPK reviews requests, verifies customers, quotes public outings, and coordinates a team companion.'},
  '/safety':{title:'Safety & identity verification',description:'Learn about WeekendBuddyPK’s public-meetup guidelines, private identity review, and platonic service boundaries.'},
  '/pricing':{title:'Pricing & welcome offer',description:'Companion time is Rs. 2,000 per hour with reviewed route fuel. See your itemized fare and eligible first-two-meetups offer in checkout.'},
  '/faq':{title:'Frequently asked questions',description:'Direct answers about managed social companionship, public outings, identity review, fare quotes, and private checkout.'},
  '/cities':{title:'City directory | Pakistan',description:'Explore local public outing venues and planning tips in 12 Pakistani cities.'},
  '/occasions':{title:'Outing and occasion guides',description:'Find public outing ideas for weddings, coffee, dining, entertainment, and cultural activities.'},
  '/activities':{title:'Companion + Activities | Friends + Social',description:'Browse 20 managed companionship and social activity topics, then explore guides by city.'},
};
const baseKeywords=['WeekendBuddyPK','managed friendship Pakistan','social companionship Pakistan','platonic companion Pakistan','public outing companion','friends in Pakistan','weekend outings','The Perfect Date inspiration'];
const policyDescriptions:Record<string,string>={about:'About WeekendBuddyPK, our managed friendship service, inspiration, and non-affiliation statement.',terms:'Terms and conditions for using WeekendBuddyPK’s platonic public-outing service.',privacy:'How WeekendBuddyPK handles account, identity-verification, booking, and receipt information.',safety:'Public-meetup and respectful-conduct guidance for WeekendBuddyPK customers.', 'booking-policy':'Eligibility, booking requests, quotes, payment review, offers, and changes.', 'prohibited-activities':'Activities and conduct that are not allowed on WeekendBuddyPK.'};
function updateMeta(key:string,value:string,attribute:'name'|'property'='name') {
  let element=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if(!element){element=document.createElement('meta');element.setAttribute(attribute,key);document.head.append(element);}
  element.content=value;
}
function pageTitleAndDescription(path:string) {
  const policy=policies.find(item=>`/${item.slug}`===path);
  if(policy) return {title:policy.title,description:policyDescriptions[policy.slug]??policy.title,keywords:[...baseKeywords,policy.title,'WeekendBuddyPK policy']};
  const city=cities.find(item=>path===`/cities/${item.id}`);
  if(city) return {title:`How to book a companion in ${city.name}`,description:`Find a managed social companion for public outings in ${city.name}. Local ideas include ${city.venues}. WeekendBuddyPK reviews your route and confirms availability.`,keywords:[...baseKeywords,city.name,`${city.name} social companion`,`${city.name} weekend outings`,city.venues]};
  const categoryMatch=path.match(/^\/categories\/([^/]+)(?:\/([^/]+))?$/);
  if(categoryMatch){const label=categoryMatch[1].split('-').map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' ');const city=cities.find(item=>item.id===categoryMatch[2]);return {title:`${label}${city?` in ${city.name}`:' in Pakistan'}`,description:`Explore ${label.toLowerCase()} with WeekendBuddyPK, a managed platonic companionship service. Our team reviews your public outing request and assigns an approved companion${city?` in ${city.name}`:''}.`,keywords:[...baseKeywords,label,city?.name??'Pakistan',`${label} Pakistan`]};}
  const occasion=occasions.find(item=>path===`/occasions/${item.id}`);
  if(occasion) return {title:occasion.name,description:occasion.guide,keywords:[...baseKeywords,occasion.name,occasion.caption]};
  const activityMatch=path.match(/^\/activities\/([^/]+)(?:\/([^/]+))?$/);
  const activity=activities.find(item=>item.id===activityMatch?.[1]);
  const activityCity=cities.find(item=>item.id===activityMatch?.[2]);
  if(activity) return {title:`${activity.title}${activityCity?` in ${activityCity.name}`:' in Pakistan'}`,description:`${activity.tip}${activityCity?` Plan a public ${activity.title.toLowerCase()} in ${activityCity.name} with a WeekendBuddyPK team companion.`:''}`,keywords:[...baseKeywords,activity.title,activity.group,activityCity?.name??'Pakistan',`${activity.title} Pakistan`]};
  return pages[path]??null;
}
function BreadcrumbData({path,title}:{path:string;title:string}) {
  const parts=path.split('/').filter(Boolean);
  const crumbs=[{name:'Home',url:siteOrigin}];
  let current='';
  parts.forEach((part,index)=>{current+=`/${part}`;const city=cities.find(item=>item.id===part);const activity=activities.find(item=>item.id===part);const policy=policies.find(item=>item.slug===part);const occasion=occasions.find(item=>item.id===part);const name=index===parts.length-1?title:city?.name??activity?.title??policy?.title??occasion?.name??(part==='activities'?'Activities':part==='cities'?'Cities':part==='occasions'?'Occasions':part);crumbs.push({name,url:`${siteOrigin}${current}`});});
  return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:item.url}))};
}
function RouteMetadata() {
  const {pathname}=useLocation();
  useEffect(()=>{
    const path=pathname.replace(/\/$/,'')||'/';
    const page=pageTitleAndDescription(path);
    const privateRoute=bookingPaths.includes(path.slice(1))||path==='/admin';
    const title=page?.title??(privateRoute?'Private operations':'Page not found');
    const description=page?.description??(privateRoute?'Private account and booking operations for WeekendBuddyPK.':'Find managed platonic companionship and social outings across Pakistan with WeekendBuddyPK.');
    const canonical=`${siteOrigin}${path}`;
    document.title=`${title}${title.includes('WeekendBuddyPK')?'':' | WeekendBuddyPK'}`;
    updateMeta('description',description);
    updateMeta('keywords',(page?.keywords??baseKeywords).join(', '));
    updateMeta('robots',privateRoute||(!page&&path!=='/')?'noindex, follow':'index, follow');
    updateMeta('og:title',document.title,'property');
    updateMeta('og:description',description,'property');
    updateMeta('og:type','website','property');
    updateMeta('og:url',canonical,'property');
    updateMeta('og:site_name','WeekendBuddyPK','property');
    updateMeta('twitter:card','summary_large_image');
    updateMeta('twitter:title',document.title);
    updateMeta('twitter:description',description);
    let canonicalLink=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if(!canonicalLink){canonicalLink=document.createElement('link');canonicalLink.rel='canonical';document.head.append(canonicalLink);}
    canonicalLink.href=canonical;
    const graph:Record<string,unknown>[]=[
      {'@context':'https://schema.org','@type':'Organization','@id':`${siteOrigin}/#organization`,name:'WeekendBuddyPK',url:siteOrigin,email:supportEmail,description:'A managed platonic friendship and social companionship platform for public outings in Pakistan.'},
      {'@context':'https://schema.org','@type':'Service','@id':`${siteOrigin}/#service`,name:'Managed social companionship',serviceType:'Platonic companionship for public social outings',provider:{'@id':`${siteOrigin}/#organization`},areaServed:{'@type':'Country',name:'Pakistan'},url:siteOrigin},
      BreadcrumbData({path,title}),
    ];
    if(path==='/'||path==='/faq') graph.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(([question,answer])=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}}))});
    let jsonLd=document.head.querySelector<HTMLScriptElement>('#weekendbuddy-structured-data');
    if(!jsonLd){jsonLd=document.createElement('script');jsonLd.id='weekendbuddy-structured-data';jsonLd.type='application/ld+json';document.head.append(jsonLd);}
    jsonLd.textContent=JSON.stringify(graph);
    window.scrollTo(0,0);
    if(path!=='/') document.getElementById('main')?.focus({preventScroll:true});
  },[pathname]);
  return null;
}
export default function App() {
  return <SessionProvider><BrowserRouter><RouteMetadata/><Routes><Route path="/admin" element={<ErrorBoundary><Admin/></ErrorBoundary>}/><Route element={<ErrorBoundary><Site/></ErrorBoundary>}><Route index element={<Index/>}/><Route path="how-it-works" element={<InfoPage page="how"/>}/><Route path="safety" element={<InfoPage page="safety"/>}/><Route path="pricing" element={<InfoPage page="pricing"/>}/><Route path="faq" element={<InfoPage page="faq"/>}/><Route path="cities" element={<CityDirectory/>}/><Route path="cities/:city" element={<CityGuide/>}/><Route path="occasions" element={<OccasionDirectory/>}/><Route path="occasions/:occasion" element={<OccasionGuide/>}/><Route path="activities" element={<ActivityDirectory/>}/><Route path="activities/:activity" element={<ActivityGuide/>}/><Route path="activities/:activity/:city" element={<ActivityGuide/>}/><Route path="categories/:slug" element={<CategoryGuide/>}/><Route path="categories/:slug/:city" element={<CategoryGuide/>}/>{policies.map(policy=><Route key={policy.slug} path={policy.slug} element={<Policy policy={policy}/>}/>)}<Route element={<Booking/>}>{bookingPaths.map(path=><Route path={path} key={path} element={null}/>)}</Route><Route path="*" element={<Missing/>}/></Route></Routes></BrowserRouter></SessionProvider>;
}
