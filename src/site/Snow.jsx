import { useEffect, useRef } from 'react';

// How far below a letter's top edge the snow still counts as resting on it.
const MAX_SLOPE = 1.3;
const SETTLE_MS = 9000;

const random = (min, max) => min + Math.random() * (max - min);

// Finds the upward-facing edges of each letter by drawing it off screen, and
// returns a little mound of snow for every edge that is flat enough to hold one.
function findLedges(textElement, origin) {
  const style = getComputedStyle(textElement);
  const size = parseFloat(style.fontSize);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const ledges = [];
  const walker = document.createTreeWalker(textElement, NodeFilter.SHOW_TEXT);
  const range = document.createRange();

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (let i = 0; i < node.length; i += 1) {
      const letter = node.data[i];
      if (!letter.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      const width = Math.ceil(box.width) + 4;
      const height = Math.ceil(box.height) + 4;
      canvas.width = width;
      canvas.height = height;
      context.font = font;
      context.fillText(letter, 2, context.measureText(letter).fontBoundingBoxAscent);
      const { data } = context.getImageData(0, 0, width, height);

      const tops = Array.from({ length: width }, (_, x) => {
        for (let y = 0; y < height; y += 1) if (data[(y * width + x) * 4 + 3] > 130) return y;
        return -1;
      });

      let run = [];
      const close = () => {
        if (run.length >= size * 0.07) {
          const depth = Math.min(size * 0.075, run.length * 0.36) * random(0.8, 1.1);
          ledges.push({
            depth,
            points: run.map(([x, y]) => [box.left - origin.left + x - 2, box.top - origin.top + y]),
          });
        }
        run = [];
      };
      tops.forEach((y, x) => {
        const last = run[run.length - 1];
        if (y < 0 || (last && Math.abs(y - last[1]) > MAX_SLOPE)) close();
        if (y >= 0) run.push([x, y]);
      });
      close();
    }
  }
  return ledges;
}

function drawLedge(context, { points, depth }, amount) {
  const base = points[Math.floor(points.length / 2)][1];
  const shade = context.createLinearGradient(0, base - depth, 0, base + 3);
  shade.addColorStop(0, '#ffffff');
  shade.addColorStop(0.5, '#f4f8ff');
  shade.addColorStop(1, '#b9cdf0');
  context.fillStyle = shade;
  const count = points.length - 1;
  context.beginPath();
  points.forEach(([x, y], i) => {
    const mound = Math.sin((Math.PI * i) / count) ** 0.45 * depth * amount;
    if (i) context.lineTo(x, y - mound);
    else context.moveTo(x, y);
  });
  for (let i = count; i >= 0; i -= 1) context.lineTo(points[i][0], points[i][1] + 2 * amount);
  context.fill();
}

// Snow that falls across the parent section and settles on the text in textRef.
export default function Snow({ textRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let ledges = [];
    let settled = still ? 1 : 0;
    let frame = 0;
    let previous = 0;

    const newFlake = () => {
      const near = Math.random() < 0.08;
      return {
        x: random(0, width),
        y: random(0, height),
        radius: near ? random(4, 8) : random(0.6, 2.1),
        alpha: near ? 0.1 : random(0.35, 0.95),
        speed: near ? random(38, 60) : random(16, 42),
        sway: random(4, 16),
        phase: random(0, Math.PI * 2),
      };
    };

    const draw = (time) => {
      const elapsed = Math.min(time - previous, 60);
      previous = time;
      context.clearRect(0, 0, width, height);

      if (!still) settled = Math.min(1, settled + elapsed / SETTLE_MS);
      ledges.forEach((ledge) => drawLedge(context, ledge, 1 - (1 - settled) ** 2));

      if (still) return;
      context.fillStyle = '#ffffff';
      flakes.forEach((flake) => {
        flake.y += (flake.speed * elapsed) / 1000;
        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = random(0, width);
        }
        context.globalAlpha = flake.alpha;
        context.beginPath();
        context.arc(flake.x + Math.sin(time / 1600 + flake.phase) * flake.sway, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      });
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const measure = () => {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      flakes = Array.from({ length: Math.min(260, Math.round((width * height) / 4200)) }, newFlake);
      ledges = findLedges(textRef.current, box);
      if (still) draw(0);
    };

    // Nothing is drawn while the section is off screen.
    const visibility = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) start();
      else cancelAnimationFrame(frame);
    });
    const resize = new ResizeObserver(measure);
    let active = true;
    document.fonts.ready.then(() => {
      if (!active) return;
      resize.observe(canvas);
      visibility.observe(canvas);
    });

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [textRef]);

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />;
}
