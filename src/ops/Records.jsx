import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, FileText, Flag, Minus, Package, Phone, Plus, Trash2, Users, Wallet, MessageCircle, ClipboardList } from 'lucide-react';
import { dayText, money, number, whatsapp } from './format';
import { Choice, Empty, Pill, Sheet } from './ui';

function Remove({ name, onRemove }) {
  return (
    <button type="button" className="op-icon-btn" aria-label={`Delete ${name}`} onClick={() => window.confirm(`Delete ${name}?`) && onRemove()}>
      <Trash2 size={16} />
    </button>
  );
}

function Contact({ phone }) {
  if (!phone) return null;
  return (
    <>
      <a className="op-btn small grey" href={`tel:${phone}`}><Phone size={14} /> Call</a>
      <a className="op-btn small grey" href={whatsapp(phone)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
    </>
  );
}

export function MoneyRow({ item, children }) {
  const isIn = item.type === 'income';
  const Icon = isIn ? ArrowDownLeft : ArrowUpRight;
  return (
    <div className="op-line">
      <span className="op-chip"><Icon size={18} /></span>
      <span><strong>{item.description}</strong><small>{[dayText(item.date), item.party].filter(Boolean).join(' · ')}</small></span>
      <b className={isIn ? 'good' : ''}>{isIn ? '+' : '-'}{money(item.amount_ghc)}</b>
      {children}
    </div>
  );
}

export function Money({ data, records, onAdd }) {
  const [filter, setFilter] = useState('all');
  const { overview, finances } = data;
  const list = finances.filter((f) => filter === 'all' || f.type === filter);
  const { momo, bank, petty_cash: cash } = overview.accounts_ghc;
  return (
    <>
      <section className="op-card">
        <small className="op-label">Cash in hand</small>
        <p className="op-hero">{money(overview.total_cash_ghc)}</p>
        <div className="op-tile op-accounts">
          {[['Mobile money', momo], ['Bank', bank], ['Petty cash', cash]].map(([label, value]) => (
            <p className="op-row" key={label}><span>{label}</span><strong>{money(value)}</strong></p>
          ))}
        </div>
        <button type="button" className="op-btn" onClick={onAdd}>Record money</button>
      </section>
      <Choice label="Show" options={[['all', 'All'], ['income', 'Money in'], ['expense', 'Money out']]} value={filter} onChange={setFilter} />
      {list.length ? (
        <section className="op-card op-list">
          {list.map((f) => (
            <MoneyRow key={f.id} item={f}><Remove name={f.description} onRemove={() => records.remove('ops_finances', f.id)} /></MoneyRow>
          ))}
        </section>
      ) : (
        <Empty icon={Wallet} title="Nothing recorded yet" text="Money you record will show here and on your computer." />
      )}
    </>
  );
}

const ORDER_STATUS = { 'Installed & Tested': 'Installed', 'Deposit Received': 'Deposit paid', 'New Inquiry': 'New', 'Pending Review': 'New' };

export function Orders({ data, records, onAdd }) {
  if (!data.clients.length) {
    return <Empty icon={ClipboardList} title="No orders yet" text="Add an order when a customer agrees to buy." action="Add an order" onAction={onAdd} />;
  }
  return data.clients.map((order) => {
    const done = order.status === 'Installed & Tested';
    return (
      <section className="op-card" key={order.id}>
        <div className="op-row">
          <h2 className="op-title">{order.name}</h2>
          <Pill tone={done || order.status === 'Paid' ? 'good' : ''}>{ORDER_STATUS[order.status] || order.status}</Pill>
        </div>
        <p className="op-note">{[`${number(order.meters_ordered)} meter${order.meters_ordered === 1 ? '' : 's'}`, order.location, dayText(order.created_at?.slice(0, 10))].filter(Boolean).join(' · ')}</p>
        <div className="op-tiles">
          <span className="op-tile"><small>Total</small><b>{money(order.total_amount_ghc)}</b></span>
          <span className="op-tile"><small>Still to pay</small><b>{money(order.balance_due_ghc)}</b></span>
        </div>
        {order.notes && <p className="op-note op-gap">{order.notes}</p>}
        <div className="op-actions">
          <Contact phone={order.phone} />
          {!done && (
            <button
              type="button"
              className="op-btn small"
              onClick={() => window.confirm(`Mark ${order.name}'s order as installed and fully paid?`) && records.update('orders', order.id, {
                status: 'Installed & Tested', amount_paid_ghc: order.total_amount_ghc, balance_due_ghc: 0,
              })}
            >
              Installed and paid
            </button>
          )}
          <Remove name={`${order.name}'s order`} onRemove={() => records.remove('orders', order.id)} />
        </div>
      </section>
    );
  });
}

export function People({ data, records, onAdd }) {
  if (!data.employees.length) {
    return <Empty icon={Users} title="No one added yet" text="Add the people who work with you." action="Add a person" onAction={onAdd} />;
  }
  return data.employees.map((p) => {
    const installed = Number(p.meters_installed_count) || 0;
    return (
      <section className="op-card" key={p.id}>
        <h2 className="op-title">{p.name}</h2>
        <p className="op-note">{[p.role, p.department].filter(Boolean).join(' · ')}</p>
        <div className="op-tiles">
          <span className="op-tile"><small>Monthly pay</small><b>{money(p.base_salary_ghc)}</b></span>
          <span className="op-tile"><small>{number(installed)} installed</small><b>{money(installed * (Number(p.commission_per_meter_ghc) || 0))}</b></span>
        </div>
        <div className="op-actions">
          <Contact phone={p.phone} />
          <button type="button" className="op-btn small" onClick={() => records.update('ops_employees', p.id, { meters_installed_count: installed + 1 })}><Plus size={14} /> Install</button>
          <Remove name={p.name} onRemove={() => records.remove('ops_employees', p.id)} />
        </div>
      </section>
    );
  });
}

export function Stock({ data, records, onAdd }) {
  if (!data.inventory.length) {
    return <Empty icon={Package} title="No stock yet" text="Add parts to be warned when they run low." action="Add stock" onAction={onAdd} />;
  }
  return data.inventory.map((item) => {
    const quantity = Number(item.quantity) || 0;
    const change = (by) => records.update('ops_inventory', item.id, { quantity: Math.max(0, quantity + by) });
    return (
      <section className="op-card" key={item.id}>
        <div className="op-row">
          <h2 className="op-title">{item.item_name}</h2>
          {quantity <= (Number(item.min_threshold) || 0) && <Pill tone="bad">Low</Pill>}
        </div>
        <p className="op-note">{[item.location, `${money(item.unit_cost_ghc)} each`].filter(Boolean).join(' · ')}</p>
        <div className="op-row">
          <p className="op-count">{number(quantity)} <small>{item.unit}</small></p>
          <span className="op-actions">
            <button type="button" className="op-icon-btn" aria-label={`One less ${item.item_name}`} onClick={() => change(-1)} disabled={!quantity}><Minus size={16} /></button>
            <button type="button" className="op-icon-btn" aria-label={`One more ${item.item_name}`} onClick={() => change(1)}><Plus size={16} /></button>
            <Remove name={item.item_name} onRemove={() => records.remove('ops_inventory', item.id)} />
          </span>
        </div>
      </section>
    );
  });
}

export function Milestones({ data, records, onAdd }) {
  if (!data.milestones.length) {
    return <Empty icon={Flag} title="No milestones yet" text="Add the next big thing the company must reach." action="Add a milestone" onAction={onAdd} />;
  }
  return data.milestones.map((m) => {
    const progress = Math.min(100, Math.max(0, Number(m.progress_percent) || 0));
    const move = (to) => records.update('ops_milestones', m.id, { progress_percent: to, status: to >= 100 ? 'Completed' : 'In Progress' });
    return (
      <section className="op-card" key={m.id}>
        <h2 className="op-title">{m.title}</h2>
        {m.description && <p className="op-note">{m.description}</p>}
        <div className="op-bar" role="progressbar" aria-label={m.title} aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress}%` }} /></div>
        <div className="op-row">
          <span className="op-note">{[`${progress}% done`, m.target_date].filter(Boolean).join(' · ')}</span>
          <span className="op-actions">
            <button type="button" className="op-icon-btn" aria-label="10% less" onClick={() => move(Math.max(0, progress - 10))} disabled={!progress}><Minus size={16} /></button>
            <button type="button" className="op-icon-btn" aria-label="10% more" onClick={() => move(Math.min(100, progress + 10))} disabled={progress === 100}><Plus size={16} /></button>
            <Remove name={m.title} onRemove={() => records.remove('ops_milestones', m.id)} />
          </span>
        </div>
      </section>
    );
  });
}

export function Documents({ data, records, onAdd }) {
  const [open, setOpen] = useState(null);
  if (!data.docs.length) {
    return <Empty icon={FileText} title="No documents yet" text="Keep important notes where you can read them anywhere." action="Add a document" onAction={onAdd} />;
  }
  return (
    <>
      <section className="op-card op-list">
        {data.docs.map((d) => (
          <div className="op-line" key={d.id}>
            <button type="button" className="op-line-main" onClick={() => setOpen(d)}>
              <span className="op-chip"><FileText size={18} /></span>
              <span><strong>{d.title}</strong>{d.summary && <small>{d.summary}</small>}</span>
            </button>
            <Remove name={d.title} onRemove={() => records.remove('ops_docs', d.id)} />
          </div>
        ))}
      </section>
      {open && <Sheet title={open.title} onClose={() => setOpen(null)}><p className="op-text">{open.content || open.summary}</p></Sheet>}
    </>
  );
}
