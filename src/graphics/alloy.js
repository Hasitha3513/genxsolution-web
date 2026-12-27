/* GenX / Alloy. Original geometric models, each built from a common
   stack of milled metal, light guide, gasket, and inset titanium. */
const Alloy = (() => {
  const { sin, cos, hypot, PI } = Math,
    TAU = 2 * PI
  const paints = [
    '#c7ff17',
    '#cdff49',
    '#8cd3ff',
    '#ffb65f',
    '#c1a8ff',
    '#71efd2',
    '#ff987d',
    '#5df7d4',
    '#9eb1ff',
    '#ffa977',
    '#8bd7ff',
  ]
  const views = [
    [-0.22, -0.35, 0.07],
    [-0.24, -0.43, 0.15],
    [-0.24, -0.56, 0.25],
    [0.93, -0.08, -0.03],
    [-0.42, 0.36, -0.26],
    [0.38, -0.45, 0.15],
    [-0.19, -0.51, 0.16],
    [-0.34, -0.48, 0.095],
    [-0.33, 0.389, -0.15],
    [-0.215, -0.42, 0.079],
    [-0.404, -0.481, -0.192],
  ]
  const vertex = `
 precision highp float;
 attribute vec3 position,normal;
 attribute vec2 info;
 varying vec3 N,P,V;
 varying float material;
 uniform vec3 angles;
 uniform vec2 pose;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
    vec3 p=position,n=normal;
    p.z+=pose.y*info.y;
    float fan=pose.y*info.y*.055;
    p.xy=turn(fan)*p.xy;n.xy=turn(fan)*n.xy;
    p.yz=turn(angles.x)*p.yz;n.yz=turn(angles.x)*n.yz;
    p.xz=turn(angles.y)*p.xz;n.xz=turn(angles.y)*n.xz;
    p.xy=turn(angles.z)*p.xy;n.xy=turn(angles.z)*n.xy;
    N=n;P=position;V=p;material=info.x;
    float lens=1.0-p.z/6.8;
    gl_Position=vec4(p.xy*pose.x,-p.z*.17,lens);
 }`
  const fragment = `
 precision highp float;
 varying vec3 N,P,V;
 varying float material;
 uniform vec3 tint;
 float noise(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
 }
 float soft(float x,float a,float b){return smoothstep(a,b,x);}
 float bar(float x,float w,float r){return 1.-smoothstep(w,w+r,abs(x));}
 vec3 env(vec3 d,vec3 p,float haze){
    float h=dot(d,vec3(.35,.78,.22))+.16*p.y+.09*p.x;
    float a=dot(d,vec3(-.72,.27,.18))+.13*p.y;
    float b=dot(d,vec3(.76,.51,.23))+.18*p.x;
    float sky=.045+.32*soft(h,-.7,.45);
    sky+=.73*bar(h-.41,.13,.13+haze);
    sky+=.28*bar(h+.74,.14,.24);
    sky*=1.-.91*bar(a+.19,.085,.014+haze);
    sky*=1.-.83*bar(h+.22,.026,.009+haze);
    sky+=1.03*bar(b-.19,.016,.025+haze);
    sky+=.58*bar(b-.24,.006,.018+haze);
    sky+=.94*bar(a-.02,.032,.035+haze);
    sky+=.79*bar(h+.48,.06,.055+haze);
    sky+=.78*bar(h-.83,.005,.024+haze);
    return sky*vec3(.92,.97,1.)+vec3(.061,.054,.04)*bar(h+.45,.16,.06);
 }
 void main(){
    vec3 eye=normalize(vec3(0,0,6.8)-V);
    vec3 n=normalize(N);
    float grain=noise(floor(P.xy*vec2(112.,3290.)))-.5;
    float side=noise(floor(vec2(P.x+P.y,P.z)*vec2(560.,2880.)))-.5;
    float metal=noise(floor(P.xy*1490.))-.5;
    float k=material;
    float face=step(.5,k)*step(k,1.5);
    n=normalize(n+vec3(V.xy*.075,0.)*face);
    float fres=pow(1.-abs(dot(n,eye)),3.);
    vec3 d=reflect(-eye,n);
    vec3 reflection=env(d,V,face*.155);
    vec3 color=reflection+.052+fres*.12;
    if(k>.5&&k<1.5){
       float gradient=dot(V,vec3(.71,.48,.25));
       float silk=.36+.48*smoothstep(-.78,.94,gradient);
       silk+=.34*bar(gradient-.19,.03,.68)-.29*bar(gradient+.24,.04,.35);
       color=vec3(silk)*vec3(.85,.875,.93)*.81+reflection*.32;
       color+=.069*grain+.043*metal;
    }else if(k>1.5&&k<2.5){
       color=vec3(.019,.024,.03)+reflection*.21+.015*side+fres*.17;
    }else if(k>2.5&&k<3.5){
       color=mix(tint*.82,min(tint*1.12,vec3(1.)),reflection.r)+.21*fres;
    }else if(k>3.5&&k<4.5){
       color=.13+reflection*.54+metal*.048;
       color*=.52+.48*smoothstep(-.31,.58,sin((P.x+P.y)*375.));
    }else if(k>4.5&&k<5.5){
       vec2 uv=(P.xy+vec2(-.7,.44));
       float radius=length(uv*vec2(1.2,1.15));
       float arc=.28+.32*cos(9.*radius+P.y*3.)+.15*sin(23.*radius)+.22*sin(P.y*2.7);
       color=mix(vec3(.013,.016,.03),tint,clamp(arc,0.,1.))+.16*reflection+.12*fres;
    }else if(k>5.5){
       color=vec3(.04,.04,.047)+reflection*.49+grain*.04;
    }else{color+=.026*side;}
    // Thin-film finish. The visible spectrum follows the reflected studio
    // lights and the viewing angle, including the edges of each inset.
    float phase=.32*V.y+.21*V.x+.12*V.z+.11*d.y+.09*d.x+.25*fres;
    vec3 coat=.57+.43*cos(6.28318*(phase+vec3(.58,.89,.09)));
    vec3 spectrum=mix(coat,tint,.14); spectrum.b=max(spectrum.b,.74);
    float fresnel=pow(1.-abs(dot(n,eye)),1.7);
    float weight=tint.b<.115?.22:.9;
    if(k<1.5){
      vec3 alloy=mix(spectrum*smoothstep(vec3(-.4),vec3(1.05),color),spectrum*.70+reflection*.26,.64);
      alloy+=.15*reflection+fresnel*.3+vec3(.018,.012,.05);
      color=mix(color,alloy,weight);
    }else if(k<2.5){color+=spectrum*reflection*.36*weight;}
    else if(k>5.5){color+=spectrum*.18*weight;}
    gl_FragColor=vec4(color,1.);
 }`
  function mesh(index) {
    const out = []
    const unit = ([x, y]) => {
      const r = hypot(x, y)
      return [x / r, y / r]
    }
    const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    const rect = (w, h, x = 0, y = 0) => [
      [x - w, y - h],
      [x + w, y - h],
      [x + w, y + h],
      [x - w, y + h],
    ]
    const polygon = (n, x, y, r) =>
      Array.from({ length: n }, (_, i) => [x + r * cos((i * TAU) / n), y + r * sin((i * TAU) / n)])
    // Round each segment independently, keeping normals continuous across tangents.
    function rim(points, r) {
      if (points.reduce((a, v, i) => a + area([0, 0], v, points[(i + 1) % points.length]), 0) < 0)
        points = points.slice().reverse()
      const loop = []
      points.forEach(([x, y], i) => {
        const l = points[(i + points.length - 1) % points.length],
          b = points[(i + 1) % points.length]
        const [u, v] = unit([x - l[0], y - l[1]]),
          [s, t] = unit([b[0] - x, b[1] - y])
        const a = Math.atan2(-u, v),
          delta = Math.atan2(u * t - v * s, u * s + v * t)
        const radius =
          Math.sign(delta) *
          Math.min(
            r,
            (Math.min(hypot(x - l[0], y - l[1]), hypot(b[0] - x, b[1] - y)) * 0.48) /
              Math.abs(Math.tan(delta / 2)),
          )
        const cx = x - (radius * (v + t)) / (1 + u * s + v * t),
          cy = y + (radius * (u + s)) / (1 + u * s + v * t)
        const count = Math.max(1, Math.ceil(Math.abs(delta) * (r > 0.1 ? 14 : 5)))
        for (let k = 0; k <= count; k++) {
          const dx = cos(a + (delta * k) / count),
            dy = sin(a + (delta * k) / count)
          loop.push([cx + dx * radius, cy + dy * radius, dx, dy])
        }
      })
      return loop
    }
    function triangulate(poly) {
      const ids = poly.map((_, i) => i),
        tris = [],
        n = ids.length
      let fail = 0,
        i = 0
      while (ids.length > 2 && fail < n * 2) {
        const a = ids[i % ids.length],
          b = ids[(i + 1) % ids.length],
          c = ids[(i + 2) % ids.length]
        const A = poly[a],
          B = poly[b],
          C = poly[c]
        if (
          area(A, B, C) > 1e-10 &&
          !ids.some(
            (j) =>
              j !== a &&
              j !== b &&
              j !== c &&
              area(A, B, poly[j]) > 0 &&
              area(B, C, poly[j]) > 0 &&
              area(C, A, poly[j]) > 0,
          )
        ) {
          tris.push([a, b, c])
          ids.splice((i + 1) % ids.length, 1)
          fail = 0
        } else {
          i++
          fail++
        }
      }
      return tris
    }
    function piece(poly, z, h, rad, bevel, cap, edge, layer, wall = edge) {
      const loop = rim(poly, rad),
        b = Math.min(bevel, h * 0.48),
        half = h / 2
      function ring(sign, a) {
        const f = b * (1 - cos(a)),
          zz = z + sign * (half - b + b * sin(a))
        return loop.map(([x, y, nx, ny]) => [
          x - nx * f,
          y - ny * f,
          zz,
          nx * cos(a),
          ny * cos(a),
          sign * sin(a),
        ])
      }
      function emit(v, material) {
        out.push(...v, material, layer)
      }
      function join(L, R, material) {
        for (let i = 0; i < L.length; i++) {
          const j = (i + 1) % L.length
          emit(L[i], material)
          emit(L[j], material)
          emit(R[j], material)
          emit(L[i], material)
          emit(R[j], material)
          emit(R[i], material)
        }
      }
      join(ring(-1, 0), ring(1, 0), wall)
      for (const sign of [-1, 1]) {
        let prev = ring(sign, 0)
        const steps = b > 0.006 ? 6 : 2
        for (let k = 1; k <= steps; k++) {
          const next = ring(sign, (PI * 0.5 * k) / steps)
          join(prev, next, edge)
          prev = next
        }
        for (const tri of triangulate(prev)) for (const i of tri) emit(prev[i], cap)
      }
    }
    function stack(shape, r = 0.075, depth = 1, shift = 0, offset = 0, face = 1) {
      const plate = (s, z, h, b, top, edge, level, wall = edge) =>
        piece(
          shape.map(([x, y]) => [x * s, y * s]),
          z * depth + shift,
          h * depth,
          r * s,
          b * depth,
          top,
          edge,
          level + offset,
          wall,
        )
      plate(0.98, -0.161, 0.069, 0.021, 1, 0, -1)
      plate(0.955, -0.111, 0.029, 0.005, 2, 2, -0.74)
      plate(0.967, -0.069, 0.057, 0.01, 6, 0, -0.5, 4)
      plate(0.966, -0.02, 0.04, 0.008, 3, 3, -0.24)
      plate(0.98, 0.015, 0.028, 0.006, 2, 2, 0.04)
      plate(1, 0.075, 0.092, 0.022, 6, 0, 0.28)
      plate(0.981, 0.127, 0.012, 0.003, 2, 2, 0.65)
      plate(0.985, 0.165, 0.064, 0.026, face, 0, 1)
    }
    function stud(x, y, z = 0.197, layer = 1, r = 0.019) {
      piece(polygon(12, x, y, r), z, 0.005, 0.0006, 0.0004, 2, 2, layer)
      piece(polygon(12, x, y, r * 0.81), z + 0.002, 0.006, 0.0006, 0.0005, 0, 0, layer)
      piece(polygon(6, x, y, r * 0.47), z + 0.005, 0.003, 0.0005, 0.0003, 2, 2, layer)
    }
    if (index === 0) {
      // Split arms and the long ascending stroke follow the supplied X silhouette.
      stack(
        [
          [-1, -0.91],
          [-0.64, -0.91],
          [0.99, 0.93],
          [0.63, 0.93],
        ],
        0.05,
      )
      stack(
        [
          [-0.95, 0.76],
          [-0.45, 0.76],
          [0.004, 0.253],
          [-0.245, -0.027],
        ],
        0.053,
      )
      stack(
        [
          [0.243, 0.01],
          [0.94, -0.77],
          [0.433, -0.77],
          [-0.011, -0.278],
        ],
        0.053,
      )
      ;[
        [-0.793, -0.807],
        [0.784, 0.827],
        [-0.734, 0.653],
        [0.72, -0.659],
      ].forEach(([x, y]) => stud(x, y))
      for (let i = 0; i < 8; i++) {
        const x = 0.14 + i * 0.022,
          y = 0.084 + i * 0.0245
        piece(
          [
            [x, y],
            [x + 0.006, y + 0.006],
            [x - 0.094, y + 0.095],
            [x - 0.1, y + 0.089],
          ],
          0.197,
          0.002,
          0.001,
          0.0002,
          6,
          6,
          1,
        )
      }
    } else if (index === 1) {
      const bracket = [
        [-0.39, 0.59],
        [-1.05, 0.06],
        [-1.05, -0.06],
        [-0.39, -0.59],
        [-0.31, -0.36],
        [-0.74, 0],
        [-0.31, 0.36],
      ]
      stack(bracket, 0.036, 0.82)
      stack(
        bracket.map(([x, y]) => [-x, y]),
        0.036,
        0.82,
      )
      stack(
        [
          [-0.31, -0.82],
          [-0.08, -0.82],
          [0.31, 0.82],
          [0.08, 0.82],
        ],
        0.037,
        0.91,
      )
    } else if (index === 2) {
      stack(rect(0.535, 1.042), 0.15, 0.76)
      piece(rect(0.501, 1.008), 0.158, 0.025, 0.133, 0.01, 2, 0, 1)
      piece(rect(0.47, 0.97), 0.174, 0.01, 0.116, 0.004, 5, 2, 1.27)
      piece(rect(0.137, 0.035, 0, 0.886), 0.181, 0.006, 0.035, 0.001, 2, 2, 1.27)
      piece(rect(0.145, 0.009, 0, -0.919), 0.181, 0.005, 0.009, 0.001, 1, 1, 1.27)
      piece(rect(0.011, 0.141, 0.538, 0.37), 0.018, 0.075, 0.009, 0.008, 0, 6, 0.28)
    } else if (index === 3) {
      for (const j of [-1, 0, 1]) {
        const z = j * 0.4
        piece(
          [
            [0, 0.98],
            [1.07, 0],
            [0, -0.98],
            [-1.07, 0],
          ],
          z,
          0.19,
          0.118,
          0.046,
          j === 0 ? 3 : 1,
          0,
          j,
        )
        piece(
          [
            [0, 0.94],
            [1.02, 0],
            [0, -0.94],
            [-1.02, 0],
          ],
          z - 0.114,
          0.041,
          0.1,
          0.012,
          2,
          2,
          j - 0.18,
        )
      }
    } else if (index === 4) {
      const star = Array.from({ length: 12 }, (_, i) => [
        cos((i * TAU) / 12) * (i % 2 ? 0.44 : 1.1),
        sin((i * TAU) / 12) * (i % 2 ? 0.44 : 1.1),
      ])
      stack(star, 0.098, 1.17)
      piece(polygon(24, 0, 0, 0.215), 0.232, 0.035, 0.009, 0.008, 2, 0, 1.16)
      piece(polygon(24, 0, 0, 0.162), 0.257, 0.038, 0.009, 0.008, 5, 0, 1.36)
    } else if (index === 5) {
      const cloud = [
        [-0.61, -0.56],
        [-0.94, -0.46],
        [-1.1, -0.17],
        [-1.03, 0.16],
        [-0.83, 0.35],
        [-0.64, 0.36],
        [-0.51, 0.66],
        [-0.23, 0.82],
        [0.11, 0.79],
        [0.38, 0.56],
        [0.47, 0.29],
        [0.76, 0.3],
        [1, 0.12],
        [1.07, -0.19],
        [0.88, -0.48],
        [0.66, -0.56],
      ]
      stack(cloud, 0.155, 1.18)
      for (const x of [-0.2, 0, 0.2])
        piece(polygon(12, x, -0.11, 0.067), 0.235, 0.018, 0.015, 0.005, x ? 6 : 3, 0, 1.16)
    } else if (index === 7) {
      // Edge device with a ceramic transceiver and exposed pin rows.
      stack(rect(0.765, 0.765), 0.14, 0.83)
      for (let i = -2; i <= 2; i++)
        for (const k of [-1, 1]) {
          piece(rect(0.061, 0.152, i * 0.255, k * 0.874), 0, 0.123, 0.043, 0.026, 0, 0, -0.28)
          piece(rect(0.152, 0.061, k * 0.874, i * 0.255), 0, 0.123, 0.043, 0.026, 0, 0, -0.28)
        }
      piece(rect(0.604, 0.604), 0.18, 0.083, 0.122, 0.024, 2, 0, 1.1)
      for (let i = 0; i < 2; i++) {
        const band = (r, dir) =>
          Array.from({ length: 15 }, (_, j) => [
            r * sin((j - 7) * 0.12 * dir),
            r * cos((j - 7) * 0.12 * dir) - 0.33,
          ])
        stack([...band(0.5 + i * 0.264, 1), ...band(0.341 + i * 0.264, -1)], 0.04, 0.18, 0.258, 1.17)
      }
      piece(polygon(24, 0, -0.27, 0.117), 0.25, 0.095, 0.025, 0.024, 3, 0, 1.19)
    } else if (index === 8) {
      // Two grips, raised directional pad and four action keys.
      stack(
        [
          [-1.07, -0.515],
          [-0.875, 0.43],
          [-0.661, 0.615],
          [0.661, 0.615],
          [0.875, 0.43],
          [1.07, -0.515],
          [0.935, -0.716],
          [0.712, -0.716],
          [0.336, -0.299],
          [-0.336, -0.299],
          [-0.712, -0.716],
          [-0.935, -0.716],
        ],
        0.156,
        1.21,
      )
      const cross = [
        [-1, -3],
        [1, -3],
        [1, -1],
        [3, -1],
        [3, 1],
        [1, 1],
        [1, 3],
        [-1, 3],
        [-1, 1],
        [-3, 1],
        [-3, -1],
        [-1, -1],
      ]
      piece(
        cross.map(([x, y]) => [x * 0.093 - 0.502, y * 0.093 + 0.114]),
        0.279,
        0.119,
        0.038,
        0.018,
        2,
        0,
        1.17,
      )
      for (let i = 0; i < 4; i++) {
        const x = 0.517 + 0.207 * cos((i * PI) / 2),
          y = 0.111 + 0.207 * sin((i * PI) / 2)
        piece(polygon(18, x, y, 0.093), 0.276, 0.12, 0.012, 0.022, 2, 0, 1.18)
        piece(polygon(18, x, y, 0.062), 0.339, 0.012, 0.005, 0.003, i === 2 ? 3 : 1, 0, 1.18)
      }
      for (const s of [-1, 1]) piece(rect(0.063, 0.023, s * 0.104, 0.276), 0.245, 0.02, 0.02, 0.004, 6, 2, 1)
    } else if (index === 9) {
      stack(
        [
          [-0.71, -0.11],
          [-0.39, -0.11],
          [0.54, -0.533],
          [0.54, 0.951],
          [-0.39, 0.519],
          [-0.71, 0.519],
          [-0.891, 0.371],
          [-0.891, 0.061],
        ],
        0.084,
        0.95,
      )
      stack(
        [
          [-0.645, -0.143],
          [-0.307, -0.143],
          [-0.085, -0.831],
          [-0.415, -0.831],
        ],
        0.07,
        0.88,
      )
      piece(rect(0.041, 0.356, -0.36, 0.205), 0.189, 0.033, 0.017, 0.006, 2, 0, 1.07)
      for (const s of [-1, 0, 1]) {
        const ax = s * 0.56,
          bx = 0.699,
          by = 0.223 + s * 0.297
        stack(
          rect(0.17, 0.058).map(([x, y]) => [
            bx + (x + 0.17) * cos(ax) - y * sin(ax),
            by + (x + 0.17) * sin(ax) + y * cos(ax),
          ]),
          0.045,
          0.47,
        )
      }
    } else if (index === 10) {
      // Modular components engage with the main application block.
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          const active = x > 0 && y > 0,
            theta = active ? 0.32 : 0
          stack(
            rect(active ? 0.361 : 0.423, active ? 0.361 : 0.423).map(([u, v]) => [
              x * 0.485 + cos(theta) * u - sin(theta) * v,
              y * 0.485 + cos(theta) * v + sin(theta) * u,
            ]),
            0.113,
            0.835,
            active ? 0.24 : 0,
            active ? 0.38 : 0,
            active ? 5 : 1,
          )
        }
      piece(rect(0.188, 0.034, 0.487, 0.485), 0.41, 0.035, 0.018, 0.006, 3, 0, 1.38)
      piece(rect(0.034, 0.188, 0.487, 0.485), 0.41, 0.035, 0.018, 0.006, 3, 0, 1.38)
    } else {
      stack(
        [
          [-0.72, 0.97],
          [0.9, 0.18],
          [0.25, -0.022],
          [0.72, -0.69],
          [0.37, -0.93],
          [-0.094, -0.24],
          [-0.536, -0.78],
        ],
        0.053,
        1.04,
      )
    }
    return new Float32Array(out)
  }
  const tint = (i) =>
    paints[i]
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255)
  function attach(canvas, index) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
    if (!gl) return
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    const data = mesh(index)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (const [name, n, offset] of [
      ['position', 3, 0],
      ['normal', 3, 12],
      ['info', 2, 24],
    ]) {
      const loc = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, offset)
    }
    const uniform = (name) => gl.getUniformLocation(program, name),
      pose = uniform('pose'),
      angles = uniform('angles')
    gl.uniform3fv(uniform('tint'), tint(index))
    return (x, y, z, zoom, spread) => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(angles, x, y, z)
      gl.uniform2f(pose, zoom, spread)
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 8)
      return !gl.isContextLost()
    }
  }
  // One master turntable path for the GPU renderer and its offline fallback.
  function dial(i, t) {
    const smooth = (n) => ((n = Math.min(1, Math.max(0, n))), n * n * (3 - 2 * n))
    const [x, y, z] = views[i],
      u = smooth(t / 0.48),
      v = smooth((t - 0.48) / 0.52)
    const split = smooth((t - 0.16) / 0.25) * (1 - smooth((t - 0.52) / 0.26))
    return [
      x + (0.28 - x) * (u - v),
      y + (1.18 - y) * u + (TAU + y - 1.18) * v,
      z - (0.36 + z) * (u - v),
      (0.818 + (i ? 0 : 0.037)) * (1 - 0.48 * split - 0.09 * Math.sin(Math.PI * t)),
      (i === 3 ? 0.87 : 1.18) * split,
    ]
  }
  return { dial, mesh, attach, tint, views, vertex, fragment }
})()
export default Alloy
