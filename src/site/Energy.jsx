import { Button, LINKS, mailto, PageIntro, Panel, Reveal } from './shared';

const STEPS = [
  ['Install', 'A technician fits Unity after your main ECG or NEDCo meter.'],
  ['Top up', 'Each tenant buys power on their phone with Mobile Money.'],
  ['Pay your share', 'Each room uses its own balance. When one runs out, the others stay on.'],
];

const RESEARCH = [
  ['Waste at home', 'Finding the appliances that quietly use more power than they should.'],
  ['Losses on the grid', 'Helping utilities see where power goes missing before it reaches a customer.'],
  ['Solar', 'Making more of the sun, close to the homes that need it.'],
  ['Biogas', 'Turning waste into power that can be measured and trusted.'],
];

export default function Energy() {
  return (
    <>
      <PageIntro label="Unity Meters" title="Every room pays for what it uses">
        One shared bill starts arguments. Unity measures each room on its own, so there is nothing left to argue about.
      </PageIntro>

      <div className="wrap wide-media">
        <img src="/assets/unity-compound.webp" width="1024" height="572" alt="Power flowing from the ECG line through a Unity Meter to three rooms, each showing its own usage" />
      </div>

      <section className="steps">
        <ol className="wrap">
          {STEPS.map(([name, text], index) => (
            <Reveal as="li" key={name}>
              <span>{index + 1}</span>
              <h2>{name}</h2>
              <p>{text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <Panel image="home-unity" phoneImage="home-unity-phone" alt="A Unity Meter on the wall of a compound house veranda" stack>
        <h2>No WiFi needed</h2>
        <p>Unity connects over the mobile network. Landlords and tenants follow usage on their phones, and the app is free.</p>
        <div className="actions"><Button to={LINKS.unity}>Get a Unity Meter</Button></div>
      </Panel>

      <section className="light" id="research">
        <div className="wrap">
          <Reveal>
            <h2 className="section-title">What we're researching</h2>
            <p className="section-lead">These are not products yet. We will show them when they work.</p>
          </Reveal>
          <dl className="rows">
            {RESEARCH.map(([name, text]) => (
              <Reveal key={name}><dt>{name}</dt><dd>{text}</dd></Reveal>
            ))}
          </dl>
          <Button to={mailto('Energy research')}>Work with us on this</Button>
        </div>
      </section>
    </>
  );
}
