import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {hash, rand} from './sim';
import {add, ago, remove, useList, useNow} from './store';
import Page from './Page';

const H = 3600_000;
// at: 몇 시간 전 글인지. 하루 단위로 돌아서 게시판은 늘 살아 있는 것처럼 보인다.
const POSTS = [
  {id: 'umbrella', tag: '질문', title: '초행역인데 자판기가 지폐를 안 받아요', user: '방금넘어옴', at: 0.4, text: '천 원짜리가 구겨져서 그런지 계속 뱉습니다. 동전은 없어요.\n그리고 여기 어디예요?', replies: [['파란테이프', '벽에 대고 손바닥으로 펴세요. 진짜로 됩니다.'], ['새벽네시', '두 번째 질문이 더 중요한 것 같은데요. 위키에 처음 오신 분께 문서부터 읽으세요.'], ['방금넘어옴', '됐다! 이온음료 샀습니다. 위키 읽으러 갈게요.'], ['방금넘어옴', '읽었습니다.'], ['새벽네시', '네. 천천히 하세요.']]},
  {id: 'curtain', tag: '나눔', title: '[해질녘] 암막커튼 두 장 두고 갑니다', user: '커튼필수', at: 1.7, text: '역 대합실 왼쪽 의자에 접어 뒀어요. 저는 오늘 중앙행 탑니다.\n쓰고 나면 다음 분께 넘겨 주세요.', replies: [['익명', '감사합니다 사흘 만에 잤습니다'], ['익명', '저도 썼어요. 다시 의자에 뒀습니다.']]},
  {id: 'transfer', tag: '잡담', title: '중앙역 31번에서 412번 환승 도전 중', user: '환승실패', at: 2.6, text: '지금 188번 지나는 중. 다리 아픔.\n열차는 이미 접근 떴습니다. 압니다. 그냥 걷고 싶어서 걷는 겁니다.', replies: [['3번출구', '닉값'], ['환승실패', '갔습니다. 412번 의자 좋네요. 다음 거 기다립니다.']]},
  {id: 'lights', tag: '잡담', title: '우리 동에 불 켜진 집 하나 생겼습니다', user: '104동1502호', at: 4.1, text: '맞은편 7층입니다. 어제까지 없었어요.\n인사하러 갈까요 말까요.', replies: [['여름당번', '초인종 누르고 한 걸음 물러나 계세요. 그리고 라면 두 개.'], ['104동1502호', '라면 받았습니다. 제가 가려고 했는데 먼저 오셨어요.']]},
  {id: 'fake', tag: '질문', title: '집인데요', user: '익명', at: 5.3, text: '엄마가 저녁을 차려 줬는데 제가 못 먹는 걸 알면서 새우를 넣었습니다.\n엄마는 제가 원래 좋아했다고 합니다.', replies: [['새벽네시', '역으로 가세요.'], ['익명', '밥은 다 먹고 가려고요.'], ['새벽네시', '네. 다 먹고 가세요.']]},
  {id: 'yard', tag: '사진', title: '대조차장에서 나무 객차 봄', user: '단행기관차', at: 6.8, text: '창문에 김이 서려 있었습니다. 안에 아무도 없는데요.\n사진은 역광이라 망함.', replies: [['3번출구', '차량번호 보였나요? 레일에 적어 두게요.'], ['단행기관차', '숫자가 아니었어요. 꽃 이름 같은 게 적혀 있었습니다.']]},
  {id: 'blanket', tag: '안내', title: '막차역 담요 세탁했습니다', user: '담요회수반', at: 8.9, text: '빨래방 건조기 성능 좋습니다. 열한 장 의자에 올려 둠.\n대기 명단에 이름 적고 주무세요. 뜨면 깨워 드립니다.', replies: [['익명', '깨워 주셔서 탔습니다. 이제 바다 보여요.'], ['담요회수반', '잘 가요!']]},
  {id: 'exam', tag: '후기', title: '연수원 필기 붙었습니다', user: '재수생', at: 11.2, text: '세 번째입니다. 닉네임 바꿔야 하는데 아까워서 그냥 둡니다.\n급식 오늘 돈가스.', replies: [['라면은역에서', '축하합니다. 나중에 안내방송 하시면 들을게요.'], ['삼수생', '저도 붙음. 닉네임 그대로 갑니다.']]},
  {id: 'swim', tag: '질문', title: '수영장에 동전 떨어뜨렸는데', user: '익명', at: 13.5, text: '삼십 분째 가라앉는 게 보입니다. 이거 언제 바닥에 닿나요.', replies: [['창가자리', '보고 있지 마세요. 양말 젖어요.'], ['익명', '이제 안 보입니다. 열차 타러 갑니다.']]},
  {id: 'window', tag: '잡담', title: '창밖으로 거인 봤습니다', user: '창가자리', at: 16.4, text: '생각보다 느리고 생각보다 조용해요.\n한참 이쪽을 보고 있었는데, 저를 본 건지 열차를 본 건지는 모르겠습니다.', replies: [['종이비행기', '손 흔들었나요'], ['창가자리', '네.'], ['종이비행기', '저쪽은요'], ['창가자리', '터널 들어가서 못 봤습니다.']]},
  {id: 'summer', tag: '안내', title: '여름바다역 당번표 다음 주 것 올립니다', user: '여름당번', at: 19, text: '비어 있는 날: 화, 목.\n하는 일은 바다 보기, 물 끓이기, 우는 사람한테 물 주기입니다.', replies: [['104동1502호', '화요일 할게요. 가는 열차가 오면요.'], ['여름당번', '안 오시면 제가 합니다. 편하게 오세요.']]},
  {id: 'home', tag: '배웅', title: '청량리행 떴습니다. 먼저 가겠습니다', user: '종이비행기', at: 22.5, text: '사진 찍을 시간도 없네요. 문 닫힙니다.\n위키에 쓰던 글은 누가 이어서 써 주세요. 다들', replies: [['새벽네시', '잘 가요.'], ['여름당번', '조심히 가요.'], ['담요회수반', '잘 가요!!'], ['3번출구', '도착하면 답글'], ['3번출구', '아니에요. 답글 안 달아도 됩니다.']]},
];
const ANSWERS = [
  [/등급|위험|안전/, ['새벽네시', '위키 등급표부터 보세요. 숫자보다 뒤에 붙은 글자가 중요해요.']],
  [/귀환|현실|집|광운대|돌아가/, ['여름당번', '직접 본 것만 적기로 해요. 기다리는 사람들이 있어서요. 그래도 꼭 오면 좋겠네요.']],
  [/배고|라면|밥|음식|식량/, ['라면은역에서', '중앙역 매점에 컵라면 있습니다. 뜨거운 물은 안내소에서 줍니다.']],
  [/목소리|안개|이름/, ['창가자리', '대답하셨어요? 안 하셨으면 됐어요. 벽에 등 대고 계세요.']],
  [/심심|외로|혼자|무서/, ['담요회수반', '다들 여기 있어요. 글 자주 올려 주세요.']],
  [/열차|행선|역/, ['3번출구', '열번 알려 주시면 레일에서 찾아볼게요. 못 찾을 수도 있습니다.']],
];
const COMMON = [['파란테이프', '일단 물부터 챙기세요.'], ['익명', '저도 그랬어요.'], ['무임승차아님', '추천 누르고 갑니다. 추천 버튼은 없지만요.'], ['새벽네시', '글 잘 읽었습니다. 지금 어느 역이세요?']];
const answers = (p) => {
  const hit = ANSWERS.find(([re]) => re.test(p.title + p.text));
  const a = COMMON[hash(p.id, p.at) % COMMON.length];
  return [[p.at + 20_000 + rand(p.at) * 25_000, hit ? hit[1] : a], ...(hit ? [[p.at + 90_000 + rand(p.at, 2) * 60_000, a]] : [])];
};

export default function Board() {
  const {search} = useLocation();
  const browser = useIsBrowser();
  const now = useNow();
  const mine = useList('posts');
  const query = new URLSearchParams(browser ? search : '');
  const [draft, setDraft] = useState({title: '', text: ''});
  const [failed, setFailed] = useState(false);
  const all = now ? [
    ...mine.map((p) => ({...p, id: `my-${p.id}`, raw: p.id, tag: '새 글', user: '나', when: p.at, replies: answers(p).filter(([t]) => t < now).map(([t, r]) => [...r, t])})),
    ...POSTS.map((p) => ({...p, when: now - ((p.at * H + (now % (24 * H))) % (24 * H)), replies: p.replies})),
  ].sort((a, b) => b.when - a.when) : [];
  const post = all.find((p) => p.id === query.get('id'));
  async function submit(e) {
    e.preventDefault();
    if (!draft.title.trim() || !draft.text.trim()) return;
    try { await add('posts', {title: draft.title.trim(), text: draft.text.trim()}); setDraft({title: '', text: ''}); setFailed(false); } catch { setFailed(true); }
  }
  return (
    <Page site="board" title={post ? `${post.title} - 대합실` : '대합실 - 이면세계 게시판'} description="열차를 기다리는 사람들의 게시판">
      <header className="b-head"><Link to="/board">대합실</Link><p>열차를 기다리는 사람들의 게시판</p></header>
      <main className="b-main">
        {post && (
          <article className="b-post">
            <h1>{post.title}</h1>
            <p className="w-dim">{post.user} · {ago(post.when, now)} {post.raw && <button type="button" onClick={() => remove('posts', post.raw)}>지우기</button>}</p>
            {post.text.split('\n').map((l, i) => <p key={i}>{l}</p>)}
            <h2>댓글 {post.replies.length}</h2>
            <ul>{post.replies.map(([u, t], i) => <li key={i}><b>{u}</b>{t}</li>)}</ul>
            {post.raw && post.replies.length === 0 && <p className="w-dim">읽는 사람이 있습니다…</p>}
          </article>
        )}
        <table className="b-list"><thead><tr><th>말머리</th><th>제목</th><th>글쓴이</th><th>때</th></tr></thead><tbody>
          {all.map((p) => <tr key={p.id} aria-current={p.id === post?.id ? 'true' : undefined}><td>{p.tag}</td><td><Link to={`/board?id=${p.id}`}>{p.title}</Link>{p.replies.length > 0 && <span>[{p.replies.length}]</span>}</td><td>{p.user}</td><td>{ago(p.when, now)}</td></tr>)}
        </tbody></table>
        <form className="b-write" onSubmit={submit}>
          <h2>글쓰기</h2>
          <input value={draft.title} onChange={(e) => setDraft({...draft, title: e.target.value})} placeholder="제목" aria-label="제목" maxLength={60} />
          <textarea value={draft.text} onChange={(e) => setDraft({...draft, text: e.target.value})} placeholder="지금 어디에 계세요?" aria-label="내용" rows={4} maxLength={1000} />
          <button type="submit">올리기</button>
          {failed && <p>저장하지 못했습니다. 비공개 창에서는 저장이 막힐 수 있습니다.</p>}
          <p className="w-dim">이 게시판의 사람들은 만들어진 인물이며 댓글도 자동으로 달립니다. 쓴 글은 이 브라우저에만 남습니다.</p>
        </form>
      </main>
    </Page>
  );
}
