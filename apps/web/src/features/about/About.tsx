import { useEffect, useRef } from 'react';
import { Button } from '../../ui/components.js';
import { publicationDate, release } from './release.js';

export function About({ onBack, publishedOn = import.meta.env.VITE_RELEASE_PUBLISHED_ON }: { onBack: () => void; publishedOn?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const date = publicationDate(publishedOn);
  return <section className="expense-content about" aria-label="About">
    <div className="about__header">
      <Button variant="quiet" onClick={onBack}><span aria-hidden="true">←</span>Back</Button>
      <h2 ref={heading} tabIndex={-1}>About</h2>
    </div>
    <div className="about__metadata"><span>Version {release.version}</span><span>{date === 'Publication pending' ? date : `Published ${date}`}</span></div>
    <p>{release.summary}</p>
  </section>;
}
