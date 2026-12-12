import { useEffect, useState } from 'react';

const requests = new Map<string, Promise<{url:string; file:string} | null>>();
function findPhoto(topic: string) {
  const existing = requests.get(topic);
  if (existing) return existing;
  const params = new URLSearchParams({action:'query',format:'json',prop:'pageimages',piprop:'thumbnail|name',pithumbsize:'1400',pilicense:'free',redirects:'1',titles:topic,origin:'*'});
  const request = fetch(`https://en.wikipedia.org/w/api.php?${params}`).then(r => r.ok ? r.json() : null).then(result => {
    const pages = Object.values(result?.query?.pages ?? {}) as {thumbnail?: {source: string}; pageimage?: string}[];
    const page = pages[0];
    return page?.thumbnail && page.pageimage ? {url:page.thumbnail.source,file:page.pageimage} : null;
  }).catch(() => null);
  requests.set(topic, request);
  return request;
}
export function EditorialPhoto({topic, fallback, className, eager, credit}: {topic?: string; fallback: string; className?: string; eager?: boolean; credit?: boolean}) {
  const [photo,setPhoto] = useState<{url:string;file:string} | null>(null);
  useEffect(() => {
    setPhoto(null);
    if (!topic) return;
    let current = true;
    void findPhoto(topic).then(result => {if (current) setPhoto(result);});
    return () => {current = false;};
  },[topic]);
  const image = <img className={className} src={photo?.url ?? fallback} alt={photo ? topic ?? '' : ''} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} onError={() => {if (photo) setPhoto(null);}} />;
  return credit ? <figure>{image}{photo && <figcaption className="mt-2 text-xs text-[var(--muted)]"><a className="inline-link" href={`https://en.wikipedia.org/wiki/File:${encodeURIComponent(photo.file.replace(/ /g,'_'))}`} target="_blank" rel="noreferrer">{topic} · Photo credit</a></figcaption>}</figure> : image;
}
export const occasionTopics: Record<string,string> = { 'wedding-plus-one':'Marriage in Pakistan', coffee:'Gulberg, Lahore', dinner:'Fort Road Food Street', movies:'Universal Cinemas', shopping:'Packages Mall', 'city-tour':'Faisal Mosque', 'public-events':'Alhamra Arts Council', concert:'Alhamra Arts Council', airport:'Islamabad International Airport', fitness:'Bagh-e-Jinnah, Lahore', culture:'Lahore Museum', corporate:'Expo Centre Lahore' };
