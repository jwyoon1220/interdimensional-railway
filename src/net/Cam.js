// 레벨 사진을 살아 있는 카메라 화면처럼 그리는 WebGL 셰이더. WebGL이 없으면 사진만 보여 준다.
import React, {useEffect, useRef, useState} from 'react';

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D img;uniform float t,ride,ratio;uniform vec2 mouse;uniform vec4 fx;uniform float warp;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fog(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
void main(){
  vec2 u=(v-.5)*.94+.5+mouse*.018+vec2(sin(t*.11),cos(t*.09))*.006;
  if(ride>0.){vec2 c=v-.5;float r=length(c*vec2(ratio,1.));float a=atan(c.y,c.x*ratio);
    float z=.32/(r+.04)+t*7.;float ring=smoothstep(.86,1.,fract(z*.35))*smoothstep(.02,.3,r);
    float rib=.5+.5*sin(a*16.)*sin(z*3.);vec3 k=vec3(.05,.06,.075)*rib*r*3.+vec3(1.,.83,.55)*ring*r*1.7;
    float g=h(v*vec2(913.,517.)+t)*.05;gl_FragColor=vec4(k+g,1.);return;}
  float low=smoothstep(.62,.1,v.y);
  u.x+=fx.y*low*sin(v.y*70.+t*1.7)*.004;u.y+=fx.y*low*sin(v.x*28.+t*1.3)*.003;
  if(warp>0.){float s=fog(v*2.+t*.05);u+=warp*(s-.47)*.16;}
  vec3 c=texture2D(img,vec2(u.x,1.-u.y)).rgb;
  if(warp>0.)c=mix(c,texture2D(img,vec2(1.-u.x,1.-u.y-.03)).rgb,warp*.45*smoothstep(.45,.6,n(v*3.+t*.12)));
  float f=fog(vec2(v.x*2.4-t*.045,v.y*3.+t*.015));c=mix(c,vec3(.84,.87,.89),fx.x*smoothstep(.3,.85,f)*(1.-v.y*.35));
  for(int i=0;i<3;i++){float k=float(i)+1.;vec2 q=vec2(v.x*ratio*9.*k+sin(t*.6+k)*.6,v.y*9.*k+t*(.7+k*.35));vec2 id=floor(q);
    vec2 o=fract(q)-.5-(vec2(h(id),h(id+7.))-.5)*.7;c+=fx.z*smoothstep(.06,.0,length(o))*step(.72,h(id+3.))*.8;}
  c*=1.-fx.w*step(.93,n(vec2(floor(t*11.),3.)))*.55;
  c+=(h(v*vec2(1031.,787.)+fract(t))-.5)*.075;c*=.965+.035*sin(v.y*640.);
  c*=1.-.45*pow(length(v-.5)*1.25,2.4);gl_FragColor=vec4(c,1.);}`;
// 안개, 물결, 눈, 깜박임, 공간 일그러짐
const FX = {7: [0.06, 1, 0, 0, 0], 12: [0.1, 0, 0.05, 0, 0], 23: [0, 0, 0, 0.8, 0], 48: [0.1, 1.2, 0, 0, 0], 59: [0.4, 0, 0, 0, 0], 80: [0.5, 0, 0, 0, 0],
  128: [0.35, 0, 0, 0.3, 0], 208: [0.4, 1.4, 0, 0.3, 0], 241: [0, 0.7, 0, 1, 0], 306: [1, 0, 0, 0, 0], 404: [0.45, 0, 0, 0, 0.18], 419: [0.15, 0, 1, 0, 0],
  512: [0.3, 0, 0, 0, 1], 601: [0.6, 0, 0.12, 0, 0], 999: [0.15, 1, 0, 0.5, 0], 0: [0, 0, 0, 0.6, 0]};

export default function Cam({no, shot = 1, ride = false, className = ''}) {
  const ref = useRef(null);
  const [plain, setPlain] = useState(false);
  const src = `/img/levels/${no}/${shot}.webp`;
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', {antialias: false, powerPreference: 'low-power'});
    if (!gl) { setPlain(true); return undefined; }
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setPlain(true); return undefined; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const at = (name) => gl.getUniformLocation(program, name);
    const u = {t: at('t'), ride: at('ride'), ratio: at('ratio'), mouse: at('mouse'), fx: at('fx'), warp: at('warp')};
    const fx = FX[no] ?? [0.05, 0, 0, 0, 0];
    gl.uniform4f(u.fx, fx[0], fx[1], fx[2], fx[3]); gl.uniform1f(u.warp, fx[4]);
    let frame; let live = true; let ready = ride; let visible = true;
    const mouse = [0, 0]; const aim = [0, 0];
    const image = new Image();
    image.onload = () => {
      if (!live) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      ready = true; draw(performance.now());
    };
    image.src = src;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    function draw(ms) {
      cancelAnimationFrame(frame);
      if (!live) return;
      if (ready && visible) {
        const w = Math.min(1280, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)));
        const height = Math.round((w * canvas.clientHeight) / (canvas.clientWidth || 1));
        if (w && (canvas.width !== w || canvas.height !== height)) { canvas.width = w; canvas.height = height; gl.viewport(0, 0, w, height); }
        for (const i of [0, 1]) mouse[i] += (aim[i] - mouse[i]) * 0.06;
        gl.uniform1f(u.t, still ? 4 : (ms - start) / 1000); gl.uniform1f(u.ride, ride && !still ? 1 : 0);
        gl.uniform1f(u.ratio, canvas.width / canvas.height); gl.uniform2f(u.mouse, mouse[0], mouse[1]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!still) frame = requestAnimationFrame(draw);
    }
    if (ride) draw(start);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(canvas);
    const move = (e) => { aim[0] = e.clientX / innerWidth - 0.5; aim[1] = 0.5 - e.clientY / innerHeight; };
    window.addEventListener('pointermove', move, {passive: true});
    return () => {
      live = false; cancelAnimationFrame(frame); seen.disconnect(); window.removeEventListener('pointermove', move);
    };
  }, [src, no, ride]);
  return plain ? <img className={`n-cam ${className}`} src={src} alt="" /> : <canvas key={`${src}${ride}`} ref={ref} className={`n-cam ${className}`} role="img" aria-label={`레벨 ${no} 카메라 화면`} />;
}
