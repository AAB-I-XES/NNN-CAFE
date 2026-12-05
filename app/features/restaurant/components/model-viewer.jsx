"use client";

/* eslint-disable react/no-unknown-property */
import {
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  useFBX,
  useGLTF,
} from "@react-three/drei";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import * as THREE from "three";

const FOV = 30;
const INTRO_SECONDS = 1.3;
const DRAG_SPEED = 0.01;
const PITCH_LIMIT = (65 * Math.PI) / 180;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const measured = new WeakMap();
const announced = new WeakSet();
const decorationPaths = [
  {
    position: [-1.42, 0.92, 0.68],
    drift: [-0.32, 0.2, 0.08],
    rotation: [0.1, 0.2, -0.15],
    turn: [0.34, 0.42, -0.52],
    scale: 0.12,
  },
  {
    position: [1.52, 0.34, -0.3],
    drift: [0.34, 0.18, -0.18],
    rotation: [0, 0.1, 0.2],
    turn: [-0.28, -0.48, 0.46],
    scale: -0.06,
  },
  {
    position: [-1.1, -0.98, -0.48],
    drift: [-0.24, -0.28, -0.12],
    rotation: [0.1, -0.2, 0.1],
    turn: [0.42, 0.28, 0.35],
    scale: 0.08,
  },
  {
    position: [0.9, -1.32, 0.56],
    drift: [0.28, -0.2, 0.12],
    rotation: [0.2, 0.3, -0.2],
    turn: [-0.38, 0.44, -0.28],
    scale: 0.14,
  },
  {
    position: [0.28, 1.56, -0.52],
    drift: [0.08, 0.28, -0.16],
    rotation: [0.1, -0.2, 0.35],
    turn: [0.26, 0.36, -0.34],
    scale: 0.16,
  },
  {
    position: [1.68, -0.48, -0.66],
    drift: [0.18, -0.12, 0.2],
    rotation: [-0.1, 0.2, -0.25],
    turn: [-0.22, -0.34, 0.3],
    scale: 0.16,
  },
];

const measure = (object, focusName) => {
  if (measured.has(object)) return measured.get(object);
  const focus = focusName ? object.getObjectByName(focusName) : object;
  if (!focus) {
    throw new Error(`Could not find the 3D model focus object "${focusName}".`);
  }
  const box = new THREE.Box3().setFromObject(focus);
  const extent = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(extent.x, extent.y, extent.z, 0.0001);
  const bounds = {
    scale,
    center,
    radius: (extent.length() / 2) * scale,
    floor: (extent.y / 2) * scale,
  };
  measured.set(object, bounds);
  return bounds;
};

const GltfModel = ({ url, children }) => {
  const { scene } = useGLTF(url, true, true);
  const object = useMemo(() => scene.clone(true), [scene]);
  return children(object);
};

const FbxModel = ({ url, children }) => {
  const fbx = useFBX(url);
  const object = useMemo(() => fbx.clone(true), [fbx]);
  return children(object);
};

const ObjModel = ({ url, children }) => {
  const obj = useLoader(OBJLoader, url);
  const object = useMemo(() => obj.clone(true), [obj]);
  return children(object);
};

const Dumpling = () => (
  <group scale={0.46}>
    <mesh position={[0, 0.08, 0]} scale={[1.1, 0.7, 0.95]} castShadow>
      <sphereGeometry args={[0.62, 20, 16]} />
      <meshStandardMaterial color="#f4d8ac" roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.48, 0]} scale={[0.2, 0.3, 0.2]} castShadow>
      <sphereGeometry args={[0.42, 14, 12]} />
      <meshStandardMaterial color="#f4d8ac" roughness={0.78} />
    </mesh>
    {[-0.42, -0.21, 0, 0.21, 0.42].map((angle) => (
      <mesh
        key={angle}
        position={[Math.sin(angle) * 0.37, 0.28, Math.cos(angle) * 0.37]}
        rotation={[0.35, angle, 0]}
        scale={[0.07, 0.25, 0.07]}
      >
        <sphereGeometry args={[0.5, 10, 8]} />
        <meshStandardMaterial color="#e8c99a" roughness={0.82} />
      </mesh>
    ))}
  </group>
);

const NoodleNest = () => (
  <group scale={0.52} rotation={[0.15, 0.2, -0.1]}>
    <mesh position={[0, -0.08, 0]} scale={[1, 0.3, 1]}>
      <sphereGeometry args={[0.42, 18, 12]} />
      <meshStandardMaterial color="#d99542" roughness={0.7} />
    </mesh>
    {[0, 1, 2].map((index) => (
      <mesh
        key={index}
        position={[0, index * 0.025, 0]}
        rotation={[0.05 + index * 0.12, index * 0.5, 0.12]}
      >
        <torusGeometry args={[0.3 - index * 0.035, 0.045, 8, 24]} />
        <meshStandardMaterial color="#f0c875" roughness={0.55} />
      </mesh>
    ))}
    <mesh position={[0.1, 0.09, 0.02]}>
      <sphereGeometry args={[0.09, 12, 8]} />
      <meshStandardMaterial color="#7a9c45" roughness={0.6} />
    </mesh>
  </group>
);

const SpringRoll = () => (
  <group scale={0.52} rotation={[0.1, 0.2, -0.75]}>
    <mesh castShadow>
      <capsuleGeometry args={[0.15, 0.72, 6, 12]} />
      <meshStandardMaterial color="#d89a47" roughness={0.66} />
    </mesh>
    <mesh position={[0, 0.42, 0]} scale={[0.8, 0.38, 0.8]}>
      <sphereGeometry args={[0.17, 12, 8]} />
      <meshStandardMaterial color="#63843a" roughness={0.7} />
    </mesh>
  </group>
);

const Mushroom = () => (
  <group scale={0.48}>
    <mesh position={[0, 0.12, 0]} scale={[1, 0.48, 1]} castShadow>
      <sphereGeometry args={[0.48, 18, 14]} />
      <meshStandardMaterial color="#9b5b39" roughness={0.62} />
    </mesh>
    <mesh position={[0, -0.17, 0]} scale={[0.72, 0.75, 0.72]} castShadow>
      <cylinderGeometry args={[0.13, 0.19, 0.46, 16]} />
      <meshStandardMaterial color="#f0d7b2" roughness={0.75} />
    </mesh>
  </group>
);

const Model = ({ url, children }) => {
  const extension = url.split("?")[0].split(".").pop().toLowerCase();
  if (extension === "fbx") return <FbxModel url={url}>{children}</FbxModel>;
  if (extension === "obj") return <ObjModel url={url}>{children}</ObjModel>;
  return <GltfModel url={url}>{children}</GltfModel>;
};

const ModelDecoration = ({ url, scale }) => (
  <Model url={url}>
    {(object) => {
      const bounds = measure(object);
      return (
        <group
          scale={bounds.scale * scale}
          position={[
            -bounds.center.x * bounds.scale * scale,
            -bounds.center.y * bounds.scale * scale,
            -bounds.center.z * bounds.scale * scale,
          ]}
        >
          <primitive object={object} />
        </group>
      );
    }}
  </Model>
);

const Exposure = ({ value }) => {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = value;
    invalidate();
  }, [gl, value, invalidate]);
  return null;
};

const Refresh = () => {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  });
  return null;
};

const Lighting = ({ environment, intensity }) => {
  const previous = useRef(environment);
  useEffect(() => {
    previous.current = environment;
  });
  const fallback =
    previous.current !== environment && previous.current !== "none" ? (
      <Environment
        preset={previous.current}
        environmentIntensity={intensity}
      />
    ) : null;
  return (
    <Suspense fallback={fallback}>
      {environment !== "none" && (
        <Environment preset={environment} environmentIntensity={intensity} />
      )}
      <Refresh />
    </Suspense>
  );
};

const Stage = ({
  object,
  focusName,
  settingsRef,
  visibleRef,
  scrollProgressRef,
  onReady,
}) => {
  const { camera, gl, size, invalidate } = useThree();
  const placeRef = useRef(null);
  const scrollRootRef = useRef(null);
  const floatRef = useRef(null);
  const tiltRef = useRef(null);
  const spinRef = useRef(null);
  const decorationsRef = useRef(null);
  const bounds = useMemo(() => measure(object, focusName), [object, focusName]);
  const motionRef = useRef(null);

  if (!motionRef.current) {
    const settings = settingsRef.current;
    motionRef.current = {
      yaw: toRadians(settings.startAngle),
      pitch: toRadians(settings.tilt),
      yawVelocity: 0,
      pitchVelocity: 0,
      pointerX: 0,
      pointerY: 0,
      zoom: 1,
      zoomGoal: 1,
      tiltX: 0,
      tiltY: 0,
      tiltGoalX: 0,
      tiltGoalY: 0,
      spinSpeed: 0,
      scrollBoost: 0,
      lastScrollProgress: null,
      idle: 0,
      dragging: false,
      intro: settings.intro === "none" ? 1 : 0,
      clock: 0,
      reset: null,
    };
  }
  const motion = motionRef.current;

  useEffect(() => {
    if (announced.has(object)) return;
    announced.add(object);
    onReady?.();
  }, [object, onReady]);

  useEffect(() => {
    const element = gl.domElement;
    const pointers = new Map();
    let pinchStart = 0;
    let zoomStart = 1;
    const wake = () => invalidate();

    const onDown = (event) => {
      const settings = settingsRef.current;
      pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        t: event.timeStamp,
      });
      if (settings.scrollOnlyOnDesktop) {
        motion.idle = 0;
        wake();
        return;
      }
      if (pointers.size === 2 && settings.zoom) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        zoomStart = motion.zoomGoal;
        motion.dragging = false;
      } else if (
        pointers.size === 1 &&
        settings.dragRotate &&
        (event.pointerType !== "mouse" || event.button === 0)
      ) {
        motion.dragging = true;
        motion.yawVelocity = 0;
        motion.pitchVelocity = 0;
        element.setPointerCapture?.(event.pointerId);
        element.style.cursor = "grabbing";
      }
      motion.idle = 0;
      wake();
    };

    const onMove = (event) => {
      const settings = settingsRef.current;
      const rect = element.getBoundingClientRect();
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        motion.pointerX = nx;
        motion.pointerY = ny;
        motion.tiltGoalX = settings.scrollOnlyOnDesktop
          ? 0
          : ny * settings.hoverTilt * 0.6;
        motion.tiltGoalY = settings.scrollOnlyOnDesktop
          ? 0
          : nx * settings.hoverTilt;
      }
      const last = pointers.get(event.pointerId);
      if (last) {
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        const elapsed = Math.max((event.timeStamp - last.t) / 1000, 1 / 240);
        last.x = event.clientX;
        last.y = event.clientY;
        last.t = event.timeStamp;
        if (pointers.size === 2 && settings.zoom && pinchStart > 0) {
          const [a, b] = [...pointers.values()];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          motion.zoomGoal = THREE.MathUtils.clamp(
            (zoomStart * distance) / pinchStart,
            settings.minZoom,
            settings.maxZoom,
          );
        } else if (motion.dragging) {
          motion.yaw += dx * DRAG_SPEED;
          motion.yawVelocity =
            motion.yawVelocity * 0.4 + ((dx * DRAG_SPEED) / elapsed) * 0.6;
          if (!settings.turntable) {
            motion.pitch = THREE.MathUtils.clamp(
              motion.pitch + dy * DRAG_SPEED,
              -PITCH_LIMIT,
              PITCH_LIMIT,
            );
            motion.pitchVelocity =
              motion.pitchVelocity * 0.4 +
              ((dy * DRAG_SPEED) / elapsed) * 0.6;
          }
          motion.idle = 0;
        }
      }
      wake();
    };

    const onUp = (event) => {
      const last = pointers.get(event.pointerId);
      if (last && event.timeStamp - last.t > 80) {
        motion.yawVelocity = 0;
        motion.pitchVelocity = 0;
      }
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (pointers.size === 0) {
        motion.dragging = false;
        element.style.cursor = "";
      }
      wake();
    };

    const onLeave = () => {
      motion.pointerX = 0;
      motion.pointerY = 0;
      motion.tiltGoalX = 0;
      motion.tiltGoalY = 0;
      wake();
    };

    const onWheel = (event) => {
      const settings = settingsRef.current;
      if (!settings.zoom || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      motion.zoomGoal = THREE.MathUtils.clamp(
        motion.zoomGoal * Math.exp(-event.deltaY * 0.01),
        settings.minZoom,
        settings.maxZoom,
      );
      motion.idle = 0;
      wake();
    };

    const onDoubleClick = () => {
      const settings = settingsRef.current;
      if (settings.scrollOnlyOnDesktop || !settings.resetOnDoubleClick) return;
      const turns = Math.round(
        (motion.yaw - toRadians(settings.startAngle)) / (Math.PI * 2),
      );
      motion.reset = {
        yaw: toRadians(settings.startAngle) + turns * Math.PI * 2,
        pitch: toRadians(settings.tilt),
      };
      motion.zoomGoal = 1;
      motion.yawVelocity = 0;
      motion.pitchVelocity = 0;
      motion.idle = 0;
      wake();
    };

    element.addEventListener("pointerdown", onDown);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onUp);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("dblclick", onDoubleClick);
    return () => {
      element.removeEventListener("pointerdown", onDown);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onUp);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("dblclick", onDoubleClick);
    };
  }, [gl, invalidate, settingsRef, motion]);

  useFrame((_, delta) => {
    const place = placeRef.current;
    const scrollRoot = scrollRootRef.current;
    const floatGroup = floatRef.current;
    const tiltGroup = tiltRef.current;
    const spinGroup = spinRef.current;
    const decorations = decorationsRef.current;
    if (
      !place ||
      !scrollRoot ||
      !floatGroup ||
      !tiltGroup ||
      !spinGroup ||
      !decorations
    ) {
      return;
    }
    const settings = settingsRef.current;
    const dt = Math.min(delta, 0.05);
    motion.clock += dt;
    motion.idle += dt;
    const scrollProgress = scrollProgressRef.current.progress;
    const reduce = settings.reducedMotion;
    const desktopScrollOnly = settings.scrollOnlyOnDesktop;
    const scrollDelta =
      motion.lastScrollProgress === null
        ? 0
        : Math.abs(scrollProgress - motion.lastScrollProgress);
    motion.lastScrollProgress = scrollProgress;
    const scrollRate = scrollDelta / Math.max(dt, 0.001);
    const scrollBoostTarget =
      desktopScrollOnly && !reduce
        ? THREE.MathUtils.clamp(scrollRate * 0.75, 0, 1.6)
        : 0;
    motion.scrollBoost +=
      (scrollBoostTarget - motion.scrollBoost) *
      (1 - Math.exp(-dt * (scrollBoostTarget > motion.scrollBoost ? 12 : 2)));
    if (motion.intro < 1) {
      motion.intro = reduce
        ? 1
        : Math.min(1, motion.intro + dt / INTRO_SECONDS);
    }
    const eased = 1 - Math.pow(1 - motion.intro, 3);

    if (motion.reset) {
      motion.yaw +=
        (motion.reset.yaw - motion.yaw) * (1 - Math.exp(-dt * 7));
      motion.pitch +=
        (motion.reset.pitch - motion.pitch) * (1 - Math.exp(-dt * 7));
      if (
        Math.abs(motion.reset.yaw - motion.yaw) < 0.001 &&
        Math.abs(motion.reset.pitch - motion.pitch) < 0.001
      ) {
        motion.reset = null;
      }
    } else if (!motion.dragging) {
      const decay = Math.exp(-dt * 4.5);
      motion.yaw += motion.yawVelocity * dt;
      motion.pitch = THREE.MathUtils.clamp(
        motion.pitch + motion.pitchVelocity * dt,
        -PITCH_LIMIT,
        PITCH_LIMIT,
      );
      motion.yawVelocity *= decay;
      motion.pitchVelocity *= decay;
      if (settings.turntable) {
        motion.pitch +=
          (toRadians(settings.tilt) - motion.pitch) * (1 - Math.exp(-dt * 4));
      }
    }

    const spinning =
      settings.autoRotate &&
      !reduce &&
      !motion.dragging &&
      motion.idle > settings.autoRotateDelay;
    motion.spinSpeed +=
      ((spinning ? settings.autoRotateSpeed + motion.scrollBoost : 0) -
        motion.spinSpeed) *
      (1 - Math.exp(-dt * 2));
    motion.yaw += motion.spinSpeed * dt;

    motion.zoom += (motion.zoomGoal - motion.zoom) * (1 - Math.exp(-dt * 8));
    motion.tiltX +=
      (motion.tiltGoalX - motion.tiltX) * (1 - Math.exp(-dt * 6));
    motion.tiltY +=
      (motion.tiltGoalY - motion.tiltY) * (1 - Math.exp(-dt * 6));

    const aspect = size.width / Math.max(size.height, 1);
    const halfView = Math.tan(toRadians(FOV) / 2);
    const fitDistance =
      bounds.radius /
      (Math.max(settings.fit, 0.05) * halfView * Math.min(1, aspect));
    const distance = fitDistance / motion.zoom;
    camera.position.set(0, 0, distance);
    camera.near = distance / 50;
    camera.far = distance * 50;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const halfHeight = fitDistance * halfView;
    place.position.set(
      settings.offsetX * halfHeight * aspect,
      settings.offsetY * halfHeight,
      0,
    );
    scrollRoot.position.y = -scrollProgress * 0.18;
    scrollRoot.rotation.z = scrollProgress * 0.12;
    scrollRoot.scale.setScalar(1 - scrollProgress * 0.08);
    decorations.children.forEach((decoration, index) => {
      const path = decorationPaths[index];
      if (!path) return;
      const phase = motion.clock * (1.2 + index * 0.17) + index;
      const bob = reduce
        ? 0
        : Math.sin(phase) *
          settings.float *
          (desktopScrollOnly ? 0.48 : 0.28);
      const pointerReach = desktopScrollOnly ? 0.08 + index * 0.018 : 0;
      const sway = !reduce
        ? Math.cos(phase * 0.7) *
          (desktopScrollOnly ? 0.2 + index * 0.018 : 0.12 + index * 0.012)
        : 0;
      const independentSpin = !reduce
        ? motion.clock * (index % 2 === 0 ? 0.28 : -0.34)
        : 0;
      const wobble = !reduce
        ? Math.sin(phase * 0.8) * (0.16 + index * 0.025)
        : 0;
      decoration.position.set(
        path.position[0] +
          path.drift[0] * scrollProgress +
          Math.sin(phase * 0.63) * (desktopScrollOnly ? 0.12 : 0.08) +
          motion.pointerX * pointerReach,
        path.position[1] +
          path.drift[1] * scrollProgress +
          bob +
          sway +
          motion.pointerY * pointerReach,
        path.position[2] +
          path.drift[2] * scrollProgress +
          Math.cos(phase * 0.51) * 0.1,
      );
      decoration.rotation.set(
        path.rotation[0] + path.turn[0] * scrollProgress + wobble,
        path.rotation[1] +
          path.turn[1] * scrollProgress +
          independentSpin +
          motion.pointerX * pointerReach,
        path.rotation[2] +
          path.turn[2] * scrollProgress +
          Math.cos(phase) * wobble,
      );
      decoration.scale.setScalar(
        1 +
          Math.sin(scrollProgress * Math.PI) * path.scale +
          (desktopScrollOnly && !reduce ? Math.sin(phase) * 0.04 : 0),
      );
    });
    const rise =
      settings.intro === "rise" ? (1 - eased) * -0.45 : 0;
    const grow = settings.intro === "rise" ? 0.9 + 0.1 * eased : 1;
    const twist =
      settings.intro === "spin"
        ? (1 - eased) * -Math.PI * 1.2
        : settings.intro === "rise"
          ? (1 - eased) * -0.5
          : 0;
    const bob = reduce ? 0 : Math.sin(motion.clock * 1.3) * settings.float * 0.06;
    floatGroup.position.y = rise + (desktopScrollOnly ? 0 : bob);
    floatGroup.scale.setScalar(grow);
    tiltGroup.rotation.set(
      desktopScrollOnly ? 0 : motion.tiltX,
      desktopScrollOnly ? 0 : motion.tiltY,
      0,
    );
    spinGroup.rotation.set(
      desktopScrollOnly ? toRadians(settings.tilt) : motion.pitch,
      motion.yaw + twist,
      0,
      "YXZ",
    );
    decorations.rotation.set(0, 0, 0);

    const settling =
      motion.intro < 1 ||
      motion.dragging ||
      !!motion.reset ||
      Math.abs(motion.yawVelocity) + Math.abs(motion.pitchVelocity) > 0.0005 ||
      Math.abs(motion.zoomGoal - motion.zoom) > 0.0005 ||
      Math.abs(motion.tiltGoalX - motion.tiltX) +
        Math.abs(motion.tiltGoalY - motion.tiltY) >
        0.0005 ||
      motion.spinSpeed > 0.0005 ||
      (settings.autoRotate && !reduce) ||
      motion.scrollBoost > 0.01 ||
      (settings.float > 0 && !reduce);
    if (settling && visibleRef.current) invalidate();
  });

  return (
    <group ref={placeRef}>
      <group ref={scrollRootRef}>
        <group ref={floatRef}>
          <group ref={tiltRef}>
            <group ref={spinRef}>
              <group
                scale={bounds.scale}
                position={[
                  -bounds.center.x * bounds.scale,
                  -bounds.center.y * bounds.scale,
                  -bounds.center.z * bounds.scale,
                ]}
              >
                <primitive object={object} />
              </group>
            </group>
            <group ref={decorationsRef}>
              <group>
                <Dumpling />
              </group>
              <group>
                <ModelDecoration
                  url="/THIRD/Ketchup%20Bottle%20by%20Quaternius%20-%207jYoKP9lKw.glb"
                  scale={0.4}
                />
              </group>
              <group>
                <ModelDecoration
                  url="/THIRD/Donut%20by%20Quaternius%20-%20UQRRrsP3wj.glb"
                  scale={0.38}
                />
              </group>
              <group>
                <NoodleNest />
              </group>
              <group>
                <SpringRoll />
              </group>
              <group>
                <Mushroom />
              </group>
            </group>
          </group>
        </group>
      </group>
      {settingsRef.current.shadow && (
        <ContactShadows
          position={[0, -bounds.floor - 0.08, 0]}
          opacity={settingsRef.current.shadowOpacity}
          scale={bounds.radius * 4}
          blur={2.6}
          far={bounds.floor * 2 + 0.5}
          resolution={512}
          color="#000000"
        />
      )}
    </group>
  );
};

const ModelViewer = ({
  url,
  focusName,
  width = 400,
  height = 400,
  environment = "studio",
  environmentIntensity = 1,
  exposure = 1,
  autoRotate = true,
  autoRotateSpeed = 0.4,
  autoRotateDelay = 2,
  dragRotate = true,
  turntable = false,
  zoom = true,
  minZoom = 0.7,
  maxZoom = 2,
  hoverTilt = 0.15,
  float = 0.3,
  shadow = true,
  shadowOpacity = 0.45,
  intro = "rise",
  startAngle = -30,
  tilt = 10,
  offsetX = 0,
  offsetY = 0,
  fit = 0.8,
  resetOnDoubleClick = true,
  className = "",
  style,
  scrollMotion = true,
  scrollOnlyOnDesktop = false,
  onModelLoaded,
  ref = undefined,
}) => {
  const glRef = useRef(null);
  const invalidateRef = useRef(null);
  const containerRef = useRef(null);
  const scrollProgressRef = useRef({ progress: 0 });
  const visibleRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const settings = {
    autoRotate,
    autoRotateSpeed,
    autoRotateDelay: Math.max(0, autoRotateDelay),
    dragRotate,
    turntable,
    zoom,
    minZoom: Math.min(minZoom, maxZoom),
    maxZoom: Math.max(minZoom, maxZoom),
    hoverTilt: Math.max(0, hoverTilt),
    float: Math.max(0, float),
    shadow,
    shadowOpacity,
    intro,
    scrollOnlyOnDesktop: scrollOnlyOnDesktop && isDesktop,
    startAngle,
    tilt,
    offsetX,
    offsetY,
    fit,
    resetOnDoubleClick,
    reducedMotion:
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useImperativeHandle(
    ref,
    () => ({
      capture: (type = "image/png") =>
        glRef.current?.domElement.toDataURL(type) ?? null,
    }),
    [],
  );

  useEffect(() => {
    setReady(false);
  }, [url]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const updateDesktop = () => setIsDesktop(mediaQuery.matches);
    updateDesktop();
    mediaQuery.addEventListener("change", updateDesktop);
    return () => mediaQuery.removeEventListener("change", updateDesktop);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const observer = new IntersectionObserver((entries) => {
      visibleRef.current = entries.some((entry) => entry.isIntersecting);
      if (visibleRef.current) invalidateRef.current?.();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const section = container?.closest("section");
    if (
      !scrollMotion ||
      !container ||
      !section ||
      settingsRef.current.reducedMotion
    ) {
      return undefined;
    }

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.to(scrollProgressRef.current, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: () => invalidateRef.current?.(),
        },
      });
    }, container);

    return () => {
      context.revert();
      scrollProgressRef.current.progress = 0;
      invalidateRef.current?.();
    };
  }, [scrollMotion]);

  const handleReady = useCallback(() => {
    setReady(true);
    onModelLoaded?.();
  }, [onModelLoaded]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: "relative", width, height, ...style }}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: FOV, position: [0, 0, 6], near: 0.01, far: 100 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={(state) => {
          glRef.current = state.gl;
          invalidateRef.current = state.invalidate;
        }}
        style={{
          touchAction: "pan-y",
          cursor:
            dragRotate && !(scrollOnlyOnDesktop && isDesktop)
              ? "grab"
              : "default",
          opacity: ready || intro === "none" ? 1 : 0,
          transition: intro === "none" ? "none" : "opacity 0.6s ease",
        }}
      >
        <Exposure value={exposure} />
        <directionalLight position={[3, 5, 4]} intensity={0.6} />
        <Lighting environment={environment} intensity={environmentIntensity} />
        <Suspense fallback={null}>
          {url && (
            <Model url={url}>
              {(object) => (
                <Stage
                  object={object}
                  focusName={focusName}
                  settingsRef={settingsRef}
                  visibleRef={visibleRef}
                  scrollProgressRef={scrollProgressRef}
                  onReady={handleReady}
                />
              )}
            </Model>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};

export default ModelViewer;
