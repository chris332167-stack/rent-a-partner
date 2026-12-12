import { useState, type FormEvent } from 'react';
import { ArrowRight, BadgeCheck, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { PrivatePhoto, uploadPhoto } from './PrivatePhoto';
import { Eyebrow } from './Site';

export interface Profile { id: string; city: string; full_name: string; verification_status: 'pending' | 'verified' | 'rejected' | 'unsubmitted' }
export function errorText(error: unknown) {return error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Something went wrong. Please try again.';}
export function IdentityReview({profile, refresh, search}: {profile: Profile; refresh: () => Promise<void>; search: string}) {
  const [selfie, setSelfie] = useState<File | null>(null);
  const [document, setDocument] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selfie || !document) return;
    setBusy(true); setError('');
    const paths: string[] = [];
    try {
      const type = new FormData(e.currentTarget).get('id-type');
      paths.push(await uploadPhoto('private-identities', profile.id, selfie));
      paths.push(await uploadPhoto('private-identities', profile.id, document));
      const {error} = await supabase.rpc('submit_identity', {p_type: type, p_selfie: paths[0], p_identity: paths[1]});
      if (error) throw error;
      setSelfie(null); setDocument(null); await refresh();
    } catch (e) { if (paths.length) await supabase.storage.from('private-identities').remove(paths); setError(errorText(e)); }
    finally { setBusy(false); }
  }
  return <><header className="section-heading page-heading"><Eyebrow>IDENTITY CHECK</Eyebrow><h1>Verify your identity</h1><p>A clear selfie and government ID help our team review your account before you request an outing.</p></header>
    {profile.verification_status === 'verified' ? <div className="panel"><p className="status"><BadgeCheck size={21} /> {profile.full_name} · Verified</p><Link className="btn btn-dark" to={`/start-order${search}`}>Plan your outing <ArrowRight size={17} /></Link></div> : profile.verification_status === 'pending' ? <div className="panel"><h2>Pending Verification</h2><p>Your photos have been submitted privately. You can request an outing once our team approves them.</p><button className="btn btn-outline" onClick={refresh}><RefreshCw size={16} /> Refresh status</button></div> : <form onSubmit={submit}>{profile.verification_status === 'rejected' && <p className="error-note">Verification could not be completed. Please submit clearer photos for review.</p>}<div className="sample-grid"><div className="panel"><PrivatePhoto title="Current selfie" file={selfie} onChange={setSelfie} camera /><p>Use good lighting and make sure your face is clearly visible.</p></div><div className="panel"><label className="field">Government ID type<select name="id-type"><option>CNIC</option><option>Passport</option><option>Driving License</option></select></label><PrivatePhoto title="Government ID" file={document} onChange={setDocument} /><p>Use your own valid document and make sure it is readable.</p></div></div><p className="mt-4 text-sm">Your documents are stored privately and used for identity review.</p>{error && <p className="error-note mt-2" role="alert">{error}</p>}<button className="btn btn-dark mt-4" disabled={busy || !selfie || !document}>{busy ? 'Submitting…' : 'Submit for verification'} <ArrowRight size={17} /></button></form>}
  </>;
}
