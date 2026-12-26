// 이면위키와 이웃 사이트. wiki/*.txt를 읽어 문서마다 실제 페이지를 만든다.
import fs from 'node:fs/promises';
import path from 'node:path';

const slug = (title) => title.replace(/ /g, '_');

async function readWiki(dir) {
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.txt')).sort((a, b) => a.localeCompare(b, 'ko', {numeric: true}));
  return Promise.all(files.map(async (f) => {
    const text = await fs.readFile(path.join(dir, f), 'utf8');
    return {
      title: f.slice(0, -4).normalize('NFC'),
      text,
      links: [...new Set([...text.matchAll(/\[\[([^\]|]+)/g)].map((m) => m[1]))],
      category: /\[분류:([^\]]+)\]/.exec(text)?.[1] ?? null,
    };
  }));
}

async function readLevels(dir) {
  const files = (await fs.readdir(dir)).filter((f) => /^\d+\.md$/.test(f));
  const levels = await Promise.all(files.map(async (f) => {
    const text = await fs.readFile(path.join(dir, f), 'utf8');
    const field = (name) => new RegExp(`^\\s*${name}: "(.*)"$`, 'm').exec(text)?.[1] ?? '';
    const table = text.split('\n## 역\n')[1]?.split('\n## ')[0] ?? '';
    const stations = [...table.matchAll(/^\| ([^|]+?) \| ([^|]+?) \|/gm)].slice(2)
      .map((m) => ({name: m[1], grade: m[2].replace(/\[(.+?)\]\(.*?\)/g, '$1')}));
    return {no: Number(f.slice(0, -3)), title: field('title'), sdc: field('sdc'), desc: field('description'), stations};
  }));
  return levels.sort((a, b) => a.no - b.no);
}

export default function netPlugin({siteDir}) {
  const wikiDir = path.join(siteDir, 'wiki');
  const levelDir = path.join(siteDir, 'docs/levels');
  return {
    name: 'imyeon-net',
    getPathsToWatch: () => [`${wikiDir}/*.txt`, `${levelDir}/*.md`],
    async loadContent() {
      return {docs: await readWiki(wikiDir), levels: await readLevels(levelDir)};
    },
    async contentLoaded({content: {docs, levels}, actions}) {
      const backlinks = (title) => docs.filter((d) => d.links.includes(title) && d.title !== title).map((d) => d.title);
      const index = await actions.createData('index.json', {titles: docs.map((d) => d.title), levels});
      const full = await actions.createData('docs.json', docs);
      const page = (p, component, modules = {}) => actions.addRoute({path: p, component: `@site/src/net/${component}`, exact: true, modules: {index, ...modules}});

      await Promise.all(docs.map(async (d, i) => {
        const doc = await actions.createData(`doc-${i}.json`, {...d, backlinks: backlinks(d.title)});
        page(`/wiki/${slug(d.title)}`, 'WikiDoc.js', {doc});
        if (d.title === '대문') page('/wiki', 'WikiDoc.js', {doc});
      }));
      for (const [name, component] of [['search', 'WikiSearch'], ['recent', 'WikiRecent'], ['graph', 'WikiGraph'], ['edit', 'WikiEdit'], ['history', 'WikiHistory']]) {
        page(`/wiki/${name}`, `${component}.js`, {docs: full});
      }
      page('/board', 'Board.js');
      page('/ira', 'Ira.js');
      page('/cam', 'CamSite.js');
      page('/rail', 'RailHome.js');
      page('/rail/train', 'RailTrain.js');
      page('/rail/ctc', 'RailCtc.js');
    },
  };
}
