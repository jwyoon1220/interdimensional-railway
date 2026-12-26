import React from 'react';
import Giscus from '@giscus/react';
import {useColorMode} from '@docusaurus/theme-common';

// 댓글은 GitHub Discussions의 Announcements 분류에 저장된다.
// term은 문서와 토론을 잇는 열쇠이므로, 문서의 slug를 바꾸면 기존 댓글과 끊어진다.
export default function Comments({term}) {
  const {colorMode} = useColorMode();
  return (
    <section className="docusaurus-mt-lg" aria-label="댓글">
      <h2>댓글</h2>
      <Giscus
        key={term}
        repo="jwyoon1220/interdimensional-railway"
        repoId="R_kgDOWifmTA"
        category="Announcements"
        categoryId="DIC_kwDOWifmTM4DOat5"
        mapping="specific"
        term={term}
        strict="1"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={colorMode}
        lang="ko"
        loading="lazy"
      />
    </section>
  );
}
