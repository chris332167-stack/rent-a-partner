import { Eyebrow } from '../components/Site';
import { policies, supportEmail } from '../policies';

export default function Policy({policy}: {policy: (typeof policies)[number]}) {
  return <article className="wrap section max-w-4xl">
    <header className="section-heading page-heading"><Eyebrow>WEEKENDBUDDYPK</Eyebrow><h1>{policy.title}</h1></header>
    <div className="panel grid gap-6">
      {policy.sections.map(([heading, copy]) => <section key={heading} className="grid gap-2"><h2 className="text-2xl">{heading}</h2><p>{copy}</p></section>)}
      <section className="border-t pt-5"><h2 className="text-2xl">Contact</h2><a className="inline-link break-all" href={`mailto:${supportEmail}`}>{supportEmail}</a></section>
    </div>
  </article>;
}
