import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Strip from './Strip';
import './net.css';

const SITES = [['/wiki', '이면위키'], ['/rail', '레일.이면'], ['/board', '대합실'], ['/cam', '창밖'], ['/ira', '철도국']];

// 사이트마다 겉모습이 다르고, 맨 위의 이웃 사이트 줄과 맨 아래의 역 와이파이만 같다.
export default function Page({site, title, description, children}) {
  return (
    <div className={`n n--${site}`}>
      <Head>
        <title>{title}</title>
        <meta property="og:title" content={title} />
        {description && <meta name="description" content={description} />}
      </Head>
      <nav className="n-ring" aria-label="이웃 사이트">
        <span>이웃</span>
        {SITES.map(([to, name]) => <Link key={to} to={to} aria-current={to === `/${site}` ? 'true' : undefined}>{name}</Link>)}
        <Link to="/" className="n-ring__out">설정집</Link>
      </nav>
      {children}
      <Strip />
    </div>
  );
}
