// Mesin 3D kecil berbasis WebGL2, tanpa pustaka luar.
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

const R = (() => {
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl2', { antialias: true, stencil: true, alpha: false });
  if (!gl) return null;

  const LIGHT = V.norm([-0.45, 1, 0.65]);

  function prog(vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  }

  const main = prog(`
    in vec3 aP; in vec3 aN; uniform mat4 uVP, uM; uniform float uTaper, uShadow; uniform vec3 uL;
    out vec3 vN, vW;
    void main(){
      vec3 p=aP; p.xz*=mix(1.,uTaper,clamp(p.y,0.,1.)*step(-.5,uTaper));
      vec4 w=uM*vec4(p,1.);
      vN=uM[0].xyz*aN.x/dot(uM[0].xyz,uM[0].xyz)+uM[1].xyz*aN.y/dot(uM[1].xyz,uM[1].xyz)+uM[2].xyz*aN.z/dot(uM[2].xyz,uM[2].xyz);
      if(uShadow>.5){ w.xyz-=uL*(max(w.y,0.)/uL.y); w.y=.012; }
      vW=w.xyz; gl_Position=uVP*w;
    }`, `
    in vec3 vN, vW; uniform vec3 uC,uRim,uCam,uL,uKey,uAmb,uFog,uFloorA,uFloorB; uniform float uShadow,uE,uA,uDim,uFlash,uFloor,uT; out vec4 o;
    float h21(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){
      if(uShadow>.5){ o=vec4(0.,0.,.03,.42); return; }
      if(uE>.5){ o=vec4(uC*uA,uA); return; }
      vec3 N=normalize(vN), E=normalize(uCam-vW); vec3 c=uC;
      if(uFloor>.5){
        float rad=length(vW.xz-vec2(0.,0.)); vec2 g=vW.xz*vec2(1.,1.); g.x+=step(1.,mod(g.y,2.))*.5;
        vec2 f=fract(g); float fw=.02+length(vW-uCam)*.0022;
        float line=smoothstep(0.,fw,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
        float n=h21(floor(g));
        vec3 stone=mix(uFloorA,uFloorB,.25+.5*n)*mix(.5,1.,line);
        float an=atan(vW.z,vW.x); 
        float ring=smoothstep(fw,0.,abs(rad-5.4)-.07)+smoothstep(fw,0.,abs(rad-5.05)-.02);
        float pet=smoothstep(fw,0.,abs(rad-(2.2+.55*abs(sin(an*4.))))-.03)+smoothstep(fw,0.,abs(rad-1.1)-.03);
        c=mix(stone,uKey*.75,clamp(ring+pet,0.,1.)*.55*smoothstep(7.,5.,rad));
        c*=mix(1.,.62,smoothstep(5.,14.,rad));
      }
      float d=dot(N,uL); float k=smoothstep(-.12,.55,d);
      vec3 col=c*(uAmb*(.62+.38*N.y)+uKey*k);
      float sp=pow(max(dot(N,normalize(uL+E)),0.),38.); col+=uKey*sp*.16*(1.-uFloor);
      float rim=pow(1.-max(dot(N,E),0.),2.6)*(1.-uFloor); col+=uRim*rim;
      float fog=smoothstep(9.,34.,length(vW-uCam)); col=mix(col,uFog,fog*.85);
      col*=1.-uDim; col=mix(col,vec3(1.),uFlash);
      o=vec4(pow(col,vec3(.92)),1.);
    }`);

  const sky = prog(`in vec3 aP; out vec2 v; void main(){ v=aP.xy; gl_Position=vec4(aP.xy,.9999,1.); }`, `
    in vec2 v; uniform vec3 uF,uR,uU,uTop,uMid,uFog,uSun; uniform vec2 uS,uShift; uniform float uDim,uStars,uT; out vec4 o;
    float h21(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){
      vec2 q=v+uShift; vec3 r=normalize(uF+uR*q.x*uS.x+uU*q.y*uS.y);
      float y=r.y; vec3 c=mix(uFog,uMid,smoothstep(-.02,.22,y)); c=mix(c,uTop,smoothstep(.16,.62,y));
      vec3 sd=normalize(vec3(.34,.2,-1.)); float s=dot(r,sd);
      c=mix(c,uSun,smoothstep(.9958,.9963,s)); c+=uSun*pow(max(s,0.),40.)*.35;
      float az=atan(r.x,-r.z);
      vec2 g=floor(vec2(az,y)*90.); float st=step(.985,h21(g))*smoothstep(.12,.4,y); 
      vec2 fp=fract(vec2(az,y)*90.)-.5; c+=uStars*st*smoothstep(.2,.0,length(fp))*(.6+.4*sin(uT*2.+g.x));
      float vol=max(0.,.27-abs(az+.42)*.62); vol=min(vol,.215+.008*sin(az*90.));
      float m1=max(.055+.03*sin(az*5.+1.)+.012*sin(az*17.),vol);
      c=mix(mix(uFog,uTop,.45),c,smoothstep(0.,.004,y-m1));
      float m2=.03+.02*sin(az*8.+4.)+.006*sin(az*31.);
      c=mix(mix(uFog,uTop,.72),c,smoothstep(0.,.004,y-m2));
      o=vec4(c*(1.-uDim),1.);
    }`);

  const pts = prog(`in vec4 aP; in vec4 aN; uniform mat4 uVP; uniform float uH; out vec4 c;
    void main(){ gl_Position=uVP*vec4(aP.xyz,1.); gl_PointSize=clamp(aP.w*uH/gl_Position.w,1.,220.); c=aN; }`,
    `in vec4 c; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.0,d); a*=a; o=vec4((c.rgb+a*.5)*a*c.a,1.); }`);

  // --- bentuk dasar ---
  function mesh(p, n, idx) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [p, n].forEach((d, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { vao, n: idx.length };
  }
  function grid(nu, nv, f) {
    const p = [], n = [], ix = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [a, b] = f(i / nu, j / nv); p.push(...a); n.push(...b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    return mesh(p, n, ix);
  }
  const TAU = Math.PI * 2;
  const sphere = grid(22, 14, (u, v) => { const t = v * Math.PI, a = u * TAU, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; return [d, d]; });
  const cyl = grid(18, 3, (u, v) => {
    const a = u * TAU, x = Math.cos(a), z = Math.sin(a);
    return [[[0, 0, 0], [x, 0, z], [x, 1, z], [0, 1, 0]][Math.round(v * 3)], [x, 0.001, z]];
  });
  const torus = grid(48, 8, (u, v) => { const a = u * TAU, b = v * TAU, n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; return [[Math.cos(a) + n[0] * .06, n[1] * .06, Math.sin(a) + n[2] * .06], n]; });
  const box = (() => {
    const p = [], n = [], ix = [];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const b = p.length / 3, u = (ax + 1) % 3, w = (ax + 2) % 3;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = [0, 0, 0], m = [0, 0, 0]; q[ax] = s / 2; q[u] = i / 2; q[w] = j / 2; m[ax] = s; p.push(...q); n.push(...m); }
      ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    return mesh(p, n, ix);
  })();
  const M = { sphere, cyl, box, torus };

  const pvao = gl.createVertexArray(), pbuf = gl.createBuffer(), PMAX = 900, pdata = new Float32Array(PMAX * 8);
  gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, pdata.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
  const tri = mesh([-1, -1, 0, 3, -1, 0, -1, 3, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]);

  // --- matriks ---
  const basis = (x, y, z, p) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...p, 1]);
  function mm(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }

  // --- pembuat benda ---
  const ell = (p, x, y, z, c, o) => ({ m: M.sphere, M: basis(x, y, z, p), c, t: 1, ...o });
  const ball = (p, r, c, o) => ell(p, [r, 0, 0], [0, r, 0], [0, 0, r], c, o);
  function seg(a, b, r1, r2, c, o) {
    const y = V.sub(b, a), n = V.norm(y), h = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = V.norm(V.cross(h, n)), z = V.cross(x, n);
    return { m: M.cyl, M: basis(V.mul(x, r1), y, V.mul(z, r1), a), c, t: r2 / r1, ...o };
  }
  const cube = (p, s, c, rot = 0, o) => { const k = Math.cos(rot), q = Math.sin(rot); return { m: M.box, M: basis([k * s[0], q * s[0], 0], [-q * s[1], k * s[1], 0], [0, 0, s[2]], p), c, t: 1, ...o }; };
  const ring = (p, r, axis, c, o) => {
    const y = V.norm(axis), h = Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = V.norm(V.cross(h, y)), z = V.cross(x, y);
    return { m: M.torus, M: basis(V.mul(x, r), V.mul(y, r), V.mul(z, r), p), c, t: 1, ...o };
  };

  const cam = { pos: [0, 1.3, 5], look: [0, .9, 0], fov: 36, shift: [0, 0] };
  let VP = null, W = 0, H = 0;
  function resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    W = canvas.width; H = canvas.height;
  }
  const project = p => {
    if (!VP) return [0, 0];
    const f = i => VP[i] * p[0] + VP[4 + i] * p[1] + VP[8 + i] * p[2] + VP[12 + i], w = f(3);
    return [(f(0) / w * .5 + .5) * canvas.clientWidth, (.5 - f(1) / w * .5) * canvas.clientHeight];
  };

  // scene: {stage, solids:[], casters:[], glows:[], parts:[], dim, t}
  function draw(s) {
    resize();
    const st = s.stage, asp = W / H, ty = Math.tan(cam.fov * Math.PI / 360), tx = ty * asp, n = .1, f = 80;
    const F = V.norm(V.sub(cam.look, cam.pos)), Rt = V.norm(V.cross(F, [0, 1, 0])), U = V.cross(Rt, F);
    const P = new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, cam.shift[0], cam.shift[1], (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    const Vw = new Float32Array([Rt[0], U[0], -F[0], 0, Rt[1], U[1], -F[1], 0, Rt[2], U[2], -F[2], 0, -V.dot(Rt, cam.pos), -V.dot(U, cam.pos), V.dot(F, cam.pos), 1]);
    VP = mm(P, Vw);
    gl.viewport(0, 0, W, H); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);

    let u = sky.u; gl.useProgram(sky.p); gl.disable(gl.DEPTH_TEST);
    gl.uniform3fv(u.uF, F); gl.uniform3fv(u.uR, Rt); gl.uniform3fv(u.uU, U); gl.uniform2f(u.uS, tx, ty); gl.uniform2f(u.uShift, cam.shift[0], cam.shift[1]);
    gl.uniform3fv(u.uTop, st.top); gl.uniform3fv(u.uMid, st.mid); gl.uniform3fv(u.uFog, st.fog); gl.uniform3fv(u.uSun, st.sun);
    gl.uniform1f(u.uDim, s.dim); gl.uniform1f(u.uStars, st.stars); gl.uniform1f(u.uT, s.t);
    gl.bindVertexArray(tri.vao); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0);

    gl.enable(gl.DEPTH_TEST); u = main.u; gl.useProgram(main.p);
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uCam, cam.pos); gl.uniform3fv(u.uL, LIGHT);
    gl.uniform3fv(u.uKey, st.key); gl.uniform3fv(u.uAmb, st.amb); gl.uniform3fv(u.uFog, st.fog); gl.uniform3fv(u.uFloorA, st.floorA); gl.uniform3fv(u.uFloorB, st.floorB);
    gl.uniform1f(u.uShadow, 0); gl.uniform1f(u.uE, 0); gl.uniform1f(u.uA, 1);
    const one = d => { gl.uniformMatrix4fv(u.uM, false, d.M); gl.uniform1f(u.uTaper, d.t); gl.bindVertexArray(d.m.vao); gl.drawElements(gl.TRIANGLES, d.m.n, gl.UNSIGNED_SHORT, 0); };
    const NR = [.05, .05, .06];
    gl.uniform1f(u.uDim, s.dim);
    for (const d of s.solids) { gl.uniform3fv(u.uC, d.c); gl.uniform3fv(u.uRim, d.rim || NR); gl.uniform1f(u.uFloor, d.floor ? 1 : 0); gl.uniform1f(u.uFlash, d.lamp || 0); one(d); }
    gl.uniform1f(u.uFloor, 0); gl.uniform1f(u.uDim, 0);
    for (const d of s.casters) { gl.uniform3fv(u.uC, d.c); gl.uniform3fv(u.uRim, d.rim || NR); gl.uniform1f(u.uFlash, d.flash || 0); one(d); }
    // bayangan: diproyeksikan ke lantai, stensil mencegah tumpukan gelap ganda
    gl.uniform1f(u.uShadow, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
    for (const d of s.casters) one(d);
    gl.disable(gl.STENCIL_TEST); gl.uniform1f(u.uShadow, 0);
    gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(u.uE, 1);
    for (const d of s.glows) { gl.uniform3fv(u.uC, d.c); gl.uniform1f(u.uA, d.a); one(d); }
    const k = Math.min(PMAX, s.parts.length);
    if (k) {
      for (let i = 0; i < k; i++) { const p = s.parts[i], a = clamp(p.life / p.max, 0, 1); pdata.set([p.p[0], p.p[1], p.p[2], p.size * (.4 + .6 * a), p.c[0], p.c[1], p.c[2], a], i * 8); }
      gl.useProgram(pts.p); gl.uniformMatrix4fv(pts.u.uVP, false, VP); gl.uniform1f(pts.u.uH, H / ty / 2);
      gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pdata.subarray(0, k * 8)); gl.drawArrays(gl.POINTS, 0, k);
    }
    gl.depthMask(true);
  }
  return { draw, cam, project, ell, ball, seg, cube, ring, canvas };
})();
