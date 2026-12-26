import React from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Paginator from '@theme-original/DocItem/Paginator';
import Comments from '@site/src/components/Comments';

export default function PaginatorWrapper(props) {
  const {metadata} = useDoc();
  return (
    <>
      <Paginator {...props} />
      <Comments term={metadata.slug} />
    </>
  );
}
