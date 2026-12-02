import * as T from 'three';
import { geometryFor } from '../../public/assets/garden-data.js';

export function createGarden(host, assets, onLoss) {
  const compact = matchMedia('(max-width: 740px)').matches;
  const renderer = new T.WebGLRenderer({
    antialias: !compact,
    alpha: false,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.1 : 1.55));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute(
    'aria-label',
    'Perspective view of the configured concept garden',
  );
  host.append(canvas);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.15, 140);
  const garden = new T.Group();
  scene.add(garden);
  const sky = new T.HemisphereLight(0xfff3d9, 0x66734b, 2.1);
  const sun = new T.DirectionalLight(0xffdaa4, 3.4);
  sun.position.set(-10, 13, -6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 18,
    bottom: -18,
  });
  sun.shadow.mapSize.setScalar(compact ? 512 : 1024);
  sun.shadow.normalBias = 0.035;
  scene.add(sky, sun);
  const featureLights = Array.from({ length: 3 }, () => {
    const fixture = new T.PointLight(0xffc783, 0, 7, 1.45);
    scene.add(fixture);
    return fixture;
  });
  const loader = new T.TextureLoader(),
    textures = [];
  function texture(name, tileX, tileY) {
    const image = loader.load(
      assets + name + '.webp',
      drawSoon,
      undefined,
      onLoss,
    );
    image.colorSpace = T.SRGBColorSpace;
    image.wrapS = image.wrapT = T.RepeatWrapping;
    image.repeat.set(tileX, tileY);
    image.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(image);
    return image;
  }
  const timber = texture('boards', 1, 1),
    limestone = texture('travertine', 2, 1),
    earth = texture('aggregate', 60, 60),
    gravel = texture('aggregate', 9, 7),
    ripple = texture('ripple', 1, 2);
  const surface = (opts) => new T.MeshStandardMaterial(opts);
  const mats = {
    wood: surface({ map: timber }),
    stone: surface({ map: limestone }),
    dirt: surface({ map: earth }),
    gravel: surface({ map: gravel, color: 0xbaa98b }),
    wall: surface({ map: limestone, color: 0xcfbfa2 }),
    steel: surface({ color: 0x363831, metalness: 0.35, roughness: 0.45 }),
    water: surface({
      map: ripple,
      color: 0x9baea2,
      roughness: 0.22,
      metalness: 0.1,
    }),
    fabric: surface({ color: 0xdfd2b6 }),
    bed: surface({ color: 0x484b34 }),
    glass: surface({ color: 0x465850, roughness: 0.12, metalness: 0.25 }),
    lamp: surface({
      color: 0xffe2a0,
      emissive: 0xffb35e,
      emissiveIntensity: 2,
    }),
  };
  const box = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 28),
    leafPlane = new T.PlaneGeometry();
  const leafMats = {},
    leafObjects = [];
  let rotation = 0.47,
    progress = 0.5,
    raf = 0,
    active = true,
    disposed = false;
  const backdropMaterial = new T.MeshBasicMaterial({
    map: texture('woodland-horizon', 3, 1),
    side: T.BackSide,
    fog: false,
    toneMapped: false,
  });
  const horizon = new T.Mesh(
    new T.CylinderGeometry(47, 47, 29, 64, 1, true),
    backdropMaterial,
  );
  horizon.position.y = 4;
  scene.add(horizon);
  for (const name of ['olive', 'eucalypt', 'tussock', 'shrub']) {
    const tex = loader.load(
      assets + name + '.webp',
      drawSoon,
      undefined,
      onLoss,
    );
    tex.colorSpace = T.SRGBColorSpace;
    textures.push(tex);
    leafMats[name] = new T.MeshBasicMaterial({
      map: tex,
      alphaTest: 0.5,
      side: T.DoubleSide,
      fog: true,
      toneMapped: false,
    });
  }
  // Batch repeated architecture and botanical cutouts into instanced draws.
  let batches = new Map();
  function add(shape, mat, x, y, z, w, h, d) {
    if (!batches.has(mat)) batches.set(mat, new Map());
    const byShape = batches.get(mat);
    if (!byShape.has(shape)) byShape.set(shape, []);
    byShape.get(shape).push([x, y, z, w, h, d]);
  }
  const block = (x, y, z, w, h, d, mat) => add(box, mat, x, y, z, w, h, d);
  const plant = (type, x, z, w, h) =>
    add(leafPlane, leafMats[type], x, h / 2 + 0.04, z, w, h, 1);
  const transform = new T.Object3D();
  function positionInstances(mesh, items, angle = 0) {
    items.forEach(([x, y, z, w, h, d], i) => {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(0, angle, 0);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  function update(s, stage) {
    garden.children.slice().forEach((m) => {
      garden.remove(m);
      m.dispose();
    });
    batches = new Map();
    leafObjects.length = 0;
    const { patio, waterX, trees, plants } = geometryFor(s);
    const night = s.light !== 'sun' && stage === 2;
    mats.wall.color.set(
      { mediterranean: 0xcfbfa2, bush: 0x8e9079, modern: 0x777a72 }[
        s.character
      ],
    );
    mats.wood.color.set(s.character === 'modern' ? 0x68685e : 0xffffff);
    featureLights.forEach((fixture, i) => {
      fixture.intensity = night ? 9 : 0;
      fixture.position.set(
        s.light === 'path' ? patio - 1.45 : patio - 2.5 + i * 2.5,
        0.85,
        s.light === 'path' ? 1 + i * 2 : -4.7,
      );
    });
    scene.background = new T.Color(night ? 0x98978f : 0xe4dfc9);
    scene.fog = new T.FogExp2(scene.background, night ? 0.021 : 0.012);
    sky.intensity = night ? 0.8 : 1.42;
    sun.intensity = night ? 0.8 : 2.7;
    backdropMaterial.color.set(night ? 0x868599 : 0xf2efdd);
    Object.values(leafMats).forEach((mat) =>
      mat.color.set(night ? 0x758071 : 0xc3c9b3),
    );
    block(0, -0.28, 0, 110, 0.5, 110, mats.dirt);
    block(0, 0.91, -7.1, 18.3, 1.85, 0.2, mats.wall);
    block(-9, 0.65, 0, 0.2, 1.32, 14, mats.wall);
    block(9, 0.65, 0, 0.2, 1.32, 14, mats.wall);
    for (let i = 0; i < 11; i++)
      plant(
        i % 3 ? 'olive' : 'eucalypt',
        i * 3.55 - 17,
        -10 - ((i * 7) % 5),
        5 + (i % 3),
        4.6 + (i % 4),
      );
    (stage === 2 ? trees : trees.slice(0, 1)).forEach(([x, z], i) =>
      plant(
        s.character === 'bush' || i % 2 ? 'eucalypt' : 'olive',
        x,
        z,
        5.6,
        5.7 + i * 0.2,
      ),
    );
    if (stage > 0) {
      block(0, -0.015, 0, 18, 0.05, 14, mats.gravel);
      const finish =
        s.surface === 'deck'
          ? mats.wood
          : s.surface === 'stone'
            ? mats.stone
            : mats.gravel;
      block(patio, 0.08, -1.9, 6.6, 0.18, 5.8, finish);
      for (let i = 0; i < 7; i++)
        block(patio, 0.07, 1.36 + i * 0.76, 2.2, 0.16, 0.61, finish);
      block(patio, 1.52, -5.3, 6.9, 3.04, 0.28, mats.wall);
      block(patio - 0.7, 1.48, -5.09, 4.45, 2.63, 0.14, mats.glass);
      for (const dx of [-2.88, -1.45, 0, 1.54])
        block(patio + dx, 1.48, -4.97, 0.065, 2.7, 0.12, mats.steel);
      for (let n = 0; n < 12; n++)
        block(
          patio + 1.75 + n * 0.13,
          1.48,
          -5.06,
          0.065,
          2.7,
          0.07,
          mats.wood,
        );
      for (const x of [-3.15, 3.15])
        for (const z of [-4.94, -0.25])
          block(patio + x, 1.5, z, 0.13, 3, 0.13, mats.steel);
      for (const z of [-4.94, -0.25])
        block(patio, 3, z, 6.7, 0.18, 0.18, mats.steel);
      for (let i = 0; i < 22; i++)
        block(
          patio - 3.26 + i * 0.31,
          3.15,
          -2.55,
          0.13,
          0.17,
          5.25,
          mats.wood,
        );
      if (s.water === 'pool') {
        block(waterX, 0.08, 0.8, 2.45, 0.2, 5.5, mats.stone);
        block(waterX, 0.195, 0.8, 2.13, 0.04, 5.12, mats.water);
      }
      if (s.water === 'bowl') {
        add(cylinder, mats.wall, waterX, 0.36, 1, 1, 0.7, 1);
        add(cylinder, mats.water, waterX, 0.72, 1, 0.88, 0.02, 0.88);
      }
    }
    if (stage === 2) {
      const grass = s.plants === 'woodland' ? 'shrub' : 'tussock';
      block(-7.3, 0.015, 0.1, 3.2, 0.06, 12.6, mats.bed);
      block(7.4, 0.015, 0.1, 3.0, 0.06, 12.6, mats.bed);
      plants.forEach(([x, z, r], i) => {
        const type =
          (s.plants === 'meadow' && i % 2 === 0) || i % 5 === 2
            ? 'shrub'
            : grass;
        plant(type, x, z, r * 2.75, r * (s.plants === 'woodland' ? 1.65 : 1.3));
        if (i % 3 !== 0)
          plant('tussock', x + 0.43, z + 0.47, r * 1.45, r * 0.82);
      });
      if (s.kitchen !== 'none') {
        const w = s.kitchen === 'island' ? 4.1 : 2.4;
        block(patio - 0.4, 0.66, -4.1, w, 1, 0.85, mats.wood);
        block(patio - 0.4, 1.2, -4.1, w + 0.1, 0.09, 0.94, mats.stone);
        block(patio - 0.7, 1.28, -4.1, 1.1, 0.12, 0.58, mats.steel);
      }
      if (s.hosting === 'table') {
        block(patio, 0.98, -2, 2.35, 0.12, 1.13, mats.wood);
        for (const dx of [-0.94, 0.94])
          for (const dz of [-0.39, 0.39])
            block(patio + dx, 0.54, -2 + dz, 0.1, 0.8, 0.1, mats.steel);
        for (const dz of [-0.96, 0.96]) {
          block(patio, 0.58, -2 + dz, 2.2, 0.13, 0.43, mats.wood);
          for (const dx of [-0.85, 0.85])
            block(patio + dx, 0.36, -2 + dz, 0.12, 0.4, 0.32, mats.steel);
        }
      } else if (s.hosting === 'lounge') {
        block(patio, 0.42, -2.5, 3, 0.54, 0.97, mats.fabric);
        block(patio, 0.85, -2.95, 3, 0.65, 0.22, mats.fabric);
        block(patio + 1.3, 0.42, -1.7, 0.8, 0.54, 1.2, mats.fabric);
        add(cylinder, mats.wood, patio, 0.42, -1, 0.57, 0.36, 0.57);
      }
      if (night)
        for (let i = 0; i < 5; i++) {
          const x = s.light === 'path' ? patio - 1.45 : i * 2.8 - 5.6,
            z = s.light === 'path' ? 1 + i : -5.15;
          block(x, 0.31, z, 0.11, 0.62, 0.11, mats.steel);
          block(x, 0.67, z, 0.18, 0.13, 0.18, mats.lamp);
        }
    }
    for (const [mat, byShape] of batches)
      for (const [shape, items] of byShape) {
        const mesh = new T.InstancedMesh(shape, mat, items.length);
        positionInstances(mesh, items);
        mesh.castShadow = true;
        mesh.receiveShadow = shape !== leafPlane;
        if (shape === leafPlane) {
          mesh.frustumCulled = false;
          leafObjects.push([mesh, items]);
        }
        garden.add(mesh);
      }
    canvas.dataset.stage = stage;
    drawSoon();
  }
  function render() {
    raf = 0;
    if (!active || disposed) return;
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const radius = (aspect < 1.25 ? 18.5 : 14.8) - progress * 3.4;
    const angle = rotation + (progress - 0.5) * 0.52;
    camera.position.set(
      Math.sin(angle) * radius,
      4.0 - progress * 2.1,
      Math.cos(angle) * radius,
    );
    camera.lookAt(0, 1.05, -1.6);
    leafObjects.forEach(([mesh, items]) =>
      positionInstances(mesh, items, angle),
    );
    renderer.render(scene, camera);
  }
  function drawSoon() {
    if (active && !disposed && !raf) raf = requestAnimationFrame(render);
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    drawSoon();
  });
  resize.observe(host);
  canvas.addEventListener('webglcontextlost', onLoss, { once: true });
  return {
    update,
    travel(value) {
      progress = value;
      drawSoon();
    },
    rotate(value) {
      rotation = Math.max(-1, Math.min(1, rotation + value));
      drawSoon();
    },
    visible(show) {
      active = show;
      if (show) drawSoon();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost', onLoss);
      garden.children.forEach((m) => m.dispose());
      [
        box,
        cylinder,
        leafPlane,
        horizon.geometry,
        backdropMaterial,
        ...textures,
        ...Object.values(mats),
        ...Object.values(leafMats),
      ].forEach((v) => v.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
