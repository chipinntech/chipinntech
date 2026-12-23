import { useId, useState } from 'react';
import { FORMS } from './forms';
import { Choice, Sheet } from './ui';

const startValue = ({ initial, select }) => (typeof initial === 'function' ? initial() : initial ?? select?.[0][0] ?? '');

export default function RecordForm({ kind, onSave, onClose }) {
  const form = FORMS[kind];
  const id = useId();
  const [values, setValues] = useState(() => Object.fromEntries(form.fields.map((f) => [f.name, startValue(f)])));

  const set = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(form.change ? form.change(next, name) : next);
  };
  const submit = (event) => {
    event.preventDefault();
    const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    onSave(form.collection, form.build(trimmed));
    onClose();
  };

  return (
    <Sheet title={form.title} onClose={onClose}>
      <form className="op-form" onSubmit={submit}>
        {form.fields.map(({ name, label, choice, select, area, initial: _initial, ...input }) => {
          if (choice) return <Choice key={name} label={label} options={choice} value={values[name]} onChange={(v) => set(name, v)} />;
          const shared = { id: `${id}-${name}`, value: values[name], onChange: (e) => set(name, e.target.value) };
          return (
            <div key={name}>
              <label htmlFor={shared.id}>{label}</label>
              {select ? (
                <select {...shared}>{select.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>
              ) : area ? (
                <textarea rows={4} {...input} {...shared} />
              ) : (
                <input {...input} {...shared} inputMode={input.type === 'number' ? 'decimal' : undefined} />
              )}
            </div>
          );
        })}
        <button type="submit" className="op-btn">Save</button>
      </form>
    </Sheet>
  );
}
