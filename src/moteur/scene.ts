/** Rendu 3D maison en WebGL2 : quelques Ko, aucune bibliothèque. Ne dessine que lorsqu'il y a quelque chose à changer. */
import { mailler, PAS, TEINTES, type Piece, type Teinte } from './geo';
import { MODELES } from './meubles';

export interface Objet { cle: string; modele: string; x: number; z: number; ry?: number; }
export interface Piece3D { l: number; p: number; tapis?: { x: number; z: number; l: number; p: number }[]; cloisons?: { x: number; z: number; l: number; ry: number }[]; murs?: boolean; }
export type Palette = Partial<Record<Teinte, string>>;

export const PALETTE: Record<Teinte, string> = { bois: '#d2a877', clair: '#f5f5f8', sombre: '#3a3b45', metal: '#a9adbd', tissu: '#69b4de', assise: '#ec6031', noir: '#24262f', plante: '#4f9a69', pot: '#f3efe8', sol: '#f2f5f8', tapis: '#c0def0', mur: '#ffffff', ecran: '#dfe6ff' };

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float t;
uniform mat4 vp, lvp; uniform vec4 m; uniform vec2 e; uniform vec3 pal[${TEINTES.length}];
out vec3 N, C; out vec4 L;
void main(){ vec3 q=p*e.y; vec3 w=vec3(q.x*m.z+q.z*m.w+m.x, q.y+e.x, -q.x*m.w+q.z*m.z+m.y);
N=vec3(n.x*m.z+n.z*m.w,n.y,-n.x*m.w+n.z*m.z); C=pal[int(t+.5)]; L=lvp*vec4(w+N*.012,1.); gl_Position=vp*vec4(w,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 N, C; in vec4 L; uniform sampler2DShadow sh; uniform vec3 dir; uniform float a, vif; out vec4 o;
void main(){ vec3 n=normalize(N); vec3 s=L.xyz*.5+.5; float k=0.; float u=1.1/2048.;
for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) k+=texture(sh,vec3(s.xy+vec2(i,j)*u,s.z-.0012)); k/=9.;
float d=max(dot(n,dir),0.)*k; vec3 amb=mix(vec3(.57,.61,.70),vec3(.75,.79,.85),n.y*.5+.5);
vec3 c=C*(amb+vec3(.36,.335,.28)*d); c=mix(c,vec3(.16,.65,.88),vif); o=vec4(c*a,a); }`;
const VO = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 lvp; uniform vec4 m; uniform vec2 e;
void main(){ vec3 q=p*e.y; gl_Position=lvp*vec4(q.x*m.z+q.z*m.w+m.x,q.y+e.x,-q.x*m.w+q.z*m.z+m.y,1.); }`;
const FO = `#version 300 es
void main(){}`;

type M4 = Float32Array;
/** Projection orthographique d'une caméra tournant autour de c. Renvoie la matrice et ses axes. */
function camera(yaw: number, pitch: number, c: number[], ex: number, ey: number, prof: number): { m: M4; d: number[]; r: number[]; h: number[] } {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const r = [cy, 0, -sy], d = [sy * cp, sp, cy * cp], h = [-sy * sp, cp, -cy * sp];
  const dot = (a: number[]) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
  return { d, r, h, m: new Float32Array([r[0] / ex, h[0] / ey, -d[0] / prof, 0, r[1] / ex, h[1] / ey, -d[1] / prof, 0, r[2] / ex, h[2] / ey, -d[2] / prof, 0, -dot(r) / ex, -dot(h) / ey, dot(d) / prof, 1]) };
}
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

const MUR = 2.4;

interface Tampon { vao: WebGLVertexArrayObject; n: number; vaoV: WebGLVertexArrayObject; nV: number; bufs: WebGLBuffer[]; min: number[]; max: number[]; }
interface Pose { o: Objet; x: number; z: number; a: number; y: number; e: number; t0: number; de: [number, number, number] | null; }

export interface Options { fondHaut?: number; marge?: number; yaw?: number; pitch?: number; statique?: boolean; }

export class Scene {
  private gl: WebGL2RenderingContext;
  private pr: WebGLProgram; private po: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private uo: Record<string, WebGLUniformLocation | null> = {};
  private cache = new Map<string, Tampon>();
  private poses = new Map<string, Pose>();
  private decor: { sol?: Tampon; murs: { t: Tampon; n: [number, number] }[]; vitres?: Tampon } = { murs: [] };
  private fbo: WebGLFramebuffer; private tex: WebGLTexture;
  private pal = new Float32Array(TEINTES.length * 3);
  private piece: Piece3D = { l: 4, p: 4 };
  private hauteur = 1.4;
  private boucle = 0; private ombre = true; private ech = 0;
  yaw: number; pitch: number; private yawC: number; private pitchC: number;
  vif: string | null = null;
  calme = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  onVue?: () => void;

  constructor(public canvas: HTMLCanvasElement, private opt: Options = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    if (opt.statique) this.calme = true;
    this.yaw = this.yawC = opt.yaw ?? 0.62; this.pitch = this.pitchC = opt.pitch ?? 0.62;
    this.pr = this.programme(VS, FS); this.po = this.programme(VO, FO);
    for (const k of ['vp', 'lvp', 'm', 'e', 'pal', 'sh', 'dir', 'a', 'vif']) this.u[k] = gl.getUniformLocation(this.pr, k);
    for (const k of ['lvp', 'm', 'e']) this.uo[k] = gl.getUniformLocation(this.po, k);
    this.tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fbo = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tex, 0);
    gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.DEPTH_TEST);
    this.palette({});
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => this.demander()).observe(canvas);
  }

  private programme(v: string, f: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
    return p;
  }

  private tampon(ps: Piece[]): Tampon {
    const gl = this.gl, { plein, verre } = mailler(ps), bufs: WebGLBuffer[] = [];
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    const faire = (d: Float32Array) => {
      for (let i = 0; i < d.length; i += PAS) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], d[i + k]); max[k] = Math.max(max[k], d[i + k]); }
      const vao = gl.createVertexArray()!, b = gl.createBuffer()!; bufs.push(b);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, PAS * 4, o); });
      gl.bindVertexArray(null);
      return vao;
    };
    return { vao: faire(plein), n: plein.length / PAS, vaoV: faire(verre), nV: verre.length / PAS, bufs, min, max };
  }
  private jeter(t?: Tampon) { if (t) { t.bufs.forEach((b) => this.gl.deleteBuffer(b)); this.gl.deleteVertexArray(t.vao); this.gl.deleteVertexArray(t.vaoV); } }
  private modele(id: string): Tampon {
    let t = this.cache.get(id);
    if (!t) { const f = MODELES[id]; if (!f) throw new Error(`Modèle ${id} manquant`); t = this.tampon(f()); this.cache.set(id, t); }
    return t;
  }

  boite(id: string): [number[], number[]] { const t = this.modele(id); return [t.min, t.max]; }

  palette(p: Palette) {
    TEINTES.forEach((t, i) => this.pal.set(hex(p[t] ?? PALETTE[t]), i * 3));
    this.demander();
  }

  salle(s: Piece3D) {
    this.piece = s;
    this.jeter(this.decor.sol); this.jeter(this.decor.vitres); this.decor.murs.forEach((m) => this.jeter(m.t));
    const H = MUR, e = 0.1, { l, p } = s;
    const sol: Piece[] = [{ x: l / 2, z: p / 2, l: l + e * 2, p: p + e * 2, h: 0.12, y: -0.12, r: s.murs ? 0.02 : 0.25, t: 'sol' }];
    for (const t of s.tapis ?? []) sol.push({ x: t.x, z: t.z, l: t.l, p: t.p, h: 0.012, r: 0.12, t: 'tapis' });
    this.decor = { sol: this.tampon(sol), murs: [] };
    if (s.murs) this.decor.murs = ([
      [{ x: l / 2, z: -e / 2, l: l + e * 2, p: e, h: H, t: 'mur' }, [0, -1]],
      [{ x: l / 2, z: p + e / 2, l: l + e * 2, p: e, h: H, t: 'mur' }, [0, 1]],
      [{ x: -e / 2, z: p / 2, l: e, p, h: H, t: 'mur' }, [-1, 0]],
      [{ x: l + e / 2, z: p / 2, l: e, p, h: H, t: 'mur' }, [1, 0]],
    ] as [Piece, [number, number]][]).map(([q, n]) => ({ t: this.tampon([q]), n }));
    const v: Piece[] = [];
    for (const c of s.cloisons ?? []) {
      v.push({ x: c.x, z: c.z, l: c.l, p: 0.02, h: 2.1, ry: c.ry, t: 'tapis', verre: true });
      v.push({ x: c.x, z: c.z, l: c.l, p: 0.045, h: 0.05, ry: c.ry, t: 'noir' }, { x: c.x, z: c.z, l: c.l, p: 0.045, h: 0.05, y: 2.1, ry: c.ry, t: 'noir' });
      for (const s2 of [-1, 1]) { const a = c.ry * Math.PI / 180; v.push({ x: c.x + s2 * Math.cos(a) * c.l / 2, z: c.z - s2 * Math.sin(a) * c.l / 2, l: 0.045, p: 0.045, h: 2.15, t: 'noir' }); }
    }
    if (v.length) this.decor.vitres = this.tampon(v);
    this.demander(true);
  }

  objets(liste: Objet[]) {
    const t = performance.now(), vus = new Set<string>(); let i = 0;
    for (const o of liste) {
      vus.add(o.cle); this.modele(o.modele);
      const p = this.poses.get(o.cle);
      if (p && p.o.modele === o.modele) {
        if (p.o.x !== o.x || p.o.z !== o.z || p.o.ry !== o.ry) { p.de = [p.x, p.z, p.a]; p.t0 = t; }
        p.o = o;
      } else {
        this.poses.set(o.cle, { o, x: o.x, z: o.z, a: o.ry ?? 0, y: 0, e: 0, t0: t + Math.min(i * 16, 700), de: null }); i++;
      }
    }
    for (const k of [...this.poses.keys()]) if (!vus.has(k)) this.poses.delete(k);
    this.hauteur = this.piece.murs ? 1.5 : Math.max(...liste.map((o) => this.modele(o.modele).max[1]), 0.4);
    this.demander(true);
  }

  /** Remet la caméra d'un coup, sans transition. */
  poser(yaw: number, pitch: number) { this.yaw = this.yawC = yaw; this.pitch = this.pitchC = pitch; this.demander(); }

  demander(ombre = false) {
    if (ombre) this.ombre = true;
    if (!this.boucle) this.boucle = requestAnimationFrame((t) => { this.boucle = 0; this.image(t); });
  }

  private bouger(t: number): boolean {
    let actif = false;
    for (const p of this.poses.values()) {
      const k = this.calme ? 1 : Math.min(1, Math.max(0, (t - p.t0) / 620)), s = 1 - (1 - k) ** 4;
      if (p.de) {
        const [x, z, a] = p.de; let da = ((p.o.ry ?? 0) - a) % 360; if (da > 180) da -= 360; if (da < -180) da += 360;
        p.x = x + (p.o.x - x) * s; p.z = z + (p.o.z - z) * s; p.a = a + da * s; p.y = Math.sin(k * Math.PI) * 0.25; p.e = 1;
      } else { p.x = p.o.x; p.z = p.o.z; p.a = p.o.ry ?? 0; p.y = (1 - s) * 1.6; p.e = 0.6 + 0.4 * s; if (k === 0) p.e = 0; }
      if (k < 1) { actif = true; this.ombre = true; }
    }
    return actif;
  }

  private regler(u: Record<string, WebGLUniformLocation | null>, x: number, z: number, a: number, y: number, e: number) {
    const r = a * Math.PI / 180;
    this.gl.uniform4f(u.m, x, z, Math.cos(r), Math.sin(r)); this.gl.uniform2f(u.e, y, e);
  }

  /** Dessine une image tout de suite. */
  image(t = performance.now()) {
    const gl = this.gl, c = this.canvas, dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
    const W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr);
    if (!W || !H) return;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const actif = this.bouger(t), f = this.calme ? 1 : 0.16;
    this.yawC += (this.yaw - this.yawC) * f; this.pitchC += (this.pitch - this.pitchC) * f;
    const tourne = Math.abs(this.yaw - this.yawC) + Math.abs(this.pitch - this.pitchC) > 0.0008;
    if (!tourne) { this.yawC = this.yaw; this.pitchC = this.pitch; }
    const { l, p } = this.piece, ctr = [l / 2, this.hauteur * 0.38, p / 2];
    // Cadrage : la pièce entière tient dans la vue, quel que soit l'angle.
    const base = camera(this.yawC, this.pitchC, ctr, 1, 1, 1); const bx = [1e9, -1e9], by = [1e9, -1e9];
    for (const x of [0, l]) for (const z of [0, p]) {
      // Au coin le plus proche, les murs sont effacés : seul le mobilier compte.
      const proche = (x ? 1 : -1) * base.d[0] > 0 && (z ? 1 : -1) * base.d[2] > 0, haut = this.piece.murs && !proche ? MUR : this.hauteur;
      for (const y of [-0.12, haut]) {
        const v = [x - ctr[0], y - ctr[1], z - ctr[2]], u = v[0] * base.r[0] + v[2] * base.r[2], w = v[0] * base.h[0] + v[1] * base.h[1] + v[2] * base.h[2];
        bx[0] = Math.min(bx[0], u); bx[1] = Math.max(bx[1], u); by[0] = Math.min(by[0], w); by[1] = Math.max(by[1], w);
      }
    }
    const ex = (bx[1] - bx[0]) / 2, ey = (by[1] - by[0]) / 2, mx = (bx[0] + bx[1]) / 2, my = (by[0] + by[1]) / 2;
    for (let i = 0; i < 3; i++) ctr[i] += base.r[i] * mx + base.h[i] * my;
    const m = this.opt.marge ?? 1.08, cible = Math.max(ey * m, (ex * m * H) / W);
    this.ech = !this.ech || this.calme || Math.abs(cible - this.ech) < 0.004 ? cible : this.ech + (cible - this.ech) * 0.18;
    const zoome = this.ech !== cible, prof = l + p + 8;
    const cam = camera(this.yawC, this.pitchC, ctr, (this.ech * W) / H, this.ech, prof); this.cam = { ...cam, ctr, ex: (this.ech * W) / H, ey: this.ech };
    const R = Math.hypot(l, p) / 2 + 1.2, lum = camera(-0.72, 0.96, [l / 2, 0.4, p / 2], R, R, R * 2 + 4);

    if (this.ombre) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.po);
      gl.uniformMatrix4fv(this.uo.lvp, false, lum.m); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      for (const q of this.poses.values()) { if (!q.e) continue; const b = this.modele(q.o.modele); this.regler(this.uo, q.x, q.z, q.a, q.y, q.e); gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.ombre = false;
    }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.pr); gl.uniformMatrix4fv(this.u.vp, false, cam.m); gl.uniformMatrix4fv(this.u.lvp, false, lum.m);
    gl.uniform3fv(this.u.pal, this.pal); gl.uniform3fv(this.u.dir, lum.d); gl.uniform1f(this.u.a, 1); gl.uniform1f(this.u.vif, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(this.u.sh, 0);
    const trace = (b: Tampon | undefined, v = false) => { if (!b) return; const n = v ? b.nV : b.n; if (n) { gl.bindVertexArray(v ? b.vaoV : b.vao); gl.drawArrays(gl.TRIANGLES, 0, n); } };
    this.regler(this.u, 0, 0, 0, 0, 1); trace(this.decor.sol);
    // Les murs tournés vers la caméra s'effacent pour laisser voir l'intérieur.
    for (const w of this.decor.murs) if (w.n[0] * cam.d[0] + w.n[1] * cam.d[2] < 0.02 && this.pitchC < 1.45) trace(w.t);
    trace(this.decor.vitres);
    for (const q of this.poses.values()) { if (!q.e) continue; this.regler(this.u, q.x, q.z, q.a, q.y, q.e); gl.uniform1f(this.u.vif, this.vif === q.o.cle ? 0.45 : 0); trace(this.modele(q.o.modele)); }
    gl.uniform1f(this.u.vif, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.uniform1f(this.u.a, 0.34);
    for (const q of this.poses.values()) { this.regler(this.u, q.x, q.z, q.a, q.y, q.e); trace(this.modele(q.o.modele), true); }
    this.regler(this.u, 0, 0, 0, 0, 1); gl.uniform1f(this.u.a, 0.2); trace(this.decor.vitres, true);
    gl.depthMask(true); gl.disable(gl.BLEND);
    this.onVue?.();
    if (actif || tourne || zoome) this.demander();
  }

  private cam?: { d: number[]; r: number[]; h: number[]; ctr: number[]; ex: number; ey: number };

  /** Position à l'écran (en px CSS) d'un point de la pièce. */
  ecran(x: number, y: number, z: number): [number, number] {
    const k = this.cam; if (!k) return [0, 0];
    const v = [x - k.ctr[0], y - k.ctr[1], z - k.ctr[2]], d = (a: number[]) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    return [(d(k.r) / k.ex * 0.5 + 0.5) * this.canvas.clientWidth, (0.5 - d(k.h) / k.ey * 0.5) * this.canvas.clientHeight];
  }

  /** Meuble visé par le pointeur, coordonnées relatives au canvas. */
  viser(px: number, py: number): Objet | null {
    const k = this.cam; if (!k) return null;
    const a = (px / this.canvas.clientWidth * 2 - 1) * k.ex, b = (1 - py / this.canvas.clientHeight * 2) * k.ey;
    const o = [0, 1, 2].map((i) => k.ctr[i] + k.r[i] * a + k.h[i] * b + k.d[i] * 100), dir = k.d.map((v) => -v);
    let mieux: Objet | null = null, dist = Infinity;
    for (const q of this.poses.values()) {
      const m = this.modele(q.o.modele), r = q.a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      const loc = (x: number, y: number, z: number) => [x * c - z * s, y, x * s + z * c];
      const O = loc(o[0] - q.x, o[1], o[2] - q.z), D = loc(dir[0], dir[1], dir[2]);
      let t0 = -Infinity, t1 = Infinity;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(D[i]) < 1e-6) { if (O[i] < m.min[i] || O[i] > m.max[i]) { t0 = 1; t1 = 0; } continue; }
        const u = (m.min[i] - O[i]) / D[i], v = (m.max[i] - O[i]) / D[i];
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      }
      if (t0 <= t1 && t0 < dist) { dist = t0; mieux = q.o; }
    }
    return mieux;
  }

  /** Faire tourner à la souris, au doigt (sans bloquer le défilement) et au clavier. */
  manipuler(clic?: (o: Objet | null) => void) {
    const c = this.canvas; let x = 0, y = 0, actif = false, parcouru = 0;
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', (e) => { actif = true; parcouru = 0; x = e.clientX; y = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!actif) return;
      const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; parcouru += Math.abs(dx) + Math.abs(dy);
      if (this.pitch > 1.5) return;
      this.yaw -= dx * 0.008; if (e.pointerType === 'mouse') this.pitch = Math.min(1.35, Math.max(0.2, this.pitch + dy * 0.006));
      this.demander();
    });
    const fin = (e: PointerEvent) => {
      if (!actif) return; actif = false;
      if (e.type === 'pointerup' && parcouru < 6 && clic) { const r = c.getBoundingClientRect(); clic(this.viser(e.clientX - r.left, e.clientY - r.top)); }
    };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('keydown', (e) => {
      const d = ({ ArrowLeft: 0.25, ArrowRight: -0.25 } as Record<string, number>)[e.key]; if (!d || this.pitch > 1.5) return;
      e.preventDefault(); this.yaw += d; this.demander();
    });
  }
}
