import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { cities } from '../content';
import { Eyebrow } from './Site';

export function CityOptions() {
  return <>{cities.map(city => <option value={city.id} key={city.id}>{city.name}</option>)}</>;
}

export function AccountForm({ login, search }: { login: boolean; search: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const redirectTo = new URL(`/auth/callback${search}`, window.location.origin).href;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    try {
      if (login) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo, data: { full_name: String(form.get('name') ?? '').trim(), city: form.get('city') } },
        });
        if (error) throw error;
        if (!data.session) setNotice('Check your email and follow the confirmation link to continue.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete the request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="panel auth-panel">
    <Eyebrow>YOUR ACCOUNT</Eyebrow>
    <h1>{login ? 'Welcome back' : 'Create your account'}</h1>
    <p>{login ? 'Log in to manage your bookings and verification.' : 'Sign up free to request platonic company for your next public outing.'}</p>
    <Auth
      supabaseClient={supabase}
      providers={['google']}
      onlyThirdPartyProviders
      redirectTo={redirectTo}
      theme="light"
      appearance={{
        theme: ThemeSupa,
        variables: {
          default: {
            colors: { defaultButtonBackground: 'var(--paper)', defaultButtonBorder: 'var(--line)', defaultButtonText: 'var(--navy)' },
            radii: { buttonBorderRadius: '8px' },
          },
        },
        className: { button: 'min-h-[46px]' },
      }}
      localization={{ variables: { sign_in: { social_provider_text: 'Continue with {{provider}}' } } }}
    />
    <div className="account-divider">or continue with email</div>
    <form onSubmit={submit}>
      {!login && <label className="field">Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>}
      <label className="field">Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      {!login && <label className="field">City<select name="city" defaultValue={cities.find(city => city.id === new URLSearchParams(search).get('city'))?.id ?? 'lahore'}><CityOptions /></select></label>}
      <label className="field">Password<input name="password" type="password" autoComplete={login ? 'current-password' : 'new-password'} minLength={login ? 1 : 8} required /></label>
      {error && <p className="error-note" role="alert">{error}</p>}
      {notice && <p className="status" role="status">{notice}</p>}
      <button disabled={busy} className="btn btn-dark">{busy ? 'Please wait…' : login ? 'Log in' : 'Sign up free'} <ArrowRight size={17} /></button>
    </form>
    <p className="auth-alt">{login ? 'New to WeekendBuddyPK?' : 'Already have an account?'} <Link className="inline-link" to={`${login ? '/register' : '/login'}${search}`}>{login ? 'Sign up free' : 'Log in'}</Link></p>
  </div>;
}
