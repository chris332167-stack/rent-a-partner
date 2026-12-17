import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, Check, RefreshCw } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AccountForm, CityOptions } from '../components/AccountForm';
import { IdentityReview, errorText, type Profile } from '../components/IdentityReview';
import { BookingCheckout, BookingList, OutingForm } from '../components/BookingSteps';
import { Eyebrow } from '../components/Site';
import { cities } from '../content';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/integrations/supabase/session';

export const bookingPaths = ['register', 'login', 'auth/callback', 'verify', 'start-order', 'checkout', 'bookings'];
const labels = ['Account', 'Identity check', 'Outing details', 'Checkout'];
export default function Booking() {
  const {session, ready} = useSession();
  const location = useLocation();
  const path = location.pathname.replace(/\/$/, '').slice(1);
  const auth = path === 'login' || path === 'register' || path === 'auth/callback';
  const stage = path === 'verify' ? 1 : path === 'start-order' ? 2 : path === 'checkout' ? 3 : 0;
  const [loaded, setLoaded] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const user = session?.user;
  const uid = user?.id;
  const refresh = useCallback(async () => {
    if (!uid) return;
    setError('');
    try {
      const {data, error} = await supabase.from('profiles').select('id, city, full_name, verification_status').eq('id', uid).maybeSingle();
      if (error) throw error;
      setProfile(data as Profile | null); setLoaded(uid);
    } catch (e) {setError(errorText(e));}
  }, [uid]);
  useEffect(() => {void refresh();}, [refresh]);
  async function completeProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSaving(true); setError('');
    const form = new FormData(e.currentTarget);
    try {
      const {error} = await supabase.rpc('complete_profile', {p_name: form.get('name'), p_city: form.get('city')});
      if (error) throw error;
      await refresh();
    } catch (e) {setError(errorText(e));}
    finally {setSaving(false);}
  }
  if (!ready) return <div className="wrap section" role="status">Checking your account…</div>;
  if (!user && path === 'auth/callback') {
    const callbackError = new URLSearchParams(location.hash.slice(1)).get('error_description') ?? new URLSearchParams(location.search).get('error_description');
    return <div className="wrap section"><div className="panel auth-panel"><h1>Sign-in not completed</h1><p>{callbackError || 'The sign-in link is no longer valid. Please log in or request a new link.'}</p><Link className="btn btn-dark" to="/login">Go to login</Link></div></div>;
  }
  const params = new URLSearchParams(location.search);
  if (!user && !auth) {
    params.set('continue', path);
    return <Navigate to={`/login?${params}`} replace />;
  }
  if (uid && loaded === uid && auth) {
    const target = params.get('continue');
    params.delete('continue');
    const fallback = params.has('city') || params.has('occasion') || params.has('category') ? '/start-order' : '/bookings';
    const next = target && ['verify','start-order','checkout','bookings'].includes(target) ? `/${target}` : fallback;
    return <Navigate to={`${profile?.verification_status === 'verified' ? next : '/verify'}${params.size ? `?${params}` : ''}`} replace />;
  }
  if (uid && loaded === uid && stage > 1 && profile?.verification_status !== 'verified') return <Navigate to={`/verify${location.search}`} replace />;
  const metadata = user?.user_metadata;
  const city = cities.find(c => c.id === metadata?.city)?.id;
  return <div className="booking"><div className="wrap booking-wrap">
    {path !== 'bookings' && <ol className="progress" aria-label="Booking progress">{labels.map((label, i) => <li key={label} className={i === stage ? 'current' : i < stage ? 'past' : ''} aria-current={i === stage ? 'step' : undefined}><span>{i < stage ? <Check size={15} /> : i + 1}</span>{label}</li>)}</ol>}
    {error && <div className="panel mb-4" role="alert"><p>{error}</p>{loaded !== uid && <button className="btn btn-outline" onClick={refresh}><RefreshCw size={16} /> Retry</button>}</div>}
    {!uid && auth && <AccountForm key={path} login={path === 'login'} search={location.search} />}
    {uid && loaded !== uid && !error && <p role="status">Loading your account…</p>}
    {uid && loaded === uid && !profile && !auth && <form onSubmit={completeProfile} className="panel auth-panel"><Eyebrow>ACCOUNT DETAILS</Eyebrow><h1>Complete your profile</h1><p>Confirm your name and city before submitting your identity documents.</p><label className="field">Full name<input name="name" autoComplete="name" defaultValue={String(metadata?.full_name ?? '')} required minLength={2} maxLength={100} /></label><label className="field">City<select name="city" defaultValue={city ?? 'lahore'}><CityOptions /></select></label><button className="btn btn-dark" disabled={saving}>{saving ? 'Saving…' : 'Save and continue'} <ArrowRight size={17} /></button></form>}
    {profile && uid === profile.id && loaded === uid && <>
      {path === 'verify' && <IdentityReview profile={profile} refresh={refresh} search={location.search} />}
      {path === 'start-order' && <OutingForm profile={profile} />}
      {path === 'checkout' && <BookingCheckout key={`${uid}${location.search}`} userId={uid} />}
      {path === 'bookings' && <><header className="section-heading page-heading"><Eyebrow>YOUR ACCOUNT</Eyebrow><h1>My bookings</h1><p>Track quotes, payments, and confirmed outings here.</p><Link to={profile.verification_status === 'verified' ? '/start-order' : '/verify'} className="btn btn-dark mt-4"><CalendarDays size={17} /> {profile.verification_status === 'verified' ? 'Plan a new outing' : 'Check verification'}</Link></header><BookingList userId={uid} /></>}
    </>}
  </div></div>;
}
