import { useRef } from 'react';
import { Button, Link, LINKS, Panel, Reveal } from './shared';
import { SOFTWARE } from './content';
import PlanList from './PlanList';
import Snow from './Snow';

export default function Home() {
  const snowTextRef = useRef(null);

  return (
    <>
      <section className="hero">
        <picture>
          <source media="(orientation: portrait)" srcSet="/assets/home-hero-phone.webp" />
          <img src="/assets/home-hero.webp" alt="A Ghanaian neighbourhood at dusk with the lights on in every home" fetchPriority="high" />
        </picture>
        <div className="hero-text">
          <h1>Making energy abundant</h1>
          <p className="subline">Starting in Ghana</p>
          <p>We are fixing power one home at a time, beginning with the meter everyone shares.</p>
          <div className="actions">
            <Button to="/mission">Our mission</Button>
            <Button to="/company#story" quiet>Our story</Button>
          </div>
        </div>
      </section>

      <section className="bridge">
        <Snow textRef={snowTextRef} />
        <div className="wrap">
          <h2 ref={snowTextRef}>We make energy intelligent, accessible and abundant</h2>
          <p>It starts with the meter on the wall.</p>
        </div>
      </section>

      <Panel image="home-unity" phoneImage="home-unity-phone" alt="A Unity Meter on the wall of a compound house veranda" stack>
        <h2>Fair power for shared homes</h2>
        <p className="subline">Unity Meters</p>
        <p>Every room sees what it uses, tops up by Mobile Money and pays only for its own power.</p>
        <div className="actions">
          <Button to={LINKS.unity}>Visit Unity Meters</Button>
          <Button to="/energy" quiet>How it works</Button>
        </div>
      </Panel>

      <Panel image="home-belief" phoneImage="home-belief-phone" alt="A seamstress sewing at night in her lit shop while her daughter does homework beside her" side="right" stack>
        <h2>Energy should never hold anyone back</h2>
        <p>Not a student reading at night, not a shop with a freezer, not a family sharing one meter. That belief is why ChipInn exists.</p>
        <div className="actions"><Button to="/mission" quiet>What we believe</Button></div>
      </Panel>

      <section className="plan">
        <div className="wrap">
          <Reveal className="plan-head">
            <h2>One plan, four steps</h2>
            <p>Each step pays for the next and makes it possible.</p>
          </Reveal>
          <PlanList />
        </div>
      </section>

      <Panel image="home-base16" phoneImage="home-base16-phone" alt="A headteacher working on a laptop while students cross the school courtyard" stack>
        <h2>Tools that take work off people's hands</h2>
        <p className="subline">Software</p>
        <p>We also build AI-powered software for schools, students and businesses in Ghana.</p>
        <div className="actions"><Button to="/software" quiet>See our software</Button></div>
      </Panel>

      <section className="tiles">
        <div className="wrap tiles-grid">
          {SOFTWARE.map(({ id, name, status, line, image, alt }) => (
            <Reveal key={id}>
              <Link to={`/software#${id}`} className="tile">
                <div className="tile-media">
                  <img src={`/assets/${image}.webp`} alt={alt} loading="lazy" />
                </div>
                <h3>{name}{status && <span className="status">{status}</span>}</h3>
                <p>{line}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="statement">
        <Reveal className="wrap">
          <h2>The way to the future is through the small problems in front of us.</h2>
          <p className="signature">Silas Kwarteng, founder</p>
          <Button to="/company#story">Read the story</Button>
        </Reveal>
      </section>
    </>
  );
}
