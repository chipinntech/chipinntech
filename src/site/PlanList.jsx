import { useEffect, useRef } from 'react';
import { PLAN } from './content';

// A light travels down the line as you scroll, and each step brightens as it arrives.
export default function PlanList({ withText = false }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const reach = window.innerHeight * 0.68;
      const box = list.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (reach - box.top) / box.height));
      list.style.setProperty('--progress', progress);
      [...list.children].forEach((step) => {
        step.classList.toggle('is-lit', step.getBoundingClientRect().top < reach);
      });
    };
    const onScroll = () => { frame = frame || requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <ol className="plan-list" ref={listRef}>
      {PLAN.map(({ stage, title, text }) => (
        <li key={title}>
          <span>{stage}</span>
          <div>
            <h3>{title}</h3>
            {withText && <p>{text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
