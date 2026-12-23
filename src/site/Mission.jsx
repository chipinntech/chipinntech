import { Button, Reveal } from './shared';
import PlanList from './PlanList';

const PROBLEMS = [
  ['Guesswork', 'Not knowing what you use, what you pay for or why the bill is so high.'],
  ['Unfairness', 'Sharing one meter, and paying for power someone else used.'],
  ['Waste', 'Energy lost in homes and on the grid, where no one can see it.'],
  ['Darkness', 'Dumsor that stops work, study and sales.'],
];

const PILLARS = [
  ['Intelligent', 'Energy you can see, understand and control.'],
  ['Accessible', 'Fair prices, simple payment and plain language.'],
  ['Abundant', 'Reliable, clean power that grows with you.'],
];

export default function Mission() {
  return (
    <>
      <section className="panel is-left is-opening">
        <picture><img src="/assets/page-mission.webp" alt="Africa at night from space, with the sun rising behind it" /></picture>
        <div className="panel-text">
          <p className="label">Our mission</p>
          <h1>Make energy intelligent, accessible and abundant</h1>
        </div>
      </section>

      <section className="belief">
        <Reveal className="wrap">
          <p>We believe energy should never be the thing that holds a person, a home or a business back.</p>
        </Reveal>
      </section>

      <section className="light">
        <div className="wrap">
          <Reveal><h2 className="section-title">What we're up against</h2></Reveal>
          <dl className="rows">
            {PROBLEMS.map(([name, text]) => (
              <Reveal key={name}><dt>{name}</dt><dd>{text}</dd></Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="pillars">
        <div className="wrap">
          {PILLARS.map(([name, text]) => (
            <Reveal key={name}><h2>{name}</h2><p>{text}</p></Reveal>
          ))}
        </div>
      </section>

      <section className="plan" id="plan">
        <div className="wrap">
          <Reveal className="plan-head">
            <h2>Our plan</h2>
            <p>We start in the home, because that is where people feel the problem first.</p>
          </Reveal>
          <PlanList withText />
          <Button to="/energy">See step one</Button>
        </div>
      </section>
    </>
  );
}
