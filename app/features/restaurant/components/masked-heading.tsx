"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { gsap } from "gsap";
import "./masked-heading.css";

type MaskedHeadingProps = {
  text: string;
  src: string;
  className?: string;
  fillScale?: number;
  parallax?: number;
  reveal?: "scale" | "rise" | "none";
  trigger?: "mount" | "view";
  duration?: number;
  stagger?: number;
  spotlight?: boolean;
  spotlightRadius?: number;
  outline?: boolean;
  outlineColor?: string;
  outlineWidth?: number;
  textScale?: number;
};

type Glyph = { char: string; word: number };
type GlyphBox = {
  x: number;
  y: number;
  width: number;
  centerX: number;
  centerY: number;
  lineCenter: number;
};
type GlyphState = { x: number; y: number; scale: number };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const spotMask = `radial-gradient(circle var(--mh-spot-r, 160px) at var(--mh-spot-x, 50%) var(--mh-spot-y, 50%), ${Array.from(
  { length: 9 },
  (_, index) => {
    const t = index / 8;
    const u = clamp((t - 0.1) / 0.9, 0, 1);
    const opacity = u * u * u * (u * (u * 6 - 15) + 10);
    return `rgba(0, 0, 0, ${opacity.toFixed(3)}) ${(t * 100).toFixed(1)}%`;
  },
).join(", ")})`;

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export function MaskedHeading({
  text,
  src,
  className = "",
  fillScale = 1.3,
  parallax = 18,
  reveal = "scale",
  trigger = "view",
  duration = 1.1,
  stagger = 0.09,
  spotlight = true,
  spotlightRadius = 180,
  outline = true,
  outlineColor = "rgb(255 250 247 / 35%)",
  outlineWidth = 1,
  textScale = 0.115,
}: MaskedHeadingProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const revealRef = useRef<HTMLSpanElement>(null);
  const clipRef = useRef<HTMLSpanElement>(null);
  const mediaRef = useRef<HTMLSpanElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const baselineRefs = useRef<Array<HTMLElement | null>>([]);
  const glyphRefs = useRef<Array<SVGTextElement | null>>([]);
  const outlineRefs = useRef<Array<SVGTextElement | null>>([]);
  const boxesRef = useRef<Array<GlyphBox | undefined>>([]);
  const statesRef = useRef<GlyphState[]>([]);
  const wakeRef = useRef<() => void>(() => {});
  const id = `masked-heading-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const glyphs = useMemo(
    () =>
      words.flatMap((word, wordIndex) =>
        Array.from(word, (char) => ({ char, word: wordIndex })),
      ),
    [words],
  );

  const syncGlyphs = useCallback(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;

    root.style.fontSize = `${clamp(root.clientWidth * textScale, 20, 200)}px`;
    const font = window.getComputedStyle(measure);
    const fontSize = Number.parseFloat(font.fontSize) || 48;
    const rootRect = root.getBoundingClientRect();
    const ratio = root.offsetWidth ? rootRect.width / root.offsetWidth || 1 : 1;
    const range = document.createRange();
    const boxes: Array<GlyphBox | undefined> = [];
    let glyphIndex = 0;

    wordRefs.current.forEach((word, wordIndex) => {
      const baseline = baselineRefs.current[wordIndex];
      const node = word?.firstChild;
      if (!word || !baseline || !node || node.nodeType !== Node.TEXT_NODE) {
        glyphIndex += Array.from(word?.textContent ?? "").length;
        return;
      }

      const wordRect = word.getBoundingClientRect();
      let offset = 0;
      for (const char of Array.from(node.textContent ?? "")) {
        range.setStart(node, offset);
        range.setEnd(node, offset + char.length);
        offset += char.length;
        const rect = range.getBoundingClientRect();
        const x = word.offsetLeft + (rect.left - wordRect.left) / ratio;
        const width = rect.width / ratio;
        const y = baseline.offsetTop;
        boxes[glyphIndex] = {
          x,
          y,
          width,
          centerX: x + width / 2,
          centerY: y - fontSize * 0.36,
          lineCenter: 0,
        };
        glyphIndex += 1;
      }
    });

    const lines = new Map<number, { left: number; right: number }>();
    boxes.forEach((box) => {
      if (!box) return;
      const line = lines.get(box.y) ?? { left: Infinity, right: -Infinity };
      line.left = Math.min(line.left, box.x);
      line.right = Math.max(line.right, box.x + box.width);
      lines.set(box.y, line);
    });
    boxes.forEach((box) => {
      if (!box) return;
      const line = lines.get(box.y);
      if (line) box.lineCenter = (line.left + line.right) / 2;
    });
    boxesRef.current = boxes;

    const copyFont = (element: SVGTextElement | null) => {
      if (!element) return;
      element.style.fontFamily = font.fontFamily;
      element.style.fontSize = font.fontSize;
      element.style.fontWeight = font.fontWeight;
      element.style.fontStyle = font.fontStyle;
      element.style.letterSpacing = font.letterSpacing;
    };

    boxes.forEach((box, index) => {
      if (!box) return;
      for (const element of [glyphRefs.current[index], outlineRefs.current[index]]) {
        if (!element) continue;
        element.setAttribute("x", box.x.toFixed(2));
        element.setAttribute("y", String(box.y));
        copyFont(element);
      }
    });
    renderGlyphs();
    placeMedia();
  }, [textScale]);

  const renderGlyphs = useCallback(() => {
    glyphRefs.current.forEach((glyph, index) => {
      if (!glyph) return;
      const box = boxesRef.current[index];
      const state = statesRef.current[index];
      if (!box || !state || (state.x === 0 && state.y === 0 && state.scale === 1)) {
        glyph.removeAttribute("transform");
        return;
      }
      const scale = Math.max(state.scale, 0.0001);
      const x = box.centerX * (1 - scale) + state.x * (box.centerX - box.lineCenter);
      const y = box.centerY * (1 - scale) + state.y;
      glyph.setAttribute(
        "transform",
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`,
      );
    });
  }, []);

  const placeMedia = useCallback(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    if (!root || !media) return;

    const scale = Math.max(1, fillScale);
    const offset = mediaOffsetRef.current;
    const maxX = ((scale - 1) / 2) * root.clientWidth;
    const maxY = ((scale - 1) / 2) * root.clientHeight;
    media.style.transform = `translate3d(${clamp(offset.x, -maxX, maxX).toFixed(2)}px, ${clamp(offset.y, -maxY, maxY).toFixed(2)}px, 0) scale(${scale})`;

    if (spotlight && clipRef.current) {
      clipRef.current.style.setProperty("--mh-spot-x", `${offset.spotX.toFixed(1)}px`);
      clipRef.current.style.setProperty("--mh-spot-y", `${offset.spotY.toFixed(1)}px`);
    }
  }, [fillScale, spotlight]);

  const mediaOffsetRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, spotX: 0, spotY: 0 });

  useIsomorphicLayoutEffect(() => {
    syncGlyphs();
  }, [syncGlyphs, glyphs]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let alive = true;
    let visible = true;
    let needsSync = false;
    let raf = 0;
    let previousTime = 0;
    let clock = 0;
    let hovering = false;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const offset = mediaOffsetRef.current;
    const resizeObserver = new ResizeObserver(() => {
      needsSync = true;
      wake();
    });
    resizeObserver.observe(root);
    void document.fonts.ready.then(() => {
      if (alive) syncGlyphs();
    });

    const frame = (time: number) => {
      raf = 0;
      if (needsSync) {
        needsSync = false;
        syncGlyphs();
      }

      const delta = previousTime
        ? Math.min(0.05, (time - previousTime) / 1000)
        : 0;
      previousTime = time;
      if (motionQuery.matches) {
        offset.x = 0;
        offset.y = 0;
      } else {
        clock += delta;
        const ease = 1 - Math.exp(-delta / 0.18);
        offset.x += (offset.targetX - offset.x) * ease;
        offset.y += (offset.targetY - offset.y) * ease;
      }

      if (spotlight) {
        const targetX = hovering
          ? offset.spotX
          : root.clientWidth * (0.5 + 0.36 * Math.sin(clock * 0.37));
        const targetY = hovering
          ? offset.spotY
          : root.clientHeight * (0.5 + 0.22 * Math.sin(clock * 0.61));
        const ease = 1 - Math.exp(-delta / (hovering ? 0.12 : 0.6));
        offset.spotX += (targetX - offset.spotX) * ease;
        offset.spotY += (targetY - offset.spotY) * ease;
      }

      placeMedia();
      if (visible && !motionQuery.matches && alive) {
        raf = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (raf || !alive) return;
      previousTime = 0;
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const x = (event.clientX - rect.left) / (rect.width || 1);
      const y = (event.clientY - rect.top) / (rect.height || 1);
      offset.targetX = clamp(x * 2 - 1, -1, 1) * -parallax;
      offset.targetY = clamp(y * 2 - 1, -1, 1) * -parallax;
      offset.spotX = x * root.clientWidth;
      offset.spotY = y * root.clientHeight;
    };

    const onPointerEnter = (event: PointerEvent) => {
      hovering = event.pointerType !== "touch";
      onPointerMove(event);
      wake();
    };
    const onPointerLeave = () => {
      hovering = false;
      offset.targetX = 0;
      offset.targetY = 0;
      wake();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });

    observer.observe(root);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      resizeObserver.disconnect();
      observer.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [parallax, placeMedia, spotlight, syncGlyphs]);

  useEffect(() => {
    wakeRef.current();
  });

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const revealLayer = revealRef.current;
    if (!root || !revealLayer) return;

    const states = glyphs.map(() => ({ x: 0, y: 0, scale: 1 }));
    statesRef.current = states;
    const renderRestingState = () => {
      const fontSize = Number.parseFloat(window.getComputedStyle(root).fontSize) || 48;
      states.forEach((state) => {
        state.x = 0;
        state.y = reveal === "rise" ? fontSize * 1.15 : fontSize * 0.1;
        state.scale = reveal === "scale" ? 0 : 1;
      });
      renderGlyphs();
    };
    const animate = () => {
      const fontSize = Number.parseFloat(window.getComputedStyle(root).fontSize) || 48;
      const initialY = reveal === "rise" ? fontSize * 1.15 : fontSize * 0.1;
      gsap.fromTo(
        states,
        { x: 0, y: initialY, scale: reveal === "scale" ? 0 : 1 },
        {
          x: 0,
          y: 0,
          scale: 1,
          duration,
          stagger: (index) => (glyphs[index]?.word ?? 0) * stagger,
          ease: "expo.out",
          overwrite: "auto",
          onUpdate: renderGlyphs,
        },
      );
      renderGlyphs();
    };
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reveal === "none" || reducedMotion) {
      states.forEach((state) => {
        state.x = 0;
        state.y = 0;
        state.scale = 1;
      });
      renderGlyphs();
      return;
    }

    if (trigger === "mount") {
      renderRestingState();
      animate();
      return () => gsap.killTweensOf(states);
    }

    renderRestingState();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        animate();
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      gsap.killTweensOf(states);
    };
  }, [duration, glyphs, renderGlyphs, reveal, stagger, trigger]);

  return (
    <span ref={rootRef} className={`masked-heading ${className}`.trim()}>
      <span ref={measureRef} className="masked-heading__measure">
        {words.map((word, wordIndex) => (
          <span
            key={`${word}-${wordIndex}`}
            ref={(element) => {
              wordRefs.current[wordIndex] = element;
            }}
            className="masked-heading__word"
          >
            {word}
            <i
              ref={(element) => {
                baselineRefs.current[wordIndex] = element;
              }}
              className="masked-heading__baseline"
            />
          </span>
        ))}
      </span>

      <svg className="masked-heading__defs" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            {glyphs.map((glyph, index) => (
              <text
                key={`${glyph.char}-${index}`}
                ref={(element) => {
                  glyphRefs.current[index] = element;
                }}
              >
                {glyph.char}
              </text>
            ))}
          </clipPath>
        </defs>
      </svg>

      <span ref={revealRef} className="masked-heading__reveal">
        <span
          ref={clipRef}
          className="masked-heading__clip"
          style={{
            clipPath: `url(#${id})`,
            "--mh-spot-r": `${Math.max(1, spotlightRadius)}px`,
          } as React.CSSProperties}
        >
          <span ref={mediaRef} className="masked-heading__media">
            <img className="masked-heading__source" src={src} alt="" draggable={false} />
          </span>
          {spotlight ? (
            <>
              <span
                className="masked-heading__spot masked-heading__spot--tone"
                style={{ maskImage: spotMask, WebkitMaskImage: spotMask }}
              />
              <span
                className="masked-heading__spot masked-heading__spot--shade"
                style={{ maskImage: spotMask, WebkitMaskImage: spotMask }}
              />
            </>
          ) : null}
        </span>
      </span>

      {outline ? (
        <svg className="masked-heading__outline" aria-hidden="true" focusable="false">
          {glyphs.map((glyph, index) => (
            <text
              key={`${glyph.char}-${index}`}
              ref={(element) => {
                outlineRefs.current[index] = element;
              }}
              style={{
                stroke: outlineColor,
                strokeWidth: Math.max(0, outlineWidth),
              }}
            >
              {glyph.char}
            </text>
          ))}
        </svg>
      ) : null}
    </span>
  );
}

