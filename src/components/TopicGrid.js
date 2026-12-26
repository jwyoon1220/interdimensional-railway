import React from 'react';
import Link from '@docusaurus/Link';
import {useCurrentSidebarCategory, useDocById} from '@docusaurus/plugin-content-docs/client';

function TopicCard({item}) {
  const {title, description} = useDocById(item.docId);
  return (
    <Link className="level-card" to={item.href}>
      <span className="level-card__body">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
    </Link>
  );
}

// 현재 분류에 속한 문서를 카드로 보여 준다. 설명은 각 문서의 description에서 가져온다.
export default function TopicGrid() {
  return (
    <div className="level-grid topic-grid">
      {useCurrentSidebarCategory().items.map((item) => <TopicCard key={item.docId} item={item} />)}
    </div>
  );
}
