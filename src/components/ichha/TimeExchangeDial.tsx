import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import "./time-exchange-dial.css";

type DialLabel = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  minute: number;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  drawn: number | null;
};

const DEG = Math.PI / 180;
const MAX_MINUTES = 240;

function getCanvasContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D rendering is unavailable.");
  return context;
}

export function TimeExchangeDial() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const addMinutesRef = useRef<(amount: number) => void>(() => {});
  const resetMinutesRef = useRef<() => void>(() => {});
  const [minutes, setMinutes] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!container || !canvas || !stage) return;

    setError(null);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (renderError) {
      setError(
        renderError instanceof Error
          ? `The 3D dial could not start: ${renderError.message}`
          : "The 3D dial could not start in this browser.",
      );
      return;
    }

    let disposed = false;
    let visible = false;
    let frameId = 0;
    let elapsed = 0;
    let lastFrameTime = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    renderer.setPixelRatio(pixelRatio);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
    let environmentScene: THREE.Scene | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let environmentTarget: THREE.WebGLRenderTarget | null = null;
    let composer: EffectComposer | null = null;
    let passes: Array<RenderPass | UnrealBloomPass | OutputPass> = [];

    let seed = 1337;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const backgroundCanvas = document.createElement("canvas");
    backgroundCanvas.width = backgroundCanvas.height = 1024;
    const backgroundContext = getCanvasContext(backgroundCanvas);
    const backgroundGradient = backgroundContext.createRadialGradient(512, 470, 0, 512, 512, 720);
    backgroundGradient.addColorStop(0, "#2c0a10");
    backgroundGradient.addColorStop(0.32, "#160509");
    backgroundGradient.addColorStop(0.7, "#070305");
    backgroundGradient.addColorStop(1, "#030102");
    backgroundContext.fillStyle = backgroundGradient;
    backgroundContext.fillRect(0, 0, 1024, 1024);
    const backgroundPixels = backgroundContext.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < backgroundPixels.data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 5;
      backgroundPixels.data[i] += noise;
      backgroundPixels.data[i + 1] += noise;
      backgroundPixels.data[i + 2] += noise;
    }
    backgroundContext.putImageData(backgroundPixels, 0, 0);
    const backgroundTexture = new THREE.CanvasTexture(backgroundCanvas);
    backgroundTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = backgroundTexture;

    environmentScene = new THREE.Scene();
    environmentScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(60, 32, 16),
        new THREE.MeshBasicMaterial({ color: 0x0b0607, side: THREE.BackSide }),
      ),
    );
    const addEnvironmentPanel = (
      x: number,
      y: number,
      z: number,
      width: number,
      height: number,
      color: number,
      intensity: number,
    ) => {
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      environmentScene?.add(panel);
    };
    addEnvironmentPanel(-14, 16, 14, 20, 7, 0xffe0ad, 2);
    addEnvironmentPanel(16, 6, 12, 6, 16, 0xffc98a, 1.1);
    addEnvironmentPanel(0, -16, 8, 24, 5, 0xa0141c, 1.4);
    addEnvironmentPanel(12, -8, -8, 10, 10, 0xff9448, 1.2);
    addEnvironmentPanel(-4, 7, 24, 14, 1.4, 0xfff2d8, 1.3);
    addEnvironmentPanel(-18, -4, 4, 4, 12, 0x5a0d12, 1.5);
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    environmentTarget = pmremGenerator.fromScene(environmentScene, 0.02);
    scene.environment = environmentTarget.texture;

    const keyLight = new THREE.DirectionalLight(0xffdcae, 2.4);
    keyLight.position.set(-5, 8, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    const shadowCamera = keyLight.shadow.camera as THREE.OrthographicCamera;
    Object.assign(shadowCamera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff3a28, 14, 0, 2);
    rimLight.position.set(3.5, -4.5, 2.2);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xffb060, 8, 0, 2);
    warmLight.position.set(-4, 3, 4);
    scene.add(warmLight);

    const goldPolished = new THREE.MeshPhysicalMaterial({
      color: 0xe6b86c,
      metalness: 1,
      roughness: 0.2,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
    });
    const goldCase = goldPolished.clone();
    goldCase.roughness = 0.26;
    goldCase.side = THREE.DoubleSide;
    const goldSatin = new THREE.MeshStandardMaterial({
      color: 0xc9995a,
      metalness: 1,
      roughness: 0.4,
    });
    const goldDim = new THREE.MeshStandardMaterial({
      color: 0x8c6a3d,
      metalness: 1,
      roughness: 0.46,
    });
    const lacquer = new THREE.MeshPhysicalMaterial({
      color: 0x0c0507,
      metalness: 0.25,
      roughness: 0.32,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
    const ruby = new THREE.MeshPhysicalMaterial({
      color: 0xb00a1c,
      metalness: 0,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      emissive: 0x700010,
      emissiveIntensity: 0.9,
    });
    const tickOn = new THREE.MeshStandardMaterial({
      color: 0xff4a36,
      emissive: 0xff1c10,
      emissiveIntensity: 5.5,
      roughness: 0.3,
      metalness: 0.2,
    });
    const arcMaterial = new THREE.MeshStandardMaterial({
      color: 0xff3a2a,
      emissive: 0xff1a0e,
      emissiveIntensity: 4.2,
      roughness: 0.3,
    });
    const trackMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a0708,
      metalness: 0.6,
      roughness: 0.5,
    });

    const dial = new THREE.Group();
    scene.add(dial);
    const addMesh = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      z: number,
      castShadow = false,
      receiveShadow = false,
      parent: THREE.Group = dial,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.z = z;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      parent.add(mesh);
      return mesh;
    };
    const flat = <T extends THREE.BufferGeometry>(geometry: T) => {
      geometry.rotateX(Math.PI / 2);
      return geometry;
    };

    const radialTexture = (stops: Array<[number, string]>) => {
      const radialCanvas = document.createElement("canvas");
      radialCanvas.width = radialCanvas.height = 256;
      const context = getCanvasContext(radialCanvas);
      const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
      stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
      context.fillStyle = gradient;
      context.fillRect(0, 0, 256, 256);
      const texture = new THREE.CanvasTexture(radialCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(17, 17),
      new THREE.MeshBasicMaterial({
        map: radialTexture([
          [0, "rgba(190,40,30,.32)"],
          [0.35, "rgba(120,20,22,.12)"],
          [1, "rgba(0,0,0,0)"],
        ]),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    halo.position.z = -1.6;
    scene.add(halo);
    const dropShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.MeshBasicMaterial({
        map: radialTexture([
          [0, "rgba(0,0,0,.85)"],
          [0.55, "rgba(0,0,0,.5)"],
          [1, "rgba(0,0,0,0)"],
        ]),
        transparent: true,
        depthWrite: false,
      }),
    );
    dropShadow.position.set(0.35, -0.5, -0.8);
    scene.add(dropShadow);

    const profile = [
      [0, -0.28],
      [4.3, -0.28],
      [4.47, -0.1],
      [4.52, 0.1],
      [4.46, 0.32],
      [4.3, 0.47],
      [4.08, 0.52],
      [3.96, 0.46],
      [3.91, 0.3],
      [3.91, 0.21],
    ].map(([radius, z]) => new THREE.Vector2(radius!, z!));
    addMesh(flat(new THREE.LatheGeometry(profile, 220)), goldCase, 0, true, true);

    const fluteCount = 220;
    const flutes = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.032, 0.036, 0.3),
      goldSatin,
      fluteCount,
    );
    const instanceTransform = new THREE.Object3D();
    for (let i = 0; i < fluteCount; i++) {
      const angle = (i / fluteCount) * Math.PI * 2;
      instanceTransform.position.set(
        Math.sin(angle) * 4.51,
        Math.cos(angle) * 4.51,
        0.1,
      );
      instanceTransform.rotation.set(0, 0, -angle);
      instanceTransform.updateMatrix();
      flutes.setMatrixAt(i, instanceTransform.matrix);
    }
    dial.add(flutes);

    const studCount = 12;
    const studs = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.05, 16, 12),
      goldPolished,
      studCount - 1,
    );
    for (let i = 1; i < studCount; i++) {
      const angle = (i / studCount) * Math.PI * 2;
      instanceTransform.position.set(
        Math.sin(angle) * 4.19,
        Math.cos(angle) * 4.19,
        0.52,
      );
      instanceTransform.scale.set(1, 1, 0.7);
      instanceTransform.updateMatrix();
      studs.setMatrixAt(i - 1, instanceTransform.matrix);
    }
    studs.castShadow = true;
    dial.add(studs);
    const bezelGem = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20), ruby);
    bezelGem.scale.set(1, 1, 0.6);
    bezelGem.position.set(0, 4.19, 0.54);
    dial.add(bezelGem);
    const gemSetting = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 10, 40),
      goldPolished,
    );
    gemSetting.position.set(0, 4.19, 0.52);
    dial.add(gemSetting);

    const makeFace = () => {
      const size = 2048;
      const center = size / 2;
      const scale = center / 3.95;
      const faceCanvas = document.createElement("canvas");
      faceCanvas.width = faceCanvas.height = size;
      const faceContext = getCanvasContext(faceCanvas);
      const bumpCanvas = document.createElement("canvas");
      bumpCanvas.width = bumpCanvas.height = size;
      const bumpContext = getCanvasContext(bumpCanvas);
      const gradient = faceContext.createRadialGradient(
        center,
        center,
        1.8 * scale,
        center,
        center,
        3.95 * scale,
      );
      gradient.addColorStop(0, "#7a1822");
      gradient.addColorStop(0.42, "#4a0d15");
      gradient.addColorStop(1, "#1c050b");
      faceContext.fillStyle = gradient;
      faceContext.fillRect(0, 0, size, size);
      bumpContext.fillStyle = "#7f7f7f";
      bumpContext.fillRect(0, 0, size, size);

      for (let ring = 0; ring < 66; ring++) {
        const baseRadius = (2.2 + (ring * 0.8) / 66) * scale;
        faceContext.beginPath();
        bumpContext.beginPath();
        for (let i = 0; i <= 900; i++) {
          const angle = (i / 900) * Math.PI * 2;
          const radius = baseRadius + Math.sin(angle * 42 + ring * 0.42) * 0.05 * scale;
          const x = center + Math.sin(angle) * radius;
          const y = center - Math.cos(angle) * radius;
          if (i) {
            faceContext.lineTo(x, y);
            bumpContext.lineTo(x, y);
          } else {
            faceContext.moveTo(x, y);
            bumpContext.moveTo(x, y);
          }
        }
        faceContext.strokeStyle = "rgba(255,196,140,.09)";
        faceContext.lineWidth = 1.6;
        faceContext.stroke();
        bumpContext.strokeStyle = "rgba(255,255,255,.6)";
        bumpContext.lineWidth = 2.2;
        bumpContext.stroke();
      }

      faceContext.beginPath();
      faceContext.arc(center, center, 3.93 * scale, 0, Math.PI * 2);
      faceContext.arc(center, center, 3.03 * scale, 0, Math.PI * 2, true);
      faceContext.fillStyle = "rgba(0,0,0,.32)";
      faceContext.fill();
      for (let radius = 3.04 * scale; radius < 3.93 * scale; radius += 2.1) {
        faceContext.beginPath();
        faceContext.arc(center, center, radius, 0, Math.PI * 2);
        faceContext.strokeStyle = `rgba(255,220,170,${0.012 + 0.016 * Math.random()})`;
        faceContext.lineWidth = 1;
        faceContext.stroke();
        bumpContext.beginPath();
        bumpContext.arc(center, center, radius, 0, Math.PI * 2);
        bumpContext.strokeStyle = `rgba(255,255,255,${0.05 + 0.1 * Math.random()})`;
        bumpContext.lineWidth = 1;
        bumpContext.stroke();
      }
      [
        [2.17, 0.55, 2.2],
        [2.99, 0.6, 2.6],
        [3.05, 0.3, 1.3],
        [3.47, 0.25, 1.3],
        [3.89, 0.55, 2.2],
      ].forEach(([radius, alpha, width]) => {
        faceContext.beginPath();
        faceContext.arc(center, center, radius! * scale, 0, Math.PI * 2);
        faceContext.strokeStyle = `rgba(222,178,104,${alpha})`;
        faceContext.lineWidth = width!;
        faceContext.stroke();
        bumpContext.beginPath();
        bumpContext.arc(center, center, radius! * scale, 0, Math.PI * 2);
        bumpContext.strokeStyle = "#000";
        bumpContext.lineWidth = width! + 1;
        bumpContext.stroke();
      });
      const map = new THREE.CanvasTexture(faceCanvas);
      map.colorSpace = THREE.SRGBColorSpace;
      const bumpMap = new THREE.CanvasTexture(bumpCanvas);
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      bumpMap.anisotropy = map.anisotropy;
      return new THREE.MeshPhysicalMaterial({
        map,
        bumpMap,
        bumpScale: 1.4,
        metalness: 0.45,
        roughness: 0.42,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      });
    };

    addMesh(
      new THREE.RingGeometry(1.9, 3.93, 256, 1),
      makeFace(),
      0.2,
      false,
      true,
    );
    addMesh(
      new THREE.TorusGeometry(2.12, 0.034, 10, 256),
      trackMaterial,
      0.205,
      false,
      true,
    );
    const arc = addMesh(
      new THREE.TorusGeometry(2.12, 0.042, 12, 256, 0.01),
      arcMaterial,
      0.215,
    );
    addMesh(flat(new THREE.CylinderGeometry(1.97, 2.02, 0.27, 160)), lacquer, 0.335, true, true);
    addMesh(new THREE.TorusGeometry(1.955, 0.045, 16, 180), goldPolished, 0.465, true);
    addMesh(new THREE.TorusGeometry(2.03, 0.018, 8, 180), goldSatin, 0.21);

    const ticks: Array<{ mesh: THREE.Mesh; base: THREE.Material }> = [];
    for (let i = 1; i <= 60; i++) {
      const major = i % 5 === 0;
      const angle = i * 6 * DEG;
      const radius = major ? 3.24 : 3.27;
      const base = major ? goldPolished : goldDim;
      const mesh = new THREE.Mesh(
        major
          ? new THREE.BoxGeometry(0.072, 0.29, 0.07)
          : new THREE.BoxGeometry(0.03, 0.15, 0.04),
        base,
      );
      mesh.position.set(
        Math.sin(angle) * radius,
        Math.cos(angle) * radius,
        major ? 0.235 : 0.22,
      );
      mesh.rotation.z = -angle;
      mesh.castShadow = true;
      dial.add(mesh);
      ticks.push({ mesh, base });
    }

    const labels: DialLabel[] = [];
    for (let minute = 5; minute <= 60; minute += 5) {
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 256;
      labelCanvas.height = 128;
      const labelContext = getCanvasContext(labelCanvas);
      const texture = new THREE.CanvasTexture(labelCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.31),
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          color: 0x8f7448,
          depthWrite: false,
        }),
      );
      const angle = minute * 6 * DEG;
      mesh.position.set(Math.sin(angle) * 3.67, Math.cos(angle) * 3.67, 0.206);
      dial.add(mesh);
      labels.push({ mesh, minute, canvas: labelCanvas, context: labelContext, texture, drawn: null });
    }

    const drawLabel = (label: DialLabel, value: number) => {
      const text = String(value);
      label.context.clearRect(0, 0, label.canvas.width, label.canvas.height);
      label.context.fillStyle = "#fff";
      label.context.textAlign = "center";
      label.context.textBaseline = "middle";
      label.context.font = `600 ${text.length > 2 ? 56 : 66}px Cinzel, Georgia, serif`;
      label.context.fillText(text, 128, 68);
      label.texture.needsUpdate = true;
      label.drawn = value;
    };

    const displayCanvas = document.createElement("canvas");
    displayCanvas.width = displayCanvas.height = 1024;
    const displayContext = getCanvasContext(displayCanvas);
    const displayTexture = new THREE.CanvasTexture(displayCanvas);
    displayTexture.colorSpace = THREE.SRGBColorSpace;
    displayTexture.anisotropy = 8;
    const displayMaterial = new THREE.MeshBasicMaterial({ map: displayTexture });
    displayMaterial.color.setScalar(0.9);
    addMesh(new THREE.CircleGeometry(1.93, 160), displayMaterial, 0.472);

    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = grainCanvas.height = 1024;
    const grainContext = getCanvasContext(grainCanvas);
    for (let i = 0; i < 5200; i++) {
      const x = random() * 1024;
      const y = random() * 1024;
      const length = 6 + random() * 30;
      const angle = random() * Math.PI * 2;
      const bend = (random() - 0.5) * 10;
      const endX = x + Math.cos(angle) * length;
      const endY = y + Math.sin(angle) * length;
      grainContext.beginPath();
      grainContext.moveTo(x, y);
      grainContext.quadraticCurveTo(
        (x + endX) / 2 + bend,
        (y + endY) / 2 - bend,
        endX,
        endY,
      );
      grainContext.strokeStyle =
        random() < 0.42
          ? `rgba(236,192,120,${0.035 + random() * 0.05})`
          : `rgba(0,0,0,${0.08 + random() * 0.08})`;
      grainContext.lineWidth = 0.5 + random() * 1.2;
      grainContext.stroke();
    }

    const drawDisplay = (value: number) => {
      const context = displayContext;
      context.clearRect(0, 0, 1024, 1024);
      context.save();
      context.beginPath();
      context.arc(512, 512, 512, 0, Math.PI * 2);
      context.clip();
      const background = context.createRadialGradient(420, 340, 20, 512, 512, 600);
      background.addColorStop(0, "#4c1b13");
      background.addColorStop(0.5, "#24080b");
      background.addColorStop(1, "#090203");
      context.fillStyle = background;
      context.fillRect(0, 0, 1024, 1024);
      context.drawImage(grainCanvas, 0, 0);
      const vignette = context.createRadialGradient(512, 512, 330, 512, 512, 512);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,.7)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 60; i++) {
        const angle = i * 6 * DEG;
        const major = i % 5 === 0;
        context.beginPath();
        context.arc(
          512 + Math.sin(angle) * 466,
          512 - Math.cos(angle) * 466,
          major ? 3.4 : 1.7,
          0,
          Math.PI * 2,
        );
        context.fillStyle = major ? "rgba(226,182,108,.75)" : "rgba(214,170,100,.32)";
        context.fill();
      }
      context.lineWidth = 2;
      context.strokeStyle = "rgba(222,178,104,.5)";
      context.beginPath();
      context.arc(512, 512, 494, 0, Math.PI * 2);
      context.stroke();
      context.lineWidth = 1;
      context.strokeStyle = "rgba(222,178,104,.18)";
      context.beginPath();
      context.arc(512, 512, 440, 0, Math.PI * 2);
      context.stroke();

      context.textAlign = "center";
      context.textBaseline = "middle";
      const textContext = context as CanvasRenderingContext2D & { letterSpacing?: string };
      const drawText = (
        text: string,
        font: string,
        fill: string | CanvasGradient,
        y: number,
        letterSpacing = 0,
      ) => {
        context.font = font;
        if ("letterSpacing" in textContext) {
          textContext.letterSpacing = `${letterSpacing}px`;
        }
        context.fillStyle = fill;
        context.fillText(text, 512 + letterSpacing / 2, y);
      };
      const verticalGradient = (top: number, bottom: number, colors: string[]) => {
        const gradient = context.createLinearGradient(0, top, 0, bottom);
        colors.forEach((color, index) =>
          gradient.addColorStop(index / (colors.length - 1), color),
        );
        return gradient;
      };
      const font = "Cinzel, Georgia, serif";
      const numberSize = value >= 100 ? 172 : 196;
      drawText("YOU GIVE", `600 38px ${font}`, "#c9a466", 222, 10);
      context.shadowColor = "rgba(0,0,0,.65)";
      context.shadowBlur = 14;
      context.shadowOffsetY = 5;
      drawText(
        String(value),
        `500 ${numberSize}px ${font}`,
        verticalGradient(270, 430, ["#fff3d2", "#e8c47f", "#a97a3c"]),
        346,
        2,
      );
      context.shadowColor = "transparent";
      drawText(
        value === 1 ? "REAL MINUTE" : "REAL MINUTES",
        `600 32px ${font}`,
        "#d6bd8f",
        456,
        8,
      );

      const divider = context.createLinearGradient(330, 0, 694, 0);
      divider.addColorStop(0, "rgba(214,170,100,0)");
      divider.addColorStop(0.5, "rgba(226,184,112,.85)");
      divider.addColorStop(1, "rgba(214,170,100,0)");
      context.fillStyle = divider;
      context.fillRect(330, 511, 364, 2);
      context.save();
      context.translate(512, 512);
      context.rotate(Math.PI / 4);
      context.fillStyle = "#e9c078";
      context.fillRect(-7, -7, 14, 14);
      context.fillStyle = "#2a0a0c";
      context.fillRect(-3, -3, 6, 6);
      context.restore();

      drawText("YOU LIVE", `600 38px ${font}`, "#c9a466", 574, 10);
      context.shadowColor = "rgba(0,0,0,.65)";
      context.shadowBlur = 14;
      context.shadowOffsetY = 5;
      drawText(
        String(value),
        `500 ${numberSize}px ${font}`,
        verticalGradient(615, 775, ["#ff9b82", "#ff4636", "#a3121a"]),
        694,
        2,
      );
      context.shadowColor = "transparent";
      drawText(
        value === 1 ? "GAME HOUR" : "GAME HOURS",
        `600 32px ${font}`,
        "#e8806c",
        806,
        8,
      );
      const sheen = context.createLinearGradient(260, 60, 620, 520);
      sheen.addColorStop(0, "rgba(255,236,200,.13)");
      sheen.addColorStop(0.55, "rgba(255,236,200,.02)");
      sheen.addColorStop(1, "rgba(255,236,200,0)");
      context.fillStyle = sheen;
      context.beginPath();
      context.ellipse(430, 300, 400, 250, -0.55, 0, Math.PI * 2);
      context.fill();
      context.restore();
      displayTexture.needsUpdate = true;
    };

    const pivot = new THREE.Group();
    dial.add(pivot);
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 2.27);
    petalShape.bezierCurveTo(-0.2, 2.39, -0.3, 2.63, 0, 2.98);
    petalShape.bezierCurveTo(0.3, 2.63, 0.2, 2.39, 0, 2.27);
    const petal = new THREE.Mesh(
      new THREE.ExtrudeGeometry(petalShape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.034,
        bevelSegments: 5,
        curveSegments: 64,
      }),
      goldPolished,
    );
    petal.position.z = 0.3;
    petal.castShadow = true;
    pivot.add(petal);

    const ribShape = new THREE.Shape();
    ribShape.moveTo(0, 2.42);
    ribShape.quadraticCurveTo(-0.028, 2.66, 0, 2.92);
    ribShape.quadraticCurveTo(0.028, 2.66, 0, 2.42);
    const rib = new THREE.Mesh(
      new THREE.ExtrudeGeometry(ribShape, {
        depth: 0.01,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.01,
        bevelSegments: 3,
        curveSegments: 32,
      }),
      goldSatin,
    );
    rib.position.z = 0.37;
    pivot.add(rib);
    const pointerGem = new THREE.Mesh(new THREE.SphereGeometry(0.062, 32, 20), ruby);
    pointerGem.scale.set(1, 1, 0.6);
    pointerGem.position.set(0, 2.42, 0.38);
    pivot.add(pointerGem);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), goldSatin);
    stem.position.set(0, 2.2, 0.29);
    pivot.add(stem);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), arcMaterial);
    bead.position.set(0, 2.12, 0.24);
    pivot.add(bead);

    const dustCount = 340;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (random() - 0.5) * 34;
      dustPositions[i * 3 + 1] = (random() - 0.5) * 22;
      dustPositions[i * 3 + 2] = -9 + random() * 10.5;
      dustSpeeds[i] = 0.002 + random() * 0.007;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        size: 0.075,
        map: radialTexture([
          [0, "rgba(255,230,180,1)"],
          [0.3, "rgba(255,190,110,.6)"],
          [1, "rgba(255,160,80,0)"],
        ]),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xffc878,
        opacity: 0.6,
      }),
    );
    scene.add(dust);

    composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.35, 1.1);
    const outputPass = new OutputPass();
    passes = [renderPass, bloomPass, outputPass];
    passes.forEach((pass) => composer?.addPass(pass));
    composer.setPixelRatio(pixelRatio);

    let currentMinutes = 1;
    let shownMinutes = 1;
    let dragging = false;
    let drawnArc = -1;
    let lastCycle = -1;
    let pulse = 0;
    let lastDegrees = 0;
    let accumulatedDegrees = 0;
    let startingMinutes = 1;
    let mouseX = 0;
    let mouseY = 0;

    const setDialMinutes = (value: number) => {
      const next = Math.max(0, Math.min(MAX_MINUTES, Math.round(value)));
      if (next !== currentMinutes) {
        pulse = 1;
        const valueElement = valueRef.current;
        if (valueElement) {
          valueElement.classList.remove("time-exchange-dial__value--bump");
          void valueElement.offsetWidth;
          valueElement.classList.add("time-exchange-dial__value--bump");
        }
      }
      currentMinutes = next;
      setMinutes(next);
      drawDisplay(next);
      canvas.setAttribute("aria-valuenow", String(next));
      canvas.setAttribute(
        "aria-valuetext",
        `${next} real minutes, ${next} game hours, ${next} days of lifespan forfeited`,
      );
      const dialMinute = next % 60 || (next > 0 ? 60 : 0);
      const cycle = Math.floor(Math.max(0, next - 1) / 60) * 60;
      ticks.forEach(({ mesh, base }, index) => {
        mesh.material = index + 1 <= dialMinute ? tickOn : base;
      });
      labels.forEach((label) => {
        if (cycle !== lastCycle || label.drawn === null) {
          drawLabel(label, label.minute + cycle);
        }
        label.mesh.material.color.set(
          label.minute <= dialMinute ? 0xffd890 : 0xa88a58,
        );
      });
      lastCycle = cycle;
    };
    addMinutesRef.current = (amount) => setDialMinutes(currentMinutes + amount);
    resetMinutesRef.current = () => setDialMinutes(1);

    const layout = () => {
      const bounds = container.getBoundingClientRect();
      const width = Math.floor(bounds.width);
      const height = Math.floor(bounds.height);
      const stageBounds = stage.getBoundingClientRect();
      if (width <= 0 || height <= 0 || stageBounds.width <= 0 || stageBounds.height <= 0) {
        return;
      }
      renderer.setSize(width, height, false);
      composer?.setSize(width, height);
      camera.aspect = width / height;
      const side = Math.max(1, Math.min(stageBounds.width, stageBounds.height));
      const distance =
        (height * 4.85) / (side * Math.tan((camera.fov / 2) * DEG));
      camera.position.set(0, 0, distance);
      camera.lookAt(0, 0, 0);
      const centerX = stageBounds.left - bounds.left + stageBounds.width / 2;
      const centerY = stageBounds.top - bounds.top + stageBounds.height / 2;
      camera.setViewOffset(
        width,
        height,
        width / 2 - centerX,
        height / 2 - centerY,
        width,
        height,
      );
      camera.updateProjectionMatrix();
      const aspect = width / height;
      if (aspect > 1) {
        backgroundTexture.repeat.set(1, 1 / aspect);
        backgroundTexture.offset.set(0, (1 - 1 / aspect) / 2);
      } else {
        backgroundTexture.repeat.set(aspect, 1);
        backgroundTexture.offset.set((1 - aspect) / 2, 0);
      }
    };

    const probe = (clientX: number, clientY: number) => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return null;
      const pointer = new THREE.Vector2(
        ((clientX - bounds.left) / bounds.width) * 2 - 1,
        -((clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(pointer, camera);
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(dial.quaternion);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, dial.position);
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(plane, hit)) return null;
      const localHit = dial.worldToLocal(hit.clone());
      let degrees = Math.atan2(localHit.x, localHit.y) / DEG;
      if (degrees < 0) degrees += 360;
      return { degrees, radius: Math.hypot(localHit.x, localHit.y) };
    };

    const onPointerDown = (event: PointerEvent) => {
      const point = probe(event.clientX, event.clientY);
      if (!point || point.radius > 4.9) return;
      dragging = true;
      lastDegrees = point.degrees;
      accumulatedDegrees = 0;
      startingMinutes = currentMinutes;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("time-exchange-dial__canvas--grabbing");
      canvas.focus({ preventScroll: true });
    };
    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width > 0 && bounds.height > 0) {
        mouseX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        mouseY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
      }
      const point = probe(event.clientX, event.clientY);
      if (!point) return;
      canvas.classList.toggle(
        "time-exchange-dial__canvas--can-grab",
        point.radius <= 4.9,
      );
      if (!dragging) return;
      let delta = point.degrees - lastDegrees;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      lastDegrees = point.degrees;
      accumulatedDegrees += delta;
      const before = currentMinutes;
      setDialMinutes(startingMinutes + Math.round(accumulatedDegrees / 6));
      if (currentMinutes !== before) navigator.vibrate?.(4);
    };
    const endDrag = () => {
      dragging = false;
      canvas.classList.remove("time-exchange-dial__canvas--grabbing");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowRight":
        case "ArrowUp":
          event.preventDefault();
          setDialMinutes(currentMinutes + 1);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          event.preventDefault();
          setDialMinutes(currentMinutes - 1);
          break;
        case "PageUp":
          event.preventDefault();
          setDialMinutes(currentMinutes + 10);
          break;
        case "PageDown":
          event.preventDefault();
          setDialMinutes(currentMinutes - 10);
          break;
        case "Home":
          event.preventDefault();
          setDialMinutes(0);
          break;
        case "End":
          event.preventDefault();
          setDialMinutes(MAX_MINUTES);
          break;
      }
    };

    const drawFrame = (now: number) => {
      frameId = 0;
      if (disposed || !visible) return;
      if (lastFrameTime > 0) {
        elapsed += Math.min((now - lastFrameTime) / 1000, 0.05);
      }
      lastFrameTime = now;
      const time = elapsed;
      shownMinutes += (currentMinutes - shownMinutes) * 0.16;
      if (Math.abs(currentMinutes - shownMinutes) < 0.002) shownMinutes = currentMinutes;
      const fraction =
        shownMinutes <= 0.0005
          ? 0
          : shownMinutes - Math.floor((shownMinutes - 1e-4) / 60) * 60;
      const angle = fraction * 6 * DEG;
      pivot.rotation.z = -angle;
      if (Math.abs(fraction - drawnArc) > 0.0005) {
        drawnArc = fraction;
        arc.geometry.dispose();
        arc.geometry = new THREE.TorusGeometry(
          2.12,
          0.042,
          12,
          256,
          Math.max(0.001, angle),
        );
        arc.rotation.z = Math.PI / 2 - Math.max(0.001, angle);
        arc.visible = angle > 0.002;
        bead.visible = shownMinutes > 0.01;
      }
      pulse *= 0.86;
      bead.scale.setScalar(1 + pulse * 0.6);
      arcMaterial.emissiveIntensity = 6.5 + Math.sin(time * 2.2) * 0.8 + pulse * 3;

      const intro = reduceMotion ? 1 : Math.min(1, time / 1.6);
      const ease = 1 - Math.pow(1 - intro, 3);
      dial.scale.setScalar(reduceMotion ? 1 : 0.9 + 0.1 * ease);
      dial.rotation.z = reduceMotion ? 0 : (1 - ease) * -0.35;
      if (!dragging && !reduceMotion) {
        dial.rotation.x +=
          (mouseY * 0.14 + Math.sin(time * 0.5) * 0.015 - dial.rotation.x) * 0.05;
        dial.rotation.y +=
          (mouseX * 0.18 + Math.cos(time * 0.4) * 0.02 - dial.rotation.y) * 0.05;
      }
      keyLight.position.set(
        -5 + Math.sin(time * 0.25) * 4,
        8 + Math.cos(time * 0.21) * 2,
        12,
      );

      if (!reduceMotion) {
        for (let i = 0; i < dustCount; i++) {
          dustPositions[i * 3 + 1] += dustSpeeds[i]!;
          dustPositions[i * 3] += Math.sin(time * 0.6 + i) * 0.0012;
          if (dustPositions[i * 3 + 1]! > 11) dustPositions[i * 3 + 1] = -11;
        }
        dustGeometry.attributes.position!.needsUpdate = true;
      }
      composer?.render();
      if (visible && !disposed) frameId = requestAnimationFrame(drawFrame);
    };

    const onResize = () => layout();
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    layout();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible && frameId === 0) {
          frameId = requestAnimationFrame(drawFrame);
        } else if (!visible && frameId !== 0) {
          cancelAnimationFrame(frameId);
          frameId = 0;
          lastFrameTime = 0;
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("lostpointercapture", endDrag);
    canvas.addEventListener("keydown", onKeyDown);

    const setDialMinutesInitial = () => setDialMinutes(1);
    setDialMinutesInitial();
    if ("fonts" in document) {
      void Promise.allSettled([
        document.fonts.load("600 40px Cinzel"),
        document.fonts.load('500 24px "Cormorant Garamond"'),
        document.fonts.load('600 24px "Cormorant Garamond"'),
      ]).then(() => {
        if (disposed) return;
        labels.forEach((label) => {
          label.drawn = null;
        });
        lastCycle = -1;
        setDialMinutes(currentMinutes);
      });
    }

    return () => {
      disposed = true;
      visible = false;
      if (frameId !== 0) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("lostpointercapture", endDrag);
      canvas.removeEventListener("keydown", onKeyDown);
      canvas.classList.remove(
        "time-exchange-dial__canvas--can-grab",
        "time-exchange-dial__canvas--grabbing",
      );
      addMinutesRef.current = () => {};
      resetMinutesRef.current = () => {};

      const collectResources = (object: THREE.Object3D) => {
        object.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
            geometries.add(child.geometry);
            const objectMaterials = Array.isArray(child.material)
              ? child.material
              : [child.material];
            objectMaterials.forEach((material) => {
              materials.add(material);
              Object.values(material).forEach((value) => {
                if (value instanceof THREE.Texture) textures.add(value);
              });
            });
          }
        });
      };
      collectResources(scene);
      if (environmentScene) collectResources(environmentScene);
      if (scene.background instanceof THREE.Texture) textures.add(scene.background);
      if (scene.environment instanceof THREE.Texture) textures.add(scene.environment);
      passes.forEach((pass) => pass.dispose());
      composer?.dispose();
      environmentTarget?.dispose();
      pmremGenerator?.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      scene.clear();
      scene.background = null;
      scene.environment = null;
      environmentScene?.clear();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="time-exchange-dial">
      <canvas
        ref={canvasRef}
        className="time-exchange-dial__canvas"
        tabIndex={0}
        role="slider"
        aria-label="Real time to exchange, in minutes"
        aria-valuemin={0}
        aria-valuemax={MAX_MINUTES}
        aria-valuenow={minutes}
      />
      <div className="time-exchange-dial__ui">
        <header className="time-exchange-dial__brand">
          <div className="time-exchange-dial__mark">ICHHA</div>
          <div className="time-exchange-dial__subtitle">The Time Exchange</div>
        </header>
        <div ref={stageRef} className="time-exchange-dial__stage" />
        <footer className="time-exchange-dial__panel">
          <div className="time-exchange-dial__ledger" aria-live="polite">
            <span className="time-exchange-dial__rule" />
            <div className="time-exchange-dial__ledger-body">
              <span className="time-exchange-dial__caption">Lifespan forfeited</span>
              <span ref={valueRef} className="time-exchange-dial__value">
                <span className="time-exchange-dial__number">
                  {String(minutes).padStart(2, "0")}
                </span>
                <span className="time-exchange-dial__unit">
                  {minutes === 1 ? "day" : "days"}
                </span>
              </span>
            </div>
            <span className="time-exchange-dial__rule time-exchange-dial__rule--right" />
          </div>
          <div className="time-exchange-dial__controls">
            <button type="button" aria-label="Add 5 minutes" onClick={() => addMinutesRef.current(5)}>
              +5 <small>MIN</small>
            </button>
            <button
              type="button"
              aria-label="Add 30 minutes"
              onClick={() => addMinutesRef.current(30)}
            >
              +30 <small>MIN</small>
            </button>
            <button
              type="button"
              aria-label="Add 60 minutes"
              onClick={() => addMinutesRef.current(60)}
            >
              +60 <small>MIN</small>
            </button>
            <button
              type="button"
              className="time-exchange-dial__reset"
              aria-label="Reset to one minute"
              onClick={() => resetMinutesRef.current()}
            >
              ↺ RESET
            </button>
          </div>
          <p className="time-exchange-dial__hint">
            Turn the dial to trade your hours · arrow keys to fine-tune
          </p>
        </footer>
      </div>
      {error && (
        <p role="alert" className="time-exchange-dial__error">
          {error}
        </p>
      )}
    </div>
  );
}
