import { lazy, Suspense, useEffect, useState } from 'react';
import Site from './site/Site';

// Loaded only on /ops, so visitors don't download the staff console.
const OpsDashboard = lazy(() => import('./components/OpsDashboard'));

const readLocation = () => ({ pathname: window.location.pathname, hash: window.location.hash });

export default function App() {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    const update = () => setLocation(readLocation());
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  const handleExitOps = () => {
    window.history.pushState({}, '', '/');
    setLocation(readLocation());
  };

  if (location.pathname === '/ops' || location.hash === '#/ops') {
    return (
      <Suspense fallback={null}>
        <OpsDashboard onExit={handleExitOps} />
      </Suspense>
    );
  }

  return <Site pathname={location.pathname} hash={location.hash} />;
}
