import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, ClipboardList, Copy, RefreshCw, Tag } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase, SUPABASE_URL } from '@/integrations/supabase/client';
import { cities, money, occasions } from '../content';
import { venueChoices } from '../places';
import { CityOptions } from './AccountForm';
import { errorText, type Profile } from './IdentityReview';
import { PrivatePhoto, uploadPhoto } from './PrivatePhoto';
import { Eyebrow } from './Site';
import { policies, supportEmail } from '../policies';

const statuses = {awaiting_quote: 'Awaiting travel quote', quoted: 'Quote ready', payment_review: 'Payment under review', confirmed: 'Booking confirmed', cancelled: 'Cancelled'} as const;
type BookingRow = {id: string; city: string; occasion: string; pickup: string; destination: string; meetup_at: string; hours: number; status: keyof typeof statuses; distance_km: number | null; subtotal: number | null; discount: number | null; total: number | null; promo_slot: number | null; amount_now: number | null; amount_at_meetup: number | null};
type CheckoutData = {booking: BookingRow; merchant_title: string; till_id: string; ussd_code: string; qr_url: string};
const bookingColumns = 'id,city,occasion,pickup,destination,meetup_at,hours,status,distance_km,subtotal,discount,total,promo_slot,amount_now,amount_at_meetup';
const dateLabel = (date: string) => new Intl.DateTimeFormat('en-PK', {timeZone:'Asia/Karachi',dateStyle:'medium',timeStyle:'short'}).format(new Date(date));

function LocationField({name, city, occasion}: {name: string; city: string; occasion: string}) {
  const [selected, setSelected] = useState('');
  const {relevant, other} = venueChoices(city, occasion);
  return <div><label className="field">{name}<select name={name} required value={selected} onChange={e => setSelected(e.target.value)}><option value="">Choose a location</option>{relevant.length > 0 && <optgroup label="Suggestions for this occasion">{relevant.map(p => <option key={p.name}>{p.name}</option>)}</optgroup>}<optgroup label="More places in this city">{other.map(p => <option key={p.name}>{p.name}</option>)}</optgroup><option value="custom">Other (Enter custom location)</option></select></label>{selected === 'custom' && <label className="field">Custom {name.toLowerCase()}<input name={`${name}-custom`} required minLength={3} maxLength={300} placeholder="Venue, street and neighbourhood" /></label>}</div>;
}
export function OutingForm({profile}: {profile: Profile}) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [city, setCity] = useState(() => cities.find(c => c.id === params.get('city'))?.id ?? profile.city);
  const [occasion, setOccasion] = useState(() => occasions.find(o => o.id === params.get('occasion'))?.id ?? occasions[0].id);
  const [categoryOptions,setCategoryOptions] = useState<{slug:string;title:string;category_group:string}[]>([]);
  const [category,setCategory] = useState(() => params.get('category') ?? '');
  const [loadingCategories,setLoadingCategories] = useState(true);
  useEffect(() => {let active=true;async function loadCategories(){try{const {data,error}=await supabase.from('companion_categories').select('slug,title,category_group').eq('is_active',true).order('sort_order');if(error)throw error;if(active)setCategoryOptions(Array.isArray(data)?data:[]);}catch(e){if(active)setError(errorText(e));}finally{if(active)setLoadingCategories(false);}}void loadCategories();return()=>{active=false;};},[]);
  const [hours, setHours] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(e.currentTarget);
    if (form.get('policy-consent') !== 'on') {setError('Accept the booking policies before requesting a quote.'); setBusy(false); return;}
    if (!categoryOptions.some(item=>item.slug===category)) {setError('Choose an available activity topic before requesting a quote.'); setBusy(false); return;}
    const get = (label: string) => String(form.get(label) === 'custom' ? form.get(`${label}-custom`) ?? '' : form.get(label) ?? '').trim();
    try {
      const {data, error} = await supabase.rpc('request_booking',{p_city:city,p_occasion:occasion,p_pickup:get('Pickup'),p_destination:get('Destination'),p_meetup:`${form.get('date')}T${form.get('time')}:00+05:00`,p_hours:hours,p_requirements:get('requirements'),p_category_slug:category,p_age_confirmed:true,p_policy_consented:form.get('policy-consent')==='on'});
      if (error) throw error;
      navigate(`/checkout?booking=${data}`);
    } catch (e) {setError(errorText(e));} finally {setBusy(false);}
  }
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0,10);
  return <><header className="section-heading page-heading"><Eyebrow>OUTING DETAILS</Eyebrow><h1>Plan your outing</h1><p>Pick a public meeting point and tell us where you’re headed.</p></header><div className="guide-grid"><form className="panel" onSubmit={submit}><div className="form-grid"><label className="field">City<select value={city} onChange={e => setCity(e.target.value)}><CityOptions /></select></label><label className="field">Activity / keyword<select required value={category} onChange={e=>setCategory(e.target.value)} disabled={loadingCategories}><option value="">{loadingCategories?'Loading topics…':'Choose an activity topic'}</option>{categoryOptions.map(item=><option key={item.slug} value={item.slug}>{item.title} · {item.category_group}</option>)}</select></label><label className="field">Occasion<select value={occasion} onChange={e => setOccasion(e.target.value)}>{occasions.map(o => <option value={o.id} key={o.id}>{o.name}</option>)}</select></label><LocationField key={`${city}-pickup`} name="Pickup" city={city} occasion={occasion} /><LocationField key={`${city}-destination`} name="Destination" city={city} occasion={occasion} /><label className="field">Date<input required name="date" type="date" min={today} /></label><label className="field">Start time (PKT)<input required name="time" type="time" /></label><label className="field">Duration<select value={hours} onChange={e => setHours(Number(e.target.value))}>{[1,2,3,4,5,6,7,8].map(h => <option key={h} value={h}>{h} {h === 1 ? 'hour' : 'hours'}</option>)}</select></label></div><label className="field">Requirements / accessibility notes<textarea name="requirements" maxLength={1000} rows={3} placeholder="Anything we should know about your outing?" /></label><div className="my-5 space-y-2"><label className="flex items-start gap-3"><input className="mt-1" required type="checkbox" name="policy-consent" /><span>I have read and accept the booking policies, and confirm I am at least 18.</span></label><div className="flex flex-wrap gap-x-4 gap-y-2 pl-7 text-sm">{policies.map(policy => <Link key={policy.slug} className="inline-link" to={`/${policy.slug}`} target="_blank" rel="noopener">{policy.title}</Link>)}</div></div>{error && <p className="error-note" role="alert">{error}</p>}<button className="btn btn-dark" disabled={busy||loadingCategories||!category}>{busy ? 'Submitting…' : 'Request a quote'} <ArrowRight size={17} /></button></form><aside className="panel fare"><span className="icon-tile"><ClipboardList size={21}/></span><h2>Fare breakdown</h2><dl className="line-items"><div><dt>Companion time · {hours} hr</dt><dd>{money(2000*hours)}</dd></div><div><dt>Fuel · Rs. 25 / km</dt><dd>After route review</dd></div></dl><div className="promo-note"><Tag size={17} /><span>New members get 50% off their first two eligible meetups within 30 days of signing up.</span></div></aside></div></>;
}
function TripDetails({booking}: {booking: BookingRow}) {return <><h2>{occasions.find(o => o.id === booking.occasion)?.name} · {cities.find(c => c.id === booking.city)?.name}</h2><p>{booking.pickup} → {booking.destination}<br />{dateLabel(booking.meetup_at)} PKT · {booking.hours} hr</p></>;}
function Fare({booking}: {booking: BookingRow}) {return <aside className="panel fare"><span className="icon-tile"><ClipboardList size={21} /></span><h2>Your fare</h2><dl className="line-items"><div><dt>Companion time · {booking.hours} hr</dt><dd>{money(booking.hours*2000)}</dd></div><div><dt>Fuel · {booking.distance_km} km</dt><dd>{money((booking.distance_km ?? 0)*25)}</dd></div><div><dt>Subtotal</dt><dd>{money(booking.subtotal ?? 0)}</dd></div>{!!booking.discount && <div><dt>First 2 Meetups · 50% off</dt><dd>−{money(booking.discount)}</dd></div>}<div className="total"><dt>Payable total</dt><dd>{money(booking.total ?? 0)}</dd></div></dl>{booking.promo_slot && <div className="promo-note"><Tag size={17} /><span>Welcome offer · {booking.promo_slot} of 2<br />{booking.status === 'confirmed' ? 'Promo booking used' : 'Promo booking reserved'}</span></div>}</aside>;}
export function BookingList({userId}: {userId: string}) {
  const [items, setItems] = useState<BookingRow[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      const {data,error} = await supabase.from('bookings').select(bookingColumns).eq('user_id',userId).order('created_at',{ascending:false}).limit(50);
      if (error) throw error;
      setItems(Array.isArray(data)?data as BookingRow[]:[]); setError('');
    } catch (e) {setError(errorText(e));}
  }, [userId]);
  useEffect(() => {void load();}, [load]);
  return <div className="grid gap-4"><button className="btn btn-outline w-fit" onClick={load}><RefreshCw size={16} /> Refresh bookings</button>{error && <p className="error-note" role="alert">{error}</p>}{!items && !error && <p role="status">Loading bookings…</p>}{items?.length === 0 && <p>No bookings yet.</p>}{items?.map(booking => <article className="panel" key={booking.id}><span className="booking-status">{statuses[booking.status]}</span><TripDetails booking={booking} /><Link className="text-link" to={`/checkout?booking=${booking.id}`}>{booking.status === 'quoted' ? 'Go to checkout' : 'View details'} <ArrowRight size={16} /></Link></article>)}</div>;
}
export function BookingCheckout({userId}: {userId: string}) {
  const [params] = useSearchParams();
  const bookingId = params.get('booking');
  const validId = !!bookingId && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(bookingId);
  const [row, setRow] = useState<BookingRow | null>(null);
  const [loaded,setLoaded] = useState(false);
  const [checkout,setCheckout] = useState<CheckoutData | null>(null);
  const [option,setOption] = useState('advance');
  const [receipt,setReceipt] = useState<File | null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [copyStatus,setCopyStatus] = useState('');
  const load = useCallback(async () => {
    if (!validId) return;
    try {
      const {data,error} = await supabase.from('bookings').select(bookingColumns).eq('id',bookingId).eq('user_id',userId).maybeSingle();
      if (error) throw error;
      setRow(data as BookingRow|null); setLoaded(true); setError(''); if(data?.status!=='quoted')setCheckout(null);
    } catch(e) {setError(errorText(e));}
  },[bookingId, userId, validId]);
  useEffect(() => {void load();},[load]);
  async function showPayment() {
    setBusy(true); setError('');
    try {
      const prepared = await supabase.rpc('prepare_checkout',{p_booking:bookingId});
      if (prepared.error) throw prepared.error;
      const booking = (prepared.data as {booking?: BookingRow} | null)?.booking;
      if (!booking || booking.id !== bookingId || booking.status !== 'quoted' || booking.total === null) throw new Error('This booking is not ready for checkout.');
      const instructionsResult = await supabase.rpc('get_checkout_payment_instructions',{p_booking_id:bookingId});
      if (instructionsResult.error) throw instructionsResult.error;
      const instructions = instructionsResult.data as {merchant_title: string; till_id: string; ussd_code: string; qr_storage_bucket: string; qr_storage_path: string; support_email: string} | null;
      if (!instructions || instructions.merchant_title !== 'WeekendBuddyPK (AR Merchant)' || instructions.till_id !== '985246876' || instructions.ussd_code !== '*786*10#' || instructions.qr_storage_bucket !== 'payment-receipts' || instructions.qr_storage_path !== 'merchant-qr/jazzcash-qr.jpeg' || instructions.support_email !== supportEmail) throw new Error('Merchant checkout instructions are unavailable.');
      const signed = await supabase.storage.from(instructions.qr_storage_bucket).createSignedUrl(instructions.qr_storage_path,300);
      if (signed.error || !signed.data?.signedUrl || !signed.data.signedUrl.startsWith(`${SUPABASE_URL}/storage/v1/object/sign/payment-receipts/`)) throw signed.error ?? new Error('Merchant QR is unavailable.');
      setCheckout({booking,merchant_title:instructions.merchant_title,till_id:instructions.till_id,ussd_code:instructions.ussd_code,qr_url:signed.data.signedUrl});
    } catch (e) {
      setCheckout(null);
      setError(errorText(e));
    } finally {setBusy(false);}
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError('');
    const id = String(new FormData(e.currentTarget).get('transaction')).trim();
    if (!id && !receipt) {setError('Enter a transaction ID or attach a receipt.'); return;}
    if (id && id.length < 4) {setError('Enter at least four characters for the transaction ID.'); return;}
    setBusy(true);
    let path: string | null = null;
    try {
      path = receipt ? await uploadPhoto('private-receipts',`${userId}/${bookingId}`,receipt) : null;
      const {error} = await supabase.rpc('submit_booking_payment',{p_booking:bookingId,p_option:option,p_transaction:id || null,p_receipt:path});
      if (error) throw error;
      setReceipt(null); setCheckout(null);
      await load();
    } catch (e) {if (path) await supabase.storage.from('private-receipts').remove([path]); setError(errorText(e));}
    finally {setBusy(false);}
  }
  const booking = checkout?.booking ?? row;
  const total = checkout?.booking.total ?? 0;
  const advance = Math.ceil(total/2);
  const payable = option === 'advance' ? advance : total;
  if (!validId || (loaded && !booking)) return <div className="panel"><h1>Booking not found</h1><Link className="inline-link" to="/bookings">Go to my bookings</Link></div>;
  if (!booking) return <div>{error ? <><p className="error-note" role="alert">{error}</p><button className="btn btn-outline" onClick={load}>Retry</button></> : <p role="status">Loading booking…</p>}</div>;
  return <><header className="section-heading page-heading"><Eyebrow>BOOKING & PAYMENT</Eyebrow><h1>{statuses[booking.status]}</h1><Link className="inline-link mt-2 inline-block" to="/bookings">Back to my bookings</Link></header><div className="guide-grid"><div className="panel"><TripDetails booking={booking} />
    {booking.status === 'awaiting_quote' && <><p>Our team will review the route and availability. Once your quote is ready, return here to review your fare and payment options.</p><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh status</button></>}
    {booking.status === 'quoted' && !checkout && <><p>{booking.distance_km} km reviewed distance. Open checkout to see your itemized total, apply any eligible offer and choose how much to pay now.</p><button className="btn btn-dark" onClick={showPayment} disabled={busy}>{busy ? 'Opening…' : 'Continue to payment'} <ArrowRight size={17}/></button></>}
    {(booking.status === 'payment_review' || booking.status === 'confirmed') && <><p>{booking.status === 'payment_review' ? 'We received your payment details. Your booking is not confirmed until our team verifies the transfer.' : 'Your payment has been reviewed and your outing is confirmed.'}</p><p>Payment submitted for {money(booking.amount_now ?? 0)}{booking.amount_at_meetup ? ` · ${money(booking.amount_at_meetup)} due at the meetup` : ''}.</p><button className="btn btn-outline" onClick={load}><RefreshCw size={16}/> Refresh status</button></>}
    {checkout && <form onSubmit={submit}><fieldset className="methods"><legend>Flexible payment</legend><label className={option === 'advance' ? 'selected-method' : ''}><input type="radio" name="payment" checked={option === 'advance'} onChange={() => setOption('advance')} /><span><b>50% advance now, 50% at the meetup</b><br />{money(advance)} now + {money(total-advance)} at meetup</span></label><label className={option === 'full' ? 'selected-method' : ''}><input type="radio" name="payment" checked={option === 'full'} onChange={() => setOption('full')} /><span><b>Pay the full amount now</b><br />{money(total)} now</span></label></fieldset><div className="promo-note checkout-promo"><Tag size={17}/><span>50% off your first two eligible meetups within 30 days. Any reserved offer is included in the fare breakdown.</span></div><div className="payment-card"><Eyebrow>JAZZCASH MERCHANT / RAAST QR</Eyebrow><p><b>Transfer {money(payable)} now</b></p><dl><dt>Merchant title</dt><dd>{checkout.merchant_title}</dd><dt>JazzCash Till ID</dt><dd className="till-highlight">{checkout.till_id}</dd></dl><button type="button" className="btn btn-outline mt-3" onClick={async () => {try {await navigator.clipboard.writeText(checkout.till_id); setCopyStatus('Till ID copied.');} catch {setCopyStatus('Copy the Till ID manually.');}}}><Copy size={16} /> Copy Till ID</button><span className="ml-2 text-sm" role="status">{copyStatus}</span><img className="my-4 w-52 rounded-xl" src={checkout.qr_url} alt="Scan the JazzCash merchant QR code" referrerPolicy="no-referrer" /><p>Dial <b>{checkout.ussd_code}</b> and enter Till ID <b>{checkout.till_id}</b> to pay via your JazzCash account, or scan the QR code via JazzCash / Raast.</p></div><label className="field">Transaction ID<input name="transaction" maxLength={100} autoComplete="off" /></label><PrivatePhoto title="Payment screenshot (optional if you entered an ID)" file={receipt} onChange={setReceipt} /><p>Transfers are reviewed before bookings are confirmed.</p><button className="btn btn-dark" disabled={busy}>{busy ? 'Submitting…' : 'Submit for verification'} <ArrowRight size={17}/></button></form>}
    {error && <p className="error-note" role="alert">{error}</p>}
    <p className="mt-4 text-sm">Booking help: <a className="inline-link break-all" href={`mailto:${supportEmail}`}>{supportEmail}</a></p>
  </div>{booking.total !== null && <Fare booking={booking} />}</div></>;
}
