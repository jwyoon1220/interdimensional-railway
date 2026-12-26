import React from 'react';
import Link from '@docusaurus/Link';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Content from '@theme-original/DocItem/Content';
import {readSdc} from '@site/src/components/sdc';

function LevelPlate({no, sdc}) {
  const {tone, grade, threats} = readSdc(sdc);
  return (
    <div className="level-plate">
      <span className="level-plate__no">레벨 {no}</span>
      <Link to="/danger/sdc" className={`sdc sdc--${tone}`}>{sdc}</Link>
      <span>{[grade, ...threats].join(' · ')}</span>
    </div>
  );
}

export default function ContentWrapper(props) {
  const level = useDoc().frontMatter.sidebar_custom_props;
  return (
    <>
      {level?.sdc && <LevelPlate {...level} />}
      <Content {...props} />
    </>
  );
}
