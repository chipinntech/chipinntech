import { useEffect, useState } from 'react';
import { ArrowLeft, ClipboardList, Download, FileText, Flag, House, LogOut, Menu, Package, Plus, Users, Wallet } from 'lucide-react';
import { useInstall, useOnline } from './device';
import { money, today } from './format';
import { MenuRow, ProductCard, ProductSheet } from './Products';
import RecordForm from './RecordForm';
import { Documents, Milestones, Money, MoneyRow, Orders, People, Stock } from './Records';
import { Sheet } from './ui';
import './ops.css';

const TABS = [['home', 'Home', House], ['money', 'Money', Wallet], ['orders', 'Orders', ClipboardList], ['more', 'More', Menu]];

// Each screen's title, content, and the form its + button opens.
const SCREENS = {
  money: { title: 'Money', view: Money, form: 'money' },
  orders: { title: 'Orders', view: Orders, form: 'order' },
  people: { title: 'People', view: People, form: 'person', under: 'more' },
  stock: { title: 'Stock', view: Stock, form: 'stock', under: 'more' },
  milestones: { title: 'Milestones', view: Milestones, form: 'milestone', under: 'more' },
  documents: { title: 'Documents', view: Documents, form: 'document', under: 'more' },
};

function Home({ data, products, online, onOpenProduct, onAdd, onGo }) {
  const { overview, finances } = data;
  const list = products.list || [];
  const earned = list
    .filter((p) => p.days[0]?.day === today())
    .flatMap((p) => p.days[0].metrics.filter((m) => m.key === 'revenue_today'));
  const tasks = [
    overview.total_outstanding_ghc > 0 && ['orders', ClipboardList, `${money(overview.total_outstanding_ghc)} to collect`, 'Customers still owe this on their orders'],
    overview.low_stock_alerts > 0 && ['stock', Package, `${overview.low_stock_alerts} low in stock`, 'Buy more before you run out'],
  ].filter(Boolean);

  return (
    <>
      <section className="op-card op-glow">
        <small className="op-label">{earned.length ? 'Earned by your products today' : 'Cash in hand'}</small>
        <p className="op-hero">{money(earned.length ? earned.reduce((sum, m) => sum + m.value, 0) : overview.total_cash_ghc)}</p>
        <p className="op-note">
          {earned.length ? `Cash in hand ${money(overview.total_cash_ghc)}` : `${money(overview.income_total_ghc)} in, ${money(overview.expense_total_ghc)} out so far`}
        </p>
        <button type="button" className="op-btn" onClick={onAdd}>Record money</button>
      </section>

      <h2 className="op-section">Products</h2>
      {products.error && (
        <p className="op-notice" role="status">
          {products.error}{products.list ? ' Showing the last figures.' : ''}
          {online && <button type="button" className="op-link" onClick={products.reload}>Try again</button>}
        </p>
      )}
      {!products.list && !products.error && <p className="op-notice" role="status">Loading your products</p>}
      {list.map((p) => <ProductCard key={p.id} product={p} onOpen={() => onOpenProduct(p.id)} />)}

      {tasks.length > 0 && (
        <>
          <h2 className="op-section">Needs you</h2>
          <section className="op-card op-list">
            {tasks.map(([screen, icon, title, text]) => <MenuRow key={screen} icon={icon} title={title} text={text} onClick={() => onGo(screen)} />)}
          </section>
        </>
      )}
      {finances.length > 0 && (
        <>
          <h2 className="op-section">Latest money</h2>
          <section className="op-card op-list">{finances.slice(0, 4).map((f) => <MoneyRow key={f.id} item={f} />)}</section>
        </>
      )}
    </>
  );
}

function More({ data, email, onGo, onSignOut }) {
  const install = useInstall();
  const [help, setHelp] = useState(false);
  const count = (list, one, many) => (list.length ? `${list.length} ${list.length === 1 ? one : many}` : 'Nothing yet');
  return (
    <>
      <section className="op-card op-list">
        <MenuRow icon={Users} title="People" text={count(data.employees, 'person', 'people')} onClick={() => onGo('people')} />
        <MenuRow icon={Package} title="Stock" text={count(data.inventory, 'item', 'items')} onClick={() => onGo('stock')} />
        <MenuRow icon={Flag} title="Milestones" text={count(data.milestones, 'milestone', 'milestones')} onClick={() => onGo('milestones')} />
        <MenuRow icon={FileText} title="Documents" text={count(data.docs, 'document', 'documents')} onClick={() => onGo('documents')} />
      </section>
      <section className="op-card op-list">
        {!install.installed && <MenuRow icon={Download} title="Install on this phone" text="Open it like any other app" onClick={install.prompt || (() => setHelp(true))} />}
        <MenuRow icon={LogOut} title="Sign out" text={email} onClick={onSignOut} tone="bad" />
      </section>
      {help && (
        <Sheet title="Install on this phone" onClose={() => setHelp(false)}>
          <ol className="op-steps">
            {install.isApple ? (
              <><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Tap &ldquo;Add to Home Screen&rdquo;, then Add.</li><li>Open ChipInn Ops and sign in once more.</li></>
            ) : (
              <><li>Open this page in Chrome.</li><li>Tap the three dots at the top.</li><li>Tap &ldquo;Add to Home screen&rdquo;, then Install.</li></>
            )}
          </ol>
        </Sheet>
      )}
    </>
  );
}

export default function OpsPhone({ data, products, records, email, message, onSignOut }) {
  const online = useOnline();
  const [screen, setScreen] = useState('home');
  const [form, setForm] = useState(null);
  const [productId, setProductId] = useState(null);
  const current = SCREENS[screen];
  const product = products.list?.find((p) => p.id === productId);
  const Current = current?.view;

  // Other screens go into history, so the phone's back button returns instead of closing the app.
  useEffect(() => {
    const back = (event) => setScreen(event.state?.opsScreen || 'home');
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const go = (next) => {
    if (next === screen) return;
    window.history.pushState({ opsScreen: next }, '');
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="op">
      <header className="op-top">
        {current?.under && <button type="button" className="op-icon-btn" aria-label="Back" onClick={() => go(current.under)}><ArrowLeft size={18} /></button>}
        {screen === 'home'
          ? <h1><img src="/assets/chipinn-logo-on-dark.png" alt="ChipInn Ops" width="122" height="20" /></h1>
          : <h1>{current?.title || 'More'}</h1>}
        {!online && <span className="op-pill">Offline</span>}
        {current && <button type="button" className="op-icon-btn blue" aria-label="Add" onClick={() => setForm(current.form)}><Plus size={18} /></button>}
      </header>

      <main className="op-main">
        {screen === 'home' && <Home data={data} products={products} online={online} onOpenProduct={setProductId} onAdd={() => setForm('money')} onGo={go} />}
        {screen === 'more' && <More data={data} email={email} onGo={go} onSignOut={onSignOut} />}
        {Current && <Current data={data} records={records} onAdd={() => setForm(current.form)} />}
      </main>

      <nav className="op-tabs" aria-label="Main">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} type="button" aria-current={(current?.under || screen) === id ? 'page' : undefined} onClick={() => go(id)}>
            <Icon size={22} aria-hidden="true" />{label}
          </button>
        ))}
      </nav>

      <p className="op-toast" role="status">{message}</p>
      {form && <RecordForm kind={form} onSave={records.add} onClose={() => setForm(null)} />}
      {product && <ProductSheet product={product} products={products} onClose={() => setProductId(null)} />}
    </div>
  );
}
