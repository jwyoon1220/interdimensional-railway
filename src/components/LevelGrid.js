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

// 카드는 docs/levels 안의 문서에서 번호순으로 자동으로 만들어진다.
export default function LevelGrid() {
  return (
    <div className="level-grid">
      {useCurrentSidebarCategory().items.map((item) => <LevelCard key={item.docId} item={item} />)}
    </div>
  );
}
