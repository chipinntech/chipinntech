import { useEffect } from 'react';
import { Footer, Header } from './shared';
import { PAGES, SITE_URL } from './meta';
import Home from './Home';
import Mission from './Mission';
import Energy from './Energy';
import Software from './Software';
import Company from './Company';
import './site.css';

const VIEWS = { '/': Home, '/mission': Mission, '/energy': Energy, '/software': Software, '/company': Company };

export default function Site({ pathname, hash }) {
  const clean = pathname.replace(/(\.html)?\/*$/, '') || '/';
  const path = VIEWS[clean] ? clean : '/';
  const View = VIEWS[path];

  useEffect(() => {
    document.title = PAGES[path].title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE_URL + path);
  }, [path]);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, [path, hash]);

  return (
    <div className="site">
      <Header path={path} />
      <main key={path}><View /></main>
      <Footer />
    </div>
  );
}
