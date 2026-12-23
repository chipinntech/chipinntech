import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Pill({ tone = '', children }) {
  return <span className={`op-pill ${tone}`}>{tone && <i />}{children}</span>;
}

export function Empty({ icon: Icon, title, text, action, onAction }) {
  return (
    <div className="op-empty">
      <Icon size={24} aria-hidden="true" />
      <strong>{title}</strong>
      <p>{text}</p>
      {action && <button type="button" className="op-btn small" onClick={onAction}>{action}</button>}
    </div>
  );
}

export function Choice({ label, options, value, onChange }) {
  return (
    <div className="op-choice" role="radiogroup" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="op-sheet"
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="op-sheet-in">
        <header>
          <h2>{title}</h2>
          <button type="button" className="op-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="op-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}
