// Lightweight WebGL Navier-Stokes fluid trail tuned for subdued IT surfaces.
// Physics calibrated from helloshivam.com (SIM 128, DYE 512, density dissipation 2.5, velocity 0.8, splat 0.25 / 3000).

const CONFIG = {
  simResolution: 128,
  dyeResolution: 512,
  densityDissipation: 2.5,
  velocityDissipation: 0.8,
  pressure: 0.8,
  pressureIterations: 20,
  curl: 4,
  splatRadius: 0.25,
  splatForce: 3000,
  maxDpr: 1.5,
}

// Muted emerald, deep cyan, and slate palette (normalized RGB)
const PALETTE = [
  [21 / 255, 128 / 255, 61 / 255],   // #15803d
  [3 / 255, 105 / 255, 161 / 255],   // #0369a1
  [51 / 255, 65 / 255, 85 / 255],    // #334155
  [16 / 255, 185 / 255, 129 / 255],  // #10b981
  [2 / 255, 132 / 255, 199 / 255],   // #0284c7
]

function samplePalette(t) {
  const n = PALETTE.length
  const scaled = ((t % n) + n) % n
  const i = Math.floor(scaled)
  const f = scaled - i
  const a = PALETTE[i]
  const b = PALETTE[(i + 1) % n]
  const gain = 1.15
  return [
    (a[0] + (b[0] - a[0]) * f) * gain,
    (a[1] + (b[1] - a[1]) * f) * gain,
    (a[2] + (b[2] - a[2]) * f) * gain,
  ]
}

export function initFluid(canvas) {
  if (!canvas) return () => {}

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
  if (motionQuery.matches) {
    canvas.style.display = 'none'
    return () => {}
  }

  const params = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
  }

  let gl = canvas.getContext('webgl2', params)
  const isWebGL2 = Boolean(gl)
  if (!gl) gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params)
  if (!gl) {
    canvas.style.display = 'none'
    return () => {}
  }

  let halfFloatTexType
  let supportLinearFiltering
  if (isWebGL2) {
    gl.getExtension('EXT_color_buffer_float')
    supportLinearFiltering = Boolean(gl.getExtension('OES_texture_float_linear'))
    halfFloatTexType = gl.HALF_FLOAT
  } else {
    const halfFloat = gl.getExtension('OES_texture_half_float')
    supportLinearFiltering = Boolean(gl.getExtension('OES_texture_half_float_linear'))
    halfFloatTexType = halfFloat ? halfFloat.HALF_FLOAT_OES : null
  }

  if (!halfFloatTexType) {
    canvas.style.display = 'none'
    return () => {}
  }

  const formatRGBA = getSupportedFormat(gl, isWebGL2 ? gl.RGBA16F : gl.RGBA, gl.RGBA, halfFloatTexType)
  const formatRG = getSupportedFormat(gl, isWebGL2 ? gl.RG16F : gl.RGBA, isWebGL2 ? gl.RG : gl.RGBA, halfFloatTexType)
  const formatR = getSupportedFormat(gl, isWebGL2 ? gl.R16F : gl.RGBA, isWebGL2 ? gl.RED : gl.RGBA, halfFloatTexType)
  if (!formatRGBA || !formatRG || !formatR) {
    canvas.style.display = 'none'
    return () => {}
  }

  function supportRenderTextureFormat(internalFormat, format, type) {
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.deleteFramebuffer(fbo)
    gl.deleteTexture(tex)
    return ok
  }

  function getSupportedFormat(context, internalFormat, format, type) {
    if (!supportRenderTextureFormat(internalFormat, format, type)) {
      if (isWebGL2) {
        if (internalFormat === context.R16F) return getSupportedFormat(context, context.RG16F, context.RG, type)
        if (internalFormat === context.RG16F) return getSupportedFormat(context, context.RGBA16F, context.RGBA, type)
      }
      return null
    }
    return { internalFormat, format }
  }

  function compileShader(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }

  function createProgram(vsSource, fsSource) {
    const program = gl.createProgram()
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vsSource))
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fsSource))
    gl.linkProgram(program)
    const uniforms = {}
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i).name
      uniforms[name] = gl.getUniformLocation(program, name)
    }
    return {
      program,
      uniforms,
      bind() {
        gl.useProgram(program)
      },
    }
  }

  const baseVertexShader = `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform vec2 texelSize;
    void main () {
      vUv = aPosition * 0.5 + 0.5;
      vL = vUv - vec2(texelSize.x, 0.0);
      vR = vUv + vec2(texelSize.x, 0.0);
      vT = vUv + vec2(0.0, texelSize.y);
      vB = vUv - vec2(0.0, texelSize.y);
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `

  const clearShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    uniform sampler2D uTexture;
    uniform float value;
    void main () {
      gl_FragColor = value * texture2D(uTexture, vUv);
    }
  `

  const splatShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uTarget;
    uniform float aspectRatio;
    uniform vec3 color;
    uniform vec2 point;
    uniform float radius;
    void main () {
      vec2 p = vUv - point.xy;
      p.x *= aspectRatio;
      vec3 splat = exp(-dot(p, p) / radius) * color;
      vec3 base = texture2D(uTarget, vUv).xyz;
      gl_FragColor = vec4(base + splat, 1.0);
    }
  `

  const advectionShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uVelocity;
    uniform sampler2D uSource;
    uniform vec2 texelSize;
    uniform vec2 dyeTexelSize;
    uniform float dt;
    uniform float dissipation;
    vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
      vec2 st = uv / tsize - 0.5;
      vec2 iuv = floor(st);
      vec2 fuv = fract(st);
      vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
      vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
      vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
      vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
      return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
    }
    void main () {
      ${
        supportLinearFiltering
          ? `vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
             vec4 result = texture2D(uSource, coord);`
          : `vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
             vec4 result = bilerp(uSource, coord, dyeTexelSize);`
      }
      float decay = 1.0 + dissipation * dt;
      gl_FragColor = result / decay;
    }
  `

  const divergenceShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x;
      float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y;
      float B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) { L = -C.x; }
      if (vR.x > 1.0) { R = -C.x; }
      if (vT.y > 1.0) { T = -C.y; }
      if (vB.y < 0.0) { B = -C.y; }
      float div = 0.5 * (R - L + T - B);
      gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
    }
  `

  const curlShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y;
      float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x;
      float B = texture2D(uVelocity, vB).x;
      float vorticity = R - L - T + B;
      gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
    }
  `

  const vorticityShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;
    uniform float curl;
    uniform float dt;
    void main () {
      float L = texture2D(uCurl, vL).x;
      float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x;
      float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 velocity = texture2D(uVelocity, vUv).xy;
      velocity += force * dt;
      velocity = min(max(velocity, -1000.0), 1000.0);
      gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
  `

  const pressureShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      float divergence = texture2D(uDivergence, vUv).x;
      float pressure = (L + R + B + T - divergence) * 0.25;
      gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
  `

  const gradientSubtractShader = `
    precision mediump float;
    precision mediump sampler2D;
    varying highp vec2 vUv;
    varying highp vec2 vL;
    varying highp vec2 vR;
    varying highp vec2 vT;
    varying highp vec2 vB;
    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      vec2 velocity = texture2D(uVelocity, vUv).xy;
      velocity.xy -= vec2(R - L, T - B);
      gl_FragColor = vec4(velocity, 0.0, 1.0);
    }
  `

  // Tone-mapped display shader: prevents white over-bloom and outputs premultiplied alpha.
  const displayShader = `
    precision highp float;
    precision highp sampler2D;
    varying vec2 vUv;
    varying vec2 vL;
    varying vec2 vR;
    varying vec2 vT;
    varying vec2 vB;
    uniform sampler2D uTexture;
    uniform float uIsLight;
    void main () {
      vec3 c = max(texture2D(uTexture, vUv).rgb, vec3(0.0));
      vec3 lc = texture2D(uTexture, vL).rgb;
      vec3 rc = texture2D(uTexture, vR).rgb;
      vec3 tc = texture2D(uTexture, vT).rgb;
      vec3 bc = texture2D(uTexture, vB).rgb;
      float dx = length(rc) - length(lc);
      float dy = length(tc) - length(bc);
      vec3 n = normalize(vec3(dx, dy, 0.16));
      float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.65, 0.72, 1.05);
      c *= diffuse;
      // Soft tone-map so overlapping strokes stay in emerald/cyan/slate instead of blowing out to white
      vec3 mapped = c / (vec3(1.0) + c * 1.25);
      if (uIsLight > 0.5) {
        mapped *= 0.65;
      }
      float peak = max(mapped.r, max(mapped.g, mapped.b));
      float a = clamp(peak * 1.65, 0.0, 1.0);
      gl_FragColor = vec4(mapped * a, a);
    }
  `

  const clearProg = createProgram(baseVertexShader, clearShader)
  const splatProg = createProgram(baseVertexShader, splatShader)
  const advectProg = createProgram(baseVertexShader, advectionShader)
  const divProg = createProgram(baseVertexShader, divergenceShader)
  const curlProg = createProgram(baseVertexShader, curlShader)
  const vortProg = createProgram(baseVertexShader, vorticityShader)
  const pressProg = createProgram(baseVertexShader, pressureShader)
  const gradProg = createProgram(baseVertexShader, gradientSubtractShader)
  const dispProg = createProgram(baseVertexShader, displayShader)

  const quadBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  const idxBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  function blit(target, clear = false) {
    if (target == null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    } else {
      gl.viewport(0, 0, target.width, target.height)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    }
    if (clear) {
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  function createFBO(w, h, internalFormat, format, type, param) {
    gl.activeTexture(gl.TEXTURE0)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, w, h)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        return id
      },
    }
  }

  function createDoubleFBO(w, h, internalFormat, format, type, param) {
    let fbo1 = createFBO(w, h, internalFormat, format, type, param)
    let fbo2 = createFBO(w, h, internalFormat, format, type, param)
    return {
      width: w,
      height: h,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() {
        return fbo1
      },
      set read(v) {
        fbo1 = v
      },
      get write() {
        return fbo2
      },
      set write(v) {
        fbo2 = v
      },
      swap() {
        const tmp = fbo1
        fbo1 = fbo2
        fbo2 = tmp
      },
    }
  }

  function getResolution(resolution) {
    let aspect = gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight)
    if (aspect < 1) aspect = 1 / aspect
    const min = Math.round(resolution)
    const max = Math.round(resolution * aspect)
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr)
    const w = Math.max(1, Math.floor(window.innerWidth * dpr))
    const h = Math.max(1, Math.floor(window.innerHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      return true
    }
    return false
  }

  resizeCanvas()
  const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST
  let simRes = getResolution(CONFIG.simResolution)
  let dyeRes = getResolution(CONFIG.dyeResolution)
  let dye = createDoubleFBO(dyeRes.width, dyeRes.height, formatRGBA.internalFormat, formatRGBA.format, halfFloatTexType, filtering)
  let velocity = createDoubleFBO(simRes.width, simRes.height, formatRG.internalFormat, formatRG.format, halfFloatTexType, filtering)
  let divergence = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)
  let curl = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)
  let pressure = createDoubleFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)

  function rebuildFramebuffers() {
    simRes = getResolution(CONFIG.simResolution)
    dyeRes = getResolution(CONFIG.dyeResolution)
    dye = createDoubleFBO(dyeRes.width, dyeRes.height, formatRGBA.internalFormat, formatRGBA.format, halfFloatTexType, filtering)
    velocity = createDoubleFBO(simRes.width, simRes.height, formatRG.internalFormat, formatRG.format, halfFloatTexType, filtering)
    divergence = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)
    curl = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)
    pressure = createDoubleFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, halfFloatTexType, gl.NEAREST)
  }

  function correctRadius(radius) {
    const aspect = canvas.width / Math.max(1, canvas.height)
    return aspect > 1 ? radius * aspect : radius
  }

  function splat(x, y, dx, dy, color) {
    splatProg.bind()
    gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0))
    gl.uniform1f(splatProg.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height))
    gl.uniform2f(splatProg.uniforms.point, x, y)
    gl.uniform3f(splatProg.uniforms.color, dx, dy, 0)
    gl.uniform1f(splatProg.uniforms.radius, correctRadius(CONFIG.splatRadius / 100))
    blit(velocity.write)
    velocity.swap()

    gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0))
    gl.uniform3f(splatProg.uniforms.color, color[0], color[1], color[2])
    blit(dye.write)
    dye.swap()
  }

  function step(dt) {
    gl.disable(gl.BLEND)

    curlProg.bind()
    gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0))
    blit(curl)

    vortProg.bind()
    gl.uniform2f(vortProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(vortProg.uniforms.uCurl, curl.attach(1))
    gl.uniform1f(vortProg.uniforms.curl, CONFIG.curl)
    gl.uniform1f(vortProg.uniforms.dt, dt)
    blit(velocity.write)
    velocity.swap()

    divProg.bind()
    gl.uniform2f(divProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(divProg.uniforms.uVelocity, velocity.read.attach(0))
    blit(divergence)

    clearProg.bind()
    gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0))
    gl.uniform1f(clearProg.uniforms.value, CONFIG.pressure)
    blit(pressure.write)
    pressure.swap()

    pressProg.bind()
    gl.uniform2f(pressProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(pressProg.uniforms.uDivergence, divergence.attach(0))
    for (let i = 0; i < CONFIG.pressureIterations; i++) {
      gl.uniform1i(pressProg.uniforms.uPressure, pressure.read.attach(1))
      blit(pressure.write)
      pressure.swap()
    }

    gradProg.bind()
    gl.uniform2f(gradProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(gradProg.uniforms.uPressure, pressure.read.attach(0))
    gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1))
    blit(velocity.write)
    velocity.swap()

    advectProg.bind()
    gl.uniform2f(advectProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    if (!supportLinearFiltering) {
      gl.uniform2f(advectProg.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY)
    }
    const velId = velocity.read.attach(0)
    gl.uniform1i(advectProg.uniforms.uVelocity, velId)
    gl.uniform1i(advectProg.uniforms.uSource, velId)
    gl.uniform1f(advectProg.uniforms.dt, dt)
    gl.uniform1f(advectProg.uniforms.dissipation, CONFIG.velocityDissipation)
    blit(velocity.write)
    velocity.swap()

    if (!supportLinearFiltering) {
      gl.uniform2f(advectProg.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY)
    }
    gl.uniform1i(advectProg.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(advectProg.uniforms.uSource, dye.read.attach(1))
    gl.uniform1f(advectProg.uniforms.dissipation, CONFIG.densityDissipation)
    blit(dye.write)
    dye.swap()
  }

  let isLightTheme = document.documentElement.dataset.theme === 'light'
  const syncTheme = () => {
    isLightTheme = document.documentElement.dataset.theme === 'light'
  }
  const themeObs = new MutationObserver(syncTheme)
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  function renderScreen() {
    dispProg.bind()
    gl.uniform2f(dispProg.uniforms.texelSize, 1 / Math.max(1, gl.drawingBufferWidth), 1 / Math.max(1, gl.drawingBufferHeight))
    gl.uniform1i(dispProg.uniforms.uTexture, dye.read.attach(0))
    gl.uniform1f(dispProg.uniforms.uIsLight, isLightTheme ? 1 : 0)
    blit(null, true)
  }

  const pointer = {
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    moved: false,
    ready: false,
    phase: 0,
  }

  function updatePointer(clientX, clientY) {
    const nx = clientX / Math.max(1, window.innerWidth)
    const ny = 1 - clientY / Math.max(1, window.innerHeight)
    if (!pointer.ready) {
      pointer.x = nx
      pointer.y = ny
      pointer.dx = 0.0025
      pointer.dy = 0.0018
      pointer.moved = true
      pointer.ready = true
      return
    }
    const aspect = canvas.width / Math.max(1, canvas.height)
    let dx = (nx - pointer.x) * (aspect < 1 ? aspect : 1)
    let dy = (ny - pointer.y) * (aspect > 1 ? 1 / aspect : 1)
    pointer.x = nx
    pointer.y = ny
    if (Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001) {
      pointer.dx = dx
      pointer.dy = dy
      pointer.moved = true
    }
  }

  const onPointerMove = (e) => updatePointer(e.clientX, e.clientY)
  const onTouchMove = (e) => {
    const touch = e.targetTouches?.[0]
    if (touch) updatePointer(touch.clientX, touch.clientY)
  }
  const onResize = () => {
    if (resizeCanvas()) rebuildFramebuffers()
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })

  let rafId = 0
  let lastTime = performance.now()
  let stopped = false

  function frame(now) {
    if (stopped || document.hidden) return
    const dt = Math.min((now - lastTime) / 1000, 0.016667)
    lastTime = now

    pointer.phase += dt * 0.45
    if (pointer.moved) {
      pointer.moved = false
      const color = samplePalette(pointer.phase)
      splat(pointer.x, pointer.y, pointer.dx * CONFIG.splatForce, pointer.dy * CONFIG.splatForce, color)
    }

    step(dt)
    renderScreen()
    rafId = requestAnimationFrame(frame)
  }

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId)
      rafId = 0
    } else if (!stopped && !motionQuery.matches) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(frame)
    }
  }

  const onMotionChange = (e) => {
    if (e.matches) {
      stopped = true
      cancelAnimationFrame(rafId)
      canvas.style.display = 'none'
    } else {
      stopped = false
      canvas.style.display = ''
      lastTime = performance.now()
      rafId = requestAnimationFrame(frame)
    }
  }

  function triggerAmbientSweep() {
    const c1 = samplePalette(0.25).map((v) => v * 0.46)
    const c2 = samplePalette(1.65).map((v) => v * 0.38)
    splat(0.28, 0.74, 185, -90, c1)
    splat(0.72, 0.36, -155, 105, c2)
  }

  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotionChange)

  if (!document.hidden) {
    triggerAmbientSweep()
    rafId = requestAnimationFrame(frame)
  }

  return () => {
    stopped = true
    cancelAnimationFrame(rafId)
    themeObs.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    motionQuery.removeEventListener('change', onMotionChange)
  }
}
