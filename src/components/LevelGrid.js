import React from 'react';
import Link from '@docusaurus/Link';
import {useCurrentSidebarCategory, useDocById} from '@docusaurus/plugin-content-docs/client';
import {readSdc} from './sdc';

function LevelCard({item}) {
  const {no, sdc} = item.customProps;
  const {title, description} = useDocById(item.docId);
  const {tone, grade} = readSdc(sdc);
  return (
    <Link className="level-card" to={item.href}>
      <span className="level-card__no">{no}</span>
      <span className="level-card__body">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <span className={`sdc sdc--${tone}`} title={`생존 등급: ${grade}`}>{sdc}</span>
    </Link>
  );
}

// 카드는 docs/levels 안의 문서에서 자동으로 만들어진다.
export default function LevelGrid() {
  return useCurrentSidebarCategory().items
    .filter((group) => group.type === 'category')
    .map((group) => (
      <section key={group.label}>
        <h2>{group.label}</h2>
        <div className="level-grid">
          {group.items.map((item) => <LevelCard key={item.docId} item={item} />)}
        </div>
      </section>
    ));
}
