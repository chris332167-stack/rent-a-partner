import { useEffect, useId, useState } from 'react';
import { Camera, ImageUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const formats: Record<string, string> = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};
export async function uploadPhoto(bucket: 'private-identities' | 'private-receipts', folder: string, file: File) {
  const path = `${folder}/${crypto.randomUUID()}.${formats[file.type]}`;
  const {error} = await supabase.storage.from(bucket).upload(path, file, {contentType:file.type});
  if (error) throw error;
  return path;
}
export function PrivatePhoto({title, file, onChange, camera = false}: {title: string; file: File | null; onChange: (file: File | null) => void; camera?: boolean}) {
  const id = useId();
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const url = file ? URL.createObjectURL(file) : '';
    setPreview(url);
    return () => {if (url) URL.revokeObjectURL(url);};
  }, [file]);
  function choose(selected?: File) {
    if (!selected) return;
    if (!formats[selected.type] || selected.size > 8 * 1024 * 1024) {setError('Choose a JPG, PNG, or WebP under 8 MB.'); return;}
    setError(''); onChange(selected);
  }
  return <div className="photo-input"><h3>{title}</h3>{file && preview && <><img src={preview} alt={`${title} preview`} /><p>{file.name}</p></>}<div className="flex flex-wrap gap-2"><label className="btn btn-outline cursor-pointer" htmlFor={id}><ImageUp size={16} /> {file ? 'Replace' : 'Choose image'}</label><input className="sr-only" id={id} type="file" accept={Object.keys(formats).join(',')} onChange={e => {choose(e.currentTarget.files?.[0]); e.currentTarget.value = '';}} />{camera && <><label className="btn btn-outline cursor-pointer" htmlFor={`${id}-camera`}><Camera size={16} /> Take photo</label><input className="sr-only" id={`${id}-camera`} type="file" accept="image/*" capture="user" onChange={e => {choose(e.currentTarget.files?.[0]); e.currentTarget.value = '';}} /></>}{file && <button type="button" className="inline-link" onClick={() => {onChange(null); setError('');}}>Remove</button>}</div>{error && <p className="error-note" role="alert">{error}</p>}</div>;
}
