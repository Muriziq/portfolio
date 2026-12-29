import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, EllipseCurve,
  Float32BufferAttribute, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Points, RingGeometry, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer,
} from 'three'

function makeStars() {
  const positions = []
  const sizes = []
  for (let i = 0; i < 580; i++) {
    positions.push(Math.random() * 2 - 1, Math.random() * 2 - 1, -Math.random() * 560)
    sizes.push(Math.random() ** 4 * 2.7 + 1)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1))
  return new Points(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, ratio: { value: 1 } },
    vertexShader: `
      attribute float size;
      varying float alpha;
      uniform float ratio, time;
      void main() {
        alpha = 0.54 + 0.38 * sin(time + position.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = size * ratio;
      }`,
    fragmentShader: `
      varying float alpha;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        gl_FragColor = vec4(0.85, 0.79, 1., (1. - smoothstep(.06, .5, d)) * alpha);
      }`,
  }))
}

// Coordinates for the planet and orbit paths are relative to the illustration width.
function makePlanet() {
  const planet = new Group()
  const body = new Mesh(new SphereGeometry(.058, 48, 32), new ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      varying float latitude;
      void main() {
        n = normalMatrix * normal;
        latitude = normal.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying float latitude;
      void main() {
        vec3 normal = normalize(n);
        float glow = max(0., dot(normal, normalize(vec3(.65, .8, .08))));
        float stripe = .035 * sin(32. * latitude) + .015 * sin(87. * latitude);
        vec3 base = mix(vec3(.075,.042,.17),vec3(.68,.52,1.), pow(glow,.75));
        vec3 edge = vec3(.44,.28,.7) * pow(1.-max(normal.z,0.),3.);
        gl_FragColor = vec4(base + stripe * glow + edge, 1.);
      }`,
  }))
  planet.add(body)
  for (const [inner, outer, opacity] of [[.072,.094,.55],[.098,.101,.4]]) {
    const ring = new Mesh(new RingGeometry(inner, outer, 96), new MeshBasicMaterial({
      color: 0xb89afa, transparent: true, opacity, side: DoubleSide,
    }))
    ring.rotation.x = 1.32
    planet.add(ring)
  }
  planet.rotation.z = .44
  planet.position.set(-.352, .32, 0)
  return planet
}

export function createSpace(canvas: HTMLCanvasElement, frame: HTMLElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(50, 1, 1, 3500)
  const stars = makeStars()
  const art = new Group()
  const planet = makePlanet()
  art.add(planet)
  const dots: Mesh[] = []
  const curves = [[.587, .245, .44], [.554, .337, .78]].map(([x, y, tilt], i) => {
    const curve = new EllipseCurve(0, 0, x, y, 0, Math.PI * 2, false, tilt)
    const geometry = new BufferGeometry().setFromPoints(curve.getPoints(160))
    art.add(new Line(geometry, new LineBasicMaterial({
      color: 0xc8aaff, transparent: true, opacity: i === 0 ? .32 : .17,
    })))
    const dot = new Mesh(new SphereGeometry(i ? .006 : .009, 16, 12),
      new MeshBasicMaterial({color: new Color(i ? 0xffffff : 0xc7a2ff)}))
    dots.push(dot)
    art.add(dot)
    return curve
  })
  scene.add(stars, art)
  let width = 0
  let height = 0
  let mouseX = 0
  let mouseY = 0
  let tick = 0

  function draw() {
    curves.forEach((curve, i) => {
      const p = curve.getPoint((i ? .68 + tick * .004 : .95 + tick * .006) % 1)
      dots[i].position.set(p.x, p.y, 0)
    })
    stars.material.uniforms.time.value = tick
    stars.position.x += (mouseX * 18 - stars.position.x) * .045
    stars.position.y += (mouseY * 14 - stars.position.y) * .045
    planet.position.y = .32 + Math.sin(tick * .75) * .012
    renderer.render(scene, camera)
  }

  function resize() {
    const box = canvas.getBoundingClientRect()
    const stage = frame.getBoundingClientRect()
    width = box.width
    height = box.height
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setSize(width, height, false)
    camera.position.z = 1000
    camera.fov = Math.atan(height / 2000) * 360 / Math.PI
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    stars.scale.set(width * .86, height * .86, 1)
    stars.material.uniforms.ratio.value = renderer.getPixelRatio()
    art.scale.setScalar(stage.width)
    art.position.set(stage.left - box.left + (stage.width - width) / 2,
      box.top - stage.top + (height - stage.height) / 2, 0)
    draw()
  }
  function pointer(event: PointerEvent) {
    mouseX = event.clientX / width - .5
    mouseY = .5 - event.clientY / height
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(frame)
  function setMoving(moving: boolean) {
    if (!moving) {
      window.removeEventListener('pointermove', pointer)
      renderer.setAnimationLoop(null)
      return
    }
    window.addEventListener('pointermove', pointer, { passive: true })
    let last = performance.now()
    renderer.setAnimationLoop(now => {
      if (now - last < 32) return
      tick += Math.min(.1, (now - last) * .001)
      last = now
      draw()
    })
  }

  function dispose() {
    observer.disconnect()
    setMoving(false)
    scene.traverse(object => {
      if (object instanceof Mesh || object instanceof Points || object instanceof Line) {
        object.geometry.dispose()
        object.material.dispose()
      }
    })
    renderer.dispose()
  }
  return { setMoving, dispose }
}
