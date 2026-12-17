import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BadgeCheck, Banknote, ClipboardCheck, Compass, RefreshCw, ShieldCheck, Users, XCircle, type LucideIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/integrations/supabase/session';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eyebrow } from '../components/Site';
import { errorText } from '../components/IdentityReview';
import { money } from '../content';

type Stats = {total_users: number; pending_identity: number; pending_bookings: number; confirmed_bookings: number; revenue: number; promo_redemptions: number};
type IdentityRow = {id: string; full_name: string; city: string; id_type: string; verification_status: string; selfie_path: string; identity_path: string; created_at: string; selfie_url?: string; identity_url?: string};
type BookingRow = {id: string; user_id: string; customer_name: string; city: string; occasion: string; category_slug: string | null; category_title: string | null; pickup: string; destination: string; meetup_at: string; hours: number; requirements: string; status: string; distance_km: number | null; subtotal: number | null; discount: number | null; total: number | null; promo_slot: number | null; payment_option: string | null; amount_now: number | null; amount_at_meetup: number | null; transaction_id: string | null; receipt_path: string | null; companion_id: string | null; companion_name: string | null; receipt_url?: string};
type Companion = {profile_id: string; display_name: string; approved: boolean; city: string};
type Category = {id: string; category_group: string; slug: string; title: string; primary_keyword: string; hot_keywords: string[]; short_description: string; is_active: boolean; sort_order: number};
const tabs = [['overview','Overview'],['identity','Identity review'],['bookings','Bookings & team'],['payments','Payments'],['categories','Categories & keywords']];
const dateLabel = (date: string) => new Intl.DateTimeFormat('en-PK',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Karachi'}).format(new Date(date));

export default function Admin() {
  const {session,ready} = useSession();
  const [access,setAccess] = useState<'checking'|'allowed'|'denied'>('checking');
  const [stats,setStats] = useState<Stats | null>(null);
  const [identities,setIdentities] = useState<IdentityRow[]>([]);
  const [bookings,setBookings] = useState<BookingRow[]>([]);
  const [companions,setCompanions] = useState<Companion[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState('');
  const [revision,setRevision] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (!session) {setAccess('denied'); return;}
    let alive = true;
    supabase.rpc('is_single_admin').then(({data,error}) => {
      if (alive) setAccess(!error && data === true ? 'allowed' : 'denied');
    });
    return () => {alive = false;};
  },[ready,session]);

  const load = useCallback(async () => {
    if (access !== 'allowed') return;
    setError('');
    try {
      const [statsResult,identityResult,bookingResult,companionResult,categoryResult] = await Promise.all([
        supabase.rpc('admin_dashboard_stats'),supabase.rpc('admin_identity_queue'),supabase.rpc('admin_booking_queue'),supabase.rpc('admin_companion_roster'),supabase.from('companion_categories').select('*').order('sort_order'),
      ]);
      for (const result of [statsResult,identityResult,bookingResult,companionResult,categoryResult]) if (result.error) throw result.error;
      const identityRows = (identityResult.data ?? []) as IdentityRow[];
      const bookingRows = (bookingResult.data ?? []) as BookingRow[];
      const [signedIdentities,signedBookings] = await Promise.all([
        Promise.all(identityRows.map(async row => {
          const [selfie,identity] = await Promise.all([
            supabase.storage.from('private-identities').createSignedUrl(row.selfie_path,300),
            supabase.storage.from('private-identities').createSignedUrl(row.identity_path,300),
          ]);
          return {...row,selfie_url:selfie.data?.signedUrl,identity_url:identity.data?.signedUrl};
        })),
        Promise.all(bookingRows.map(async row => {
          if (!row.receipt_path) return row;
          const {data} = await supabase.storage.from('private-receipts').createSignedUrl(row.receipt_path,300);
          return {...row,receipt_url:data?.signedUrl};
        })),
      ]);
      setStats(statsResult.data as Stats);
      setIdentities(signedIdentities);
      setBookings(signedBookings);
      setCompanions((companionResult.data ?? []) as Companion[]);
      setCategories((categoryResult.data ?? []) as Category[]);
    } catch (e) {setError(errorText(e));}
  },[access]);
  useEffect(() => {void load();},[load,revision]);

  async function act(key: string, request: () => PromiseLike<{error: {message: string} | null}>) {
    setBusy(key); setError('');
    try {const result = await request(); if (result.error) throw result.error; setRevision(value => value + 1);}
    catch (e) {setError(errorText(e));}
    finally {setBusy('');}
  }
  async function reviewIdentity(row: IdentityRow, decision: 'verified'|'rejected') {
    await act(row.id,() => supabase.rpc('admin_review_identity',{p_user:row.id,p_decision:decision}));
  }
  async function updateCategory(row: Category, patch: Partial<Category>) {
    const next = {...row,...patch};
    await act(row.id,() => supabase.from('companion_categories').update({category_group:next.category_group,slug:next.slug,title:next.title,primary_keyword:next.primary_keyword,hot_keywords:next.hot_keywords,short_description:next.short_description,is_active:next.is_active,sort_order:next.sort_order}).eq('id',row.id));
  }
  if (!ready || (session && access === 'checking')) return <main className="admin-shell"><p role="status">Checking access…</p></main>;
  if (access !== 'allowed') return <Navigate to="/login" replace state={{from:'/admin'}}/>;
  return <main className="admin-shell"><header className="admin-header"><div><Eyebrow>WEEKENDBUDDYPK OPERATIONS</Eyebrow><h1>Control panel</h1><p>Private booking, identity, and payment operations.</p></div><button className="btn btn-outline" type="button" onClick={() => setRevision(value => value + 1)}><RefreshCw size={16}/> Refresh</button></header>{error && <p className="error-note admin-alert" role="alert">{error}</p>}<Tabs defaultValue="overview" className="admin-tabs"><TabsList className="admin-tab-list">{tabs.map(([value,label]) => <TabsTrigger className="admin-tab" key={value} value={value}>{label}</TabsTrigger>)}</TabsList>
    <TabsContent value="overview"><section className="admin-kpis">{([
      {label:'Total users',value:stats?.total_users,icon:Users},{label:'Pending ID checks',value:stats?.pending_identity,icon:ShieldCheck},{label:'Pending bookings',value:stats?.pending_bookings,icon:Compass},{label:'Confirmed bookings',value:stats?.confirmed_bookings,icon:ClipboardCheck},{label:'Confirmed revenue',value:stats ? money(stats.revenue) : '—',icon:Banknote},{label:'Promo redemptions',value:stats?.promo_redemptions,icon:BadgeCheck},
    ] as {label:string;value:string|number|undefined;icon:LucideIcon}[]).map(({label,value,icon:Icon}) => <article className="admin-kpi" key={label}><span className="admin-kpi-icon"><Icon size={19}/></span><p>{label}</p><strong>{value ?? '—'}</strong></article>)}</section></TabsContent>
    <TabsContent value="identity"><div className="admin-section-heading"><div><h2>Identity verification queue</h2><p>Private previews are signed for five minutes and only requested after admin authorization.</p></div><span className="admin-count">{identities.length} pending</span></div><div className="admin-card-grid">{identities.map(row => <article className="admin-card" key={row.id}><div><span className="admin-tag">{row.city} · {row.id_type}</span><h3>{row.full_name}</h3><p>Submitted {dateLabel(row.created_at)}</p></div><div className="admin-media-grid">{row.selfie_url ? <a href={row.selfie_url} target="_blank" rel="noreferrer"><img src={row.selfie_url} alt="Submitted selfie"/><span>Selfie preview</span></a> : <p>Selfie unavailable</p>}{row.identity_url ? <a href={row.identity_url} target="_blank" rel="noreferrer"><img src={row.identity_url} alt="Submitted identity document"/><span>Identity document preview</span></a> : <p>Document unavailable</p>}</div><div className="admin-actions"><button className="btn btn-dark" disabled={!!busy} onClick={() => reviewIdentity(row,'verified')}><BadgeCheck size={16}/> Approve · verified tick</button><button className="btn btn-outline" disabled={!!busy} onClick={() => reviewIdentity(row,'rejected')}><XCircle size={16}/> Reject</button></div></article>)}{identities.length === 0 && <p className="admin-empty">No identity submissions are waiting for review.</p>}</div></TabsContent>
    <TabsContent value="bookings"><div className="admin-section-heading"><div><h2>Bookings & companion assignment</h2><p>Review the route, quote the distance, and assign an approved team member.</p></div></div><CompanionRoster companions={companions} busy={!!busy} act={act}/><div className="admin-card-grid">{bookings.map(row => <BookingAdminCard key={row.id} booking={row} companions={companions.filter(item => item.approved)} busy={!!busy} act={act}/>)}</div></TabsContent>
    <TabsContent value="payments"><div className="admin-section-heading"><div><h2>Payment reconciliation</h2><p>Match each submitted Till ID transaction and receipt to the merchant ledger before confirming.</p></div></div><div className="admin-card-grid">{bookings.filter(row => row.status === 'payment_review' || row.status === 'confirmed').map(row => <article className="admin-card" key={row.id}><span className="admin-tag">{row.status === 'payment_review' ? 'Awaiting review' : 'Confirmed'}</span><h3>{row.customer_name} · {row.city}</h3><p>{row.pickup} → {row.destination}<br/>{dateLabel(row.meetup_at)}</p><dl className="admin-details"><div><dt>Submitted Till ID</dt><dd>985246876</dd></div><div><dt>Transaction ID</dt><dd>{row.transaction_id || 'Receipt only'}</dd></div><div><dt>Amount received</dt><dd>{money(row.amount_now ?? 0)}</dd></div><div><dt>Payment choice</dt><dd>{row.payment_option === 'full' ? 'Full payment' : '50% advance'}</dd></div></dl>{row.receipt_url && <a className="admin-receipt" href={row.receipt_url} target="_blank" rel="noreferrer"><img src={row.receipt_url} alt="Submitted payment receipt"/><span>Open private receipt</span></a>}{row.status === 'payment_review' && <button className="btn btn-dark" disabled={!!busy} onClick={() => act(row.id,() => supabase.rpc('admin_update_booking_status',{p_booking:row.id,p_status:'confirmed'}))}><BadgeCheck size={16}/> Verify payment & confirm booking</button>}</article>)}{bookings.filter(row => row.status === 'payment_review' || row.status === 'confirmed').length === 0 && <p className="admin-empty">No payment submissions need reconciliation.</p>}</div></TabsContent>
    <TabsContent value="categories"><div className="admin-section-heading"><div><h2>Categories & keywords</h2><p>Manage both discovery groups, the 20 directory keywords, and their hot related terms.</p></div><span className="admin-count">{categories.length} categories</span></div>{['Companion + Activities','Friends + Social'].map(group => <section className="admin-category-group" key={group}><h3>{group}</h3><div className="admin-card-grid">{categories.filter(row => row.category_group === group).map(row => <CategoryEditor key={row.id} row={row} busy={!!busy} save={updateCategory}/>)}</div></section>)}</TabsContent>
  </Tabs></main>;
}

function CompanionRoster({companions,busy,act}:{companions:Companion[];busy:boolean;act:(key:string,request:()=>PromiseLike<{error:{message:string}|null}>)=>Promise<void>}) {
  return <section className="admin-roster"><h3>Approved internal team roster</h3><p>Only verified profiles can be added; only approved team members can be assigned to bookings.</p><form className="admin-roster-form" onSubmit={event => {event.preventDefault();const form=new FormData(event.currentTarget);void act('save-companion',()=>supabase.rpc('admin_save_companion',{p_profile:String(form.get('profile_id')).trim(),p_display_name:String(form.get('display_name')).trim(),p_approved:form.get('approved')==='on'}));event.currentTarget.reset();}}><label className="admin-field">Verified profile ID<input name="profile_id" required placeholder="Profile UUID"/></label><label className="admin-field">Team display name<input name="display_name" required minLength={2} maxLength={100}/></label><label className="admin-toggle"><input name="approved" type="checkbox"/> Approved for assignment</label><button className="btn btn-dark" disabled={busy}>Save team member</button></form><div className="admin-roster-list">{companions.map(person=><span key={person.profile_id} className={person.approved?'admin-roster-person':'admin-roster-person pending'}>{person.display_name} · {person.city} · {person.approved?'Approved':'Not approved'}<button type="button" className="inline-link" disabled={busy} onClick={()=>act(person.profile_id,()=>supabase.rpc('admin_save_companion',{p_profile:person.profile_id,p_display_name:person.display_name,p_approved:!person.approved}))}>{person.approved?'Revoke approval':'Approve'}</button></span>)}</div></section>;
}
function BookingAdminCard({booking,companions,busy,act}:{booking:BookingRow;companions:Companion[];busy:boolean;act:(key:string,request:()=>PromiseLike<{error:{message:string}|null}>)=>Promise<void>}) {
  const [distance,setDistance] = useState(String(booking.distance_km ?? ''));
  return <article className="admin-card"><span className="admin-tag">{booking.status.replace('_',' ')}</span><h3>{booking.customer_name} · {booking.city}</h3>{booking.category_title&&<span className="admin-tag">{booking.category_title}</span>}<p>{booking.pickup} → {booking.destination}<br/>{dateLabel(booking.meetup_at)} · {booking.hours} hr</p><label className="admin-field">Reviewed route distance (km)<input type="number" min="0" max="250" value={distance} onChange={event => setDistance(event.target.value)}/></label>{booking.status === 'awaiting_quote' && <button className="btn btn-dark" disabled={busy || distance === ''} onClick={() => act(booking.id,() => supabase.rpc('admin_set_booking_quote',{p_booking:booking.id,p_distance_km:Number(distance)}))}>Save reviewed route & quote</button>}{booking.total !== null && <p className="admin-fare">Fare total · {money(booking.total)}{booking.discount ? ` · 50% promo ${money(booking.discount)}` : ''}</p>}<label className="admin-field">Approved team companion<select value={booking.companion_id ?? ''} onChange={event => act(`${booking.id}-companion`,() => supabase.rpc('admin_assign_companion',{p_booking:booking.id,p_companion:event.target.value || null}))}><option value="">Unassigned</option>{companions.map(companion => <option key={companion.profile_id} value={companion.profile_id}>{companion.display_name} · {companion.city}</option>)}</select></label>{booking.status !== 'confirmed' && <button className="btn btn-outline" disabled={busy} onClick={() => act(booking.id,() => supabase.rpc('admin_update_booking_status',{p_booking:booking.id,p_status:'cancelled'}))}>Cancel booking</button>}</article>;
}
function CategoryEditor({row,busy,save}:{row:Category;busy:boolean;save:(row:Category,patch:Partial<Category>)=>Promise<void>}) {
  const [draft,setDraft] = useState(row);
  const [hot,setHot] = useState(row.hot_keywords.join(', '));
  useEffect(() => {setDraft(row); setHot(row.hot_keywords.join(', '));},[row]);
  return <article className="admin-card admin-category"><label className="admin-field">Group<select value={draft.category_group} onChange={e => setDraft({...draft,category_group:e.target.value})}><option>Companion + Activities</option><option>Friends + Social</option></select></label><label className="admin-field">Slug<input value={draft.slug} onChange={e => setDraft({...draft,slug:e.target.value})}/></label><label className="admin-field">Title<input value={draft.title} onChange={e => setDraft({...draft,title:e.target.value})}/></label><label className="admin-field">Primary keyword<input value={draft.primary_keyword} onChange={e => setDraft({...draft,primary_keyword:e.target.value})}/></label><label className="admin-field">Hot keywords (comma-separated)<textarea rows={2} value={hot} onChange={e => setHot(e.target.value)}/></label><label className="admin-field">Short description<textarea rows={3} value={draft.short_description} onChange={e => setDraft({...draft,short_description:e.target.value})}/></label><label className="admin-toggle"><input type="checkbox" checked={draft.is_active} onChange={e => setDraft({...draft,is_active:e.target.checked})}/> Active in public directory</label><button className="btn btn-dark" disabled={busy} onClick={() => save(draft,{...draft,hot_keywords:hot.split(',').map(value => value.trim()).filter(Boolean)})}>Save category</button></article>;
}
