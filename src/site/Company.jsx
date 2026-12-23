import { useRef, useState } from 'react';
import { Button, EMAIL, Link, mailto, PageIntro, Reveal } from './shared';

const JOURNEY = [
  ['2023', 'Learning to build', 'Silas starts at KNUST and learns to code, from Python and Arduino to the web.'],
  ['2024', 'ChipInn begins', 'After many projects, one problem to solve: energy in Ghana.'],
  ['2026', 'ChipInn Technologies', 'The company is registered, with a name that came from a dream.'],
  ['Today', 'Hardware and software', 'Unity Meters for shared homes, with Base16 and Base 12 helping to fund the work.'],
];

const PROMISES = [
  'We will never hide a charge.',
  "We will never sell a customer's data without their consent.",
  'We will never promise power we cannot deliver.',
];

const CONTACT = [
  ['Partners', 'Property owners, utilities, installers and schools.', 'Partnership'],
  ['Careers', 'Engineers, designers and people who like fixing things.', 'Careers'],
  ['Investors and press', 'Questions about the company and where it is going.', 'Investors and press'],
];

function DirectEmail() {
  const [label, setLabel] = useState('Copy address');
  const addressRef = useRef(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setLabel('Copied');
    } catch {
      // Copying is blocked in some browsers: select the address so it can be copied by hand.
      window.getSelection().selectAllChildren(addressRef.current);
      setLabel('Selected, now copy it');
    }
    setTimeout(() => setLabel('Copy address'), 3000);
  };
  return (
    <p className="contact-direct">
      Or write to <span ref={addressRef}><Link to={`mailto:${EMAIL}`}>{EMAIL}</Link></span>
      <button type="button" onClick={copy} aria-live="polite">{label}</button>
    </p>
  );
}

export default function Company() {
  return (
    <>
      <PageIntro label="Company" title="An energy company from Ghana">
        We build the hardware and the software ourselves, starting with problems we see around us every day.
      </PageIntro>

      <section className="light story" id="story">
        <div className="wrap">
          <Reveal className="story-head">
            <h2 className="section-title">Why I started ChipInn</h2>
            <p className="signature">Silas Kwarteng, founder</p>
          </Reveal>
          <div className="story-text">
            <Reveal as="p" className="story-open">When I was a kid, I built robots, toy cars and incubators. I loved taking a problem and making something that fixed it.</Reveal>
            <Reveal as="p">I still dream about the big things: humanoid robots, swarms of drones, the future we see in films. But over the years I came to understand something. None of it becomes real until we solve the small problems right in front of us. Without that, it stays a dream.</Reveal>
            <Reveal as="p">I went from Prempeh College to KNUST to study telecommunications engineering. I taught myself to code, then machine learning and electronics. I built product after product and spent most of my money on domains, hosting and components. Very little of it caught on.</Reveal>
            <Reveal as="p">So I stopped and studied how great companies are built, and why so many fail. I had always worried that I had too many interests. I learned that for someone building a company, that can be a strength, as long as you point it at one thing.</Reveal>
            <Reveal as="p">I chose to solve the energy problem in Ghana, and I started with the argument in almost every shared home: who used the prepaid?</Reveal>
            <Reveal as="p">I know that argument, because it is in my own home. A church and a shop share our meter. We used to spend about ₵130 a month. Now it takes almost ₵500. They pay ₵150 each, which leaves us with about ₵200, and nobody can say who used what. When the price changes, the misunderstanding starts again.</Reveal>
            <Reveal as="p" className="story-open">I believe technology is how we make the world a better and easier place to live.</Reveal>
          </div>
          <Reveal className="dream">
            <h3>The name came in a dream</h3>
            <p>I couldn't find a name for the company, so I told my dad. The next day he came back with one. He had dreamt that the two of us were talking about it, and someone walked in and said, "Why don't we use Chip Inn Technologies?" So we did. My dad is now my co-founder, and he believes in this dream as much as I do.</p>
          </Reveal>
        </div>
      </section>

      <section className="light is-next">
        <div className="wrap">
          <Reveal><h2 className="section-title">How we got here</h2></Reveal>
          <ol className="journey">
            {JOURNEY.map(([when, name, text]) => (
              <Reveal as="li" key={name}>
                <span>{when}</span>
                <h3>{name}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="why">
            <h2 className="section-title">Why an energy company makes software</h2>
            <p>A meter is only useful if people can read it, pay on it and trust it, and that is software. Hardware also takes money and time. What our tools for schools and students earn helps fund our energy work.</p>
          </Reveal>
        </div>
      </section>

      <section className="promises">
        <div className="wrap">
          <Reveal><p className="label">Our promises</p></Reveal>
          {PROMISES.map((promise) => <Reveal as="p" className="promise" key={promise}>{promise}</Reveal>)}
        </div>
      </section>

      <section className="contact" id="contact">
        <div className="wrap">
          <Reveal><h2 className="section-title">Work with us</h2></Reveal>
          <div className="contact-grid">
            {CONTACT.map(([name, text, subject]) => (
              <Reveal key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
                <Button to={mailto(subject)} quiet>Email us</Button>
              </Reveal>
            ))}
          </div>
          <DirectEmail />
        </div>
      </section>
    </>
  );
}
