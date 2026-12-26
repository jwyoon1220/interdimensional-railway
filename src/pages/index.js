import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {Building2, DoorOpen, Layers, ShieldCheck, TrainFront, TriangleAlert} from 'lucide-react';

const CARDS = [
  {to: '/world', icon: Layers, hue: 'blue', title: '세계', text: '넘어간 사람은 현실에서 지워진다. 소거와 귀환, 그리고 위조된 현실.'},
  {to: '/railway', icon: TrainFront, hue: 'amber', title: '철도 운행', text: '고정된 노선망은 없다. 행선지를 읽는 법이 곧 돌아가는 법이다.'},
  {to: '/safety', icon: ShieldCheck, hue: 'green', title: '시설과 안전', text: '열차 안은 절대적으로 안전하다. 그 경계는 어디까지인가.'},
  {to: '/bureau', icon: Building2, hue: 'violet', title: '철도국', text: '이미 존재하던 철도의 규칙을 해독해 일부만 운용하는 기관.'},
  {to: '/danger', icon: TriangleAlert, hue: 'red', title: '위험 등급', text: '레벨을 평가하는 민간 등급과 작업을 평가하는 철도국 등급.'},
  {to: '/levels', icon: DoorOpen, hue: 'pink', title: '레벨', text: '어느 신도시부터 막차 이후까지, 열차가 서는 저마다 다른 공간.'},
];

function DepartureBoard() {
  return (
    <div className="board" role="img" aria-label="승강장 전광판. 이번 열차 광운대행, 3050전역. 다음 열차 행선지 미확인, 접근.">
      <div className="board__case">
        <div className="board__screen">
          <div className="board__row"><span>이번 열차</span><b>광운대</b><em>3050전역</em></div>
          <div className="board__row"><span>다음 열차</span><b>미확인</b><em className="board__blink">접근</em></div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Layout description="철도로 이어진 이면세계의 설정집">
      <main className="home">
        <header className="home__hero">
          <div>
            <h1>이면철도</h1>
            <p>열차는 안전하다. 그러나 열차에서 내린 뒤의 세계는 그렇지 않을 수 있다.</p>
          </div>
          <DepartureBoard />
        </header>
        <Link to="/wiki" className="home__net"><b>이면세계의 인터넷에 접속하기</b><span>그곳 사람들이 쓰는 위키, 열차 정보, 게시판, 역 카메라</span></Link>
        <nav className="home__cards" aria-label="설정집">
          {CARDS.map(({to, icon: Icon, hue, title, text}) => (
            <Link key={to} to={to} className="home__card">
              <h2><span className={`chip chip--${hue}`}><Icon size={18} aria-hidden /></span>{title}</h2>
              <p>{text}</p>
            </Link>
          ))}
        </nav>
      </main>
    </Layout>
  );
}
