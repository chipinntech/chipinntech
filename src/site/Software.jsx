import { Check } from 'lucide-react';
import { Button, PageIntro, Reveal } from './shared';
import { SOFTWARE } from './content';

export default function Software() {
  return (
    <>
      <PageIntro label="Software" title="Less paperwork, more time for the real work">
        Three products, each built around one everyday problem in Ghana.
      </PageIntro>

      <div className="products">
        {SOFTWARE.map(({ id, name, line, text, points, status, url, image, alt }) => (
          <section key={id} id={id} className="product">
            <div className="wrap">
              <Reveal className="product-text">
                <h2>{name}</h2>
                <p className="product-line">{line}</p>
                <p>{text}</p>
                <ul>
                  {points.map((point) => <li key={point}><Check size={18} aria-hidden="true" />{point}</li>)}
                </ul>
                {status ? <p className="status">{status}</p> : <Button to={url}>Visit {name}</Button>}
              </Reveal>
              <Reveal className="product-media">
                <img src={`/assets/${image}.webp`} alt={alt} loading="lazy" />
                {status && <p className="media-note">Preview with sample data</p>}
              </Reveal>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
