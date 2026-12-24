
import * as THREE from 'three';

const container = document.getElementById('universe-container');

if (!container) {
  console.warn(
    'Universe container not found; 3D experience was not initialized.'
  );
} else {
  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x05090e);
  scene.fog = new THREE.FogExp2(0x05090e, 0.0025);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 1200);
  camera.position.set(0, 5.2, 18);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  container.appendChild(renderer.domElement);


  // ========================================
  // TEXTURE LOADER
  // ========================================

  const baseUrl = import.meta.env.BASE_URL;
  const textureLoader = new THREE.TextureLoader();
  const textureCache = new Map();

  function loadTexture(path) {
    if (textureCache.has(path)) {
      return textureCache.get(path);
    }

    const texture = textureLoader.load(
      path,
      undefined,
      undefined,
      () => console.warn(`Texture could not be loaded: ${path}`)
    );

    texture.colorSpace = THREE.SRGBColorSpace;

    textureCache.set(path, texture);

    return texture;
  }


  // ========================================
  // LIGHTING
  // ========================================

  scene.add(
    new THREE.HemisphereLight(0x9dcce6, 0x11151c, 1.2)
  );

  const keyLight = new THREE.DirectionalLight(0xc8e6ff, 2.2);
  keyLight.position.set(-7, 9, 10);
  scene.add(keyLight);

  const warmLight = new THREE.PointLight(0xffc27a, 28, 32);
  warmLight.position.set(8, 3, 1);
  scene.add(warmLight);


  // ========================================
  // STAR FIELD
  // ========================================

  const starCount = 650;
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - .5) * 180;
    starPositions[i * 3 + 1] = (Math.random() - .5) * 100;
    starPositions[i * 3 + 2] = -30 - Math.random() * 180;
  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(starPositions, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xd4e6ed,
      size: .18,
      transparent: true,
      opacity: .8,
      sizeAttenuation: true
    })
  );

  scene.add(stars);


  // ========================================
  // PANORAMIC OBSERVATION WINDOW
  // ========================================

  const windowGroup = new THREE.Group();

  windowGroup.position.set(0, 4.7, -15);
  scene.add(windowGroup);

  const windowFrame = new THREE.Mesh(
    new THREE.TorusGeometry(10.8, .18, 8, 100),
    new THREE.MeshStandardMaterial({
      color: 0x65717a,
      metalness: .85,
      roughness: .3,
      emissive: 0x10222b,
      emissiveIntensity: .5
    })
  );

  windowFrame.scale.set(1.22, .62, 1);
  windowGroup.add(windowFrame);


  // ========================================
  // EARTH OUTSIDE THE WINDOW
  // ========================================

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(8.2, 64, 48),
    new THREE.MeshStandardMaterial({
      map: loadTexture(`${baseUrl}textures/earth.jpg`),
      roughness: .92,
      metalness: 0
    })
  );

  earth.position.set(0, -5.6, -18.8);
  earth.scale.set(1.42, .52, .38);

  scene.add(earth);

  const earthGlow = new THREE.Mesh(
    new THREE.SphereGeometry(8.35, 48, 32),
    new THREE.MeshBasicMaterial({
      color: 0x66c8e8,
      transparent: true,
      opacity: .12,
      side: THREE.BackSide
    })
  );

  earthGlow.position.copy(earth.position);
  earthGlow.scale.copy(earth.scale).multiplyScalar(1.025);

  scene.add(earthGlow);


  // ========================================
  // LABORATORY FLOOR AND PLATFORM
  // ========================================

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({
      color: 0x0a1016,
      roughness: .7,
      metalness: .55
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.15;

  scene.add(floor);

  const platform = new THREE.Group();

  platform.position.set(0, -2.03, 1.2);
  scene.add(platform);

  const platformBase = new THREE.Mesh(
    new THREE.CylinderGeometry(5.1, 5.35, .35, 80),
    new THREE.MeshStandardMaterial({
      color: 0x222c34,
      metalness: .82,
      roughness: .3
    })
  );

  platform.add(platformBase);

  const platformRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.8, .035, 8, 100),
    new THREE.MeshBasicMaterial({ color: 0x86d9ec })
  );

  platformRing.rotation.x = Math.PI / 2;
  platformRing.position.y = .2;

  platform.add(platformRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, .018, 6, 100),
    new THREE.MeshBasicMaterial({
      color: 0xe2d58b,
      transparent: true,
      opacity: .7
    })
  );

  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = .22;

  platform.add(innerRing);

  const platformLight = new THREE.PointLight(0x60c7ed, 14, 14);

  platformLight.position.set(0, .4, 0);
  platform.add(platformLight);


  // ========================================
  // LABORATORY WALL DETAILS
  // ========================================

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x121c24,
    metalness: .85,
    roughness: .38
  });

  for (const side of [-1, 1]) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(.32, 8, 1.1),
      wallMaterial
    );

    rib.position.set(side * 12.3, 1.2, -5.2);
    rib.rotation.z = side * -.12;

    scene.add(rib);

    const lightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(.055, 6.8, .12),
      new THREE.MeshBasicMaterial({ color: 0x4b9db2 })
    );

    lightStrip.position.set(side * 12.08, 1.2, -4.55);

    scene.add(lightStrip);
  }


  // ========================================
  // PLANET DESTINATIONS
  // ========================================

  const destinations = [
    {
      title: 'About Me',
      kicker: 'DESTINATION / 01',
      text: 'The person behind this universe: a Computer Science student learning by building and exploring creative technology.',
      href: '#about',
      texture: `${baseUrl}textures/mars.jpg`,
      color: 0xc18b62,
      position: [-7.1, 1.7, -3.5],
      size: 1.05
    },
    {
      title: 'Projects',
      kicker: 'DESTINATION / 02',
      text: 'Experiments in 3D web development, programming practice and front-end design.',
      href: '#projects',
      texture: `${baseUrl}textures/earth.jpg`,
      color: 0x6aaacb,
      position: [-3.7, 3.5, -6],
      size: 1.2
    },
    {
      title: 'Skills',
      kicker: 'DESTINATION / 03',
      text: 'A growing toolkit: C/C++, HTML, CSS, JavaScript, Three.js and GitHub.',
      href: '#skills',
      texture: `${baseUrl}textures/jupiter.jpg`,
      color: 0xc89b6e,
      position: [0, 4.5, -7.2],
      size: 1.42
    },
    {
      title: 'Education',
      kicker: 'DESTINATION / 04',
      text: 'The academic path so far, from a PCM foundation to B.Tech in Computer Science.',
      href: '#education',
      texture: `${baseUrl}textures/saturn.jpg`,
      color: 0xd3bd91,
      position: [4.2, 3.3, -5.9],
      size: 1.18
    },
    {
      title: 'Contact',
      kicker: 'DESTINATION / 05',
      text: 'Reach out to talk about projects, learning opportunities or interesting ideas.',
      href: '#contact',
      texture: `${baseUrl}textures/neptune.jpg`,
      color: 0x6a9ebd,
      position: [7.4, 1.6, -3.4],
      size: 1.02
    }
  ];

  const planetMeshes = [];
  const pickables = [];

  destinations.forEach((destination, index) => {
    const group = new THREE.Group();

    group.position.set(...destination.position);
    group.userData.destination = destination;

    const geometry = new THREE.SphereGeometry(
      destination.size,
      40,
      32
    );

    const material = new THREE.MeshStandardMaterial({
      map: loadTexture(destination.texture),
      color: 0xffffff,
      roughness: .8,
      metalness: .03
    });

    const planet = new THREE.Mesh(geometry, material);

    planet.userData.destination = destination;
    group.add(planet);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(destination.size * 1.17, 28, 20),
      new THREE.MeshBasicMaterial({
        color: destination.color,
        transparent: true,
        opacity: .09,
        side: THREE.BackSide
      })
    );

    group.add(halo);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(destination.size * 1.55, .012, 5, 64),
      new THREE.MeshBasicMaterial({
        color: destination.color,
        transparent: true,
        opacity: .65
      })
    );

    orbit.rotation.x = Math.PI * .36 + index * .12;
    orbit.rotation.y = index * .3;

    group.add(orbit);

    scene.add(group);

    planetMeshes.push(group);
    pickables.push(planet);
  });


  // ========================================
  // SMALL FLOATING GUIDE MARKERS
  // ========================================

  const markerMaterial = new THREE.MeshBasicMaterial({
    color: 0xd9e95a
  });

  for (let i = 0; i < 14; i++) {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(.035, 8, 8),
      markerMaterial
    );

    marker.position.set(
      (Math.random() - .5) * 25,
      Math.random() * 8 - 1,
      -2 - Math.random() * 20
    );

    scene.add(marker);
  }


  // ========================================
  // INTERACTION AND CAMERA
  // ========================================

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let hoveredPlanet = null;
  let isVisible = false;
  let animationFrame = 0;
  let lastTime = 0;

  let targetRotationY = 0;
  let targetRotationX = 0;

  let cameraTarget = new THREE.Vector3(0, 5.2, 18);
  let cameraLookTarget = new THREE.Vector3(0, 1.5, -5);

  const initialCamera = camera.position.clone();
  const initialLook = new THREE.Vector3(0, 1.5, -5);

  let dragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;


  // ========================================
  // RESIZE
  // ========================================

  function resize() {
    const width = Math.max(
      1,
      container.clientWidth || window.innerWidth
    );

    const height = Math.max(
      1,
      container.clientHeight || window.innerHeight
    );

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  window.addEventListener('resize', resize, { passive: true });

  resize();


  // ========================================
  // POINTER COORDINATES
  // ========================================

  function setPointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }


  // ========================================
  // HOVER PLANETS
  // ========================================

  renderer.domElement.addEventListener('pointermove', event => {
    setPointer(event);

    if (dragging) {
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;

      targetRotationY += dx * .003;

      targetRotationX = THREE.MathUtils.clamp(
        targetRotationX + dy * .0015,
        -.18,
        .18
      );

      lastPointerX = event.clientX;
      lastPointerY = event.clientY;

      return;
    }

    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(pickables, false);

    hoveredPlanet = hits.length ? hits[0].object : null;

    renderer.domElement.style.cursor =
      hoveredPlanet ? 'pointer' : 'grab';
  });


  // ========================================
  // DRAG CONTROLS
  // ========================================

  renderer.domElement.addEventListener('pointerdown', event => {
    dragging = true;

    lastPointerX = event.clientX;
    lastPointerY = event.clientY;

    renderer.domElement.setPointerCapture?.(event.pointerId);
  });

  renderer.domElement.addEventListener('pointerup', () => {
    dragging = false;
  });

  renderer.domElement.addEventListener('pointercancel', () => {
    dragging = false;
  });


  // ========================================
  // SELECT A PLANET
  // ========================================

  renderer.domElement.addEventListener('click', event => {
    setPointer(event);

    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(pickables, false);

    if (!hits.length) return;

    const destination = hits[0].object.userData.destination;

    if (!destination) return;

    window.dispatchEvent(
      new CustomEvent('universe:planet', {
        detail: destination
      })
    );

    cameraTarget.set(
      destination.position[0] * .25,
      destination.position[1] + 1.8,
      8.5
    );

    cameraLookTarget.set(...destination.position);
  });


  // ========================================
  // RESET CAMERA
  // ========================================

  function resetCamera() {
    cameraTarget.copy(initialCamera);
    cameraLookTarget.copy(initialLook);

    targetRotationX = 0;
    targetRotationY = 0;

    window.dispatchEvent(new Event('universe:reset'));
  }


  // ========================================
  // OPEN / CLOSE EVENTS
  // ========================================

  window.addEventListener('universe:enter', () => {
    isVisible = true;

    resize();

    if (!animationFrame) {
      animate(performance.now());
    }
  });

  window.addEventListener('universe:exit', () => {
    isVisible = false;
    resetCamera();
  });


  // ========================================
  // ANIMATION LOOP
  // ========================================

  function animate(time) {
    animationFrame = requestAnimationFrame(animate);

    if (!isVisible) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      return;
    }

    const delta = Math.min(
      (time - (lastTime || time)) / 1000,
      .04
    );

    lastTime = time;

    earth.rotation.y += delta * .012;
    stars.rotation.y += delta * .0015;
    platform.rotation.y += delta * .025;

    planetMeshes.forEach((group, index) => {
      group.rotation.y += delta * (.12 + index * .012);

      group.position.y +=
        Math.sin(time * .00055 + index * 1.4) * .0009;

      const planet = group.children[0];

      if (planet === hoveredPlanet) {
        planet.scale.setScalar(1.09);
      } else {
        planet.scale.lerp(new THREE.Vector3(1, 1, 1), .12);
      }
    });

    camera.position.lerp(cameraTarget, .035);
    camera.lookAt(cameraLookTarget);

    camera.rotateY(targetRotationY * .45);
    camera.rotateX(targetRotationX * .45);

    renderer.render(scene, camera);
  }


  // ========================================
  // PERFORMANCE: PAUSE WHEN TAB IS HIDDEN
  // ========================================

  renderer.domElement.style.cursor = 'grab';

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = 0;

    } else if (isVisible && !animationFrame) {
      animate(performance.now());
    }
  });
}
