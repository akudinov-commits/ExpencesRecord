import { useEffect, useRef } from 'react';
import { Button } from '../../ui/components.js';
import { publicationDate, release } from './release.js';

export function About({ onBack, publishedOn = import.meta.env.VITE_RELEASE_PUBLISHED_ON }: { onBack: () => void; publishedOn?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section className="expense-content" aria-label="About">
    <Button variant="quiet" onClick={onBack}><span aria-hidden="true">←</span>Back</Button>
    <h2 ref={heading} tabIndex={-1}>About</h2>
    <p>Version {release.version}<br />Production publication: {publicationDate(publishedOn)}</p>
    <p>{release.summary}</p>
  </section>;
}
