// 각주 번호에 마우스를 올리거나 초점을 두면 각주 내용(이미지 포함)을 작은 창으로 보여 준다.
// 터치 화면에서는 번호를 누르면 창이 뜬다.
const REF = 'a[data-footnote-ref]';
let box;
let current;
let timer;

function hide() {
  clearTimeout(timer);
  box?.remove();
  box = undefined;
  current = undefined;
}

function hideSoon() {
  clearTimeout(timer);
  timer = setTimeout(hide, 150);
}

function show(ref) {
  clearTimeout(timer);
  if (current === ref) return;
  hide();
  const note = document.getElementById(decodeURIComponent(ref.hash.slice(1)));
  if (!note) return;
  current = ref;
  box = document.createElement('div');
  box.className = 'footnote-popup markdown';
  box.setAttribute('role', 'tooltip');
  for (const child of note.childNodes) box.append(child.cloneNode(true));
  box.querySelectorAll('[data-footnote-backref]').forEach((el) => el.remove());
  box.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  box.addEventListener('mouseenter', () => clearTimeout(timer));
  box.addEventListener('mouseleave', hideSoon);
  document.body.append(box);
  place();
  box.querySelectorAll('img').forEach((img) => img.addEventListener('load', place));
}

function place() {
  if (!box) return;
  const r = current.getBoundingClientRect();
  const left = Math.min(Math.max(12, r.left - 24), document.documentElement.clientWidth - box.offsetWidth - 12);
  const below = r.bottom + 8;
  const top = below + box.offsetHeight > window.innerHeight && r.top > box.offsetHeight + 8 ? r.top - box.offsetHeight - 8 : below;
  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
}

if (typeof document !== 'undefined') {
  const refOf = (e) => e.target.closest?.(REF);
  document.addEventListener('mouseover', (e) => refOf(e) && show(refOf(e)));
  document.addEventListener('mouseout', (e) => refOf(e) && hideSoon());
  document.addEventListener('focusin', (e) => refOf(e) && show(refOf(e)));
  document.addEventListener('focusout', (e) => refOf(e) && hideSoon());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
  document.addEventListener('scroll', hide, {passive: true});
  document.addEventListener('click', (e) => {
    const ref = refOf(e);
    if (ref && window.matchMedia('(hover: none)').matches) {
      e.preventDefault();
      show(ref);
    } else if (box && !box.contains(e.target)) hide();
  }, true);
}

export function onRouteUpdate() {
  if (typeof document !== 'undefined') hide();
}
