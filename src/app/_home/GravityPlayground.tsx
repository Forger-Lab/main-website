"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type MatterType from "matter-js";
import Image from "next/image";
import Link from "next/link";
import { CLIENT_PHYSICS_CARDS, type PhysicsClientCard } from "./data";

type MatterModule = typeof MatterType;
let matterPromise: Promise<MatterModule> | null = null;
const loadMatter = () => {
  if (!matterPromise) {
    matterPromise = import("matter-js").then((m) => m.default);
  }
  return matterPromise;
};

const WALL_CATEGORY = 0x0001;

type BodyEntry = {
  element: HTMLElement;
  body: MatterType.Body;
  shelf?: MatterType.Body;
  laneX?: number;
  maxDrift?: number;
  props: MatterBodyProps;
};

type GravityContextValue = {
  registerElement: (id: string, el: HTMLElement, props: MatterBodyProps) => void;
  unregisterElement: (id: string) => void;
  rendererGeneration: number;
};

const GravityContext = createContext<GravityContextValue | null>(null);

function resolveCoord(val: number | string, containerSize: number, elSize: number): number {
  if (typeof val === "string" && val.endsWith("%")) {
    return containerSize * (parseFloat(val) / 100);
  }
  if (typeof val === "number") return val;
  return (containerSize - elSize) / 2;
}

function syncElementToBody(el: HTMLElement, body: MatterType.Body) {
  const { x, y } = body.position;
  const deg = body.angle * (180 / Math.PI);
  el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2}px) rotate(${deg}deg)`;
}

type MatterBodyProps = {
  children: React.ReactNode;
  x?: number | string;
  y?: number | string;
  floorY?: number;
  slotIndex?: number;
  angle?: number;
  spin?: number;
  /** ms to wait before the body enters the world (used to drop rows in order). */
  delay?: number;
  matterBodyOptions?: MatterType.IChamferableBodyDefinition;
};

function MatterBody({
  children,
  x = 0,
  y = 0,
  floorY,
  slotIndex,
  angle = 0,
  spin = 0,
  delay = 0,
  matterBodyOptions = { restitution: 0.85, friction: 0.15, frictionAir: 0.02, density: 0.001 },
}: MatterBodyProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const ctx = useContext(GravityContext);
  const propsRef = useRef<MatterBodyProps>({ children, x, y, floorY, slotIndex, angle, spin, delay, matterBodyOptions });

  const register = ctx?.registerElement;
  const unregister = ctx?.unregisterElement;
  const gen = ctx?.rendererGeneration;

  useEffect(() => {
    propsRef.current = { children, x, y, floorY, slotIndex, angle, spin, delay, matterBodyOptions };
  }, [children, x, y, floorY, slotIndex, angle, spin, delay, matterBodyOptions]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !register || !unregister || gen === 0) return;
    const wait = propsRef.current.delay ?? 0;
    let registered = false;
    const timer = window.setTimeout(() => {
      registered = true;
      el.dataset.live = "";
      register(id, el, propsRef.current);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      delete el.dataset.live;
      if (registered) unregister(id);
    };
  }, [id, register, unregister, gen]);

  return (
    <div ref={ref} className="physics-body">
      {children}
    </div>
  );
}

function GravityWorld({
  children,
  matter,
  cols = 4,
  sealTopAfterEntry = true,
  enableSleeping = true,
  mouseStiffness = 0.7,
}: {
  children: React.ReactNode;
  matter: MatterModule;
  cols?: 2 | 4;
  sealTopAfterEntry?: boolean;
  enableSleeping?: boolean;
  mouseStiffness?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MatterType.Engine | null>(null);
  const renderRef = useRef<MatterType.Render | null>(null);
  const runnerRef = useRef<MatterType.Runner | null>(null);
  const mouseConstraintRef = useRef<MatterType.MouseConstraint | null>(null);
  const bodiesRef = useRef<Map<string, BodyEntry>>(new Map());
  const sealedTopRef = useRef(false);
  const cleanupListenersRef = useRef<(() => void) | undefined>(undefined);
  const [gen, setGen] = useState(0);

  const syncAll = useCallback(() => {
    bodiesRef.current.forEach(({ element, body }) => {
      syncElementToBody(element, body);
    });
  }, []);

  const registerElement = useCallback(
    (id: string, el: HTMLElement, props: MatterBodyProps) => {
      if (!containerRef.current || !engineRef.current) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const rect = containerRef.current.getBoundingClientRect();
      const rad = (props.angle || 0) * (Math.PI / 180);
      const rawPx = resolveCoord(props.x ?? 0, rect.width, w);
      const marginX = w / 2 + (cols === 2 ? 6 : 12);
      const px = Math.max(marginX, Math.min(Math.max(marginX, rect.width - marginX), rawPx));
      const py = resolveCoord(props.y ?? 0, rect.height, h);

      const hasShelf = typeof props.floorY === "number" && typeof props.slotIndex === "number";
      const cardCategory = hasShelf ? 1 << (props.slotIndex! + 1) : WALL_CATEGORY;
      const shelfCategory = hasShelf ? 1 << (props.slotIndex! + 9) : 0;

      const body = matter.Bodies.rectangle(px, py, w, h, {
        ...props.matterBodyOptions,
        angle: rad,
        ...(hasShelf
          ? {
              collisionFilter: {
                category: cardCategory,
                mask: WALL_CATEGORY | shelfCategory,
              },
            }
          : {}),
        render: { fillStyle: "#00000000", strokeStyle: "#00000000", lineWidth: 0 },
      });

      if (sealTopAfterEntry && body.bounds.max.y > -24) {
        matter.Body.translate(body, { x: 0, y: -24 - body.bounds.max.y });
      }

      let shelf: MatterType.Body | undefined;
      if (hasShelf) {
        const shelfThickness = 40;
        const edgePad = cols === 2 ? 4 : 16;
        // Rows read as a grid: every card in a row rests with its top on the same line, and the
        // whole block sits a little above the middle of the stage. Heights come from the cards
        // themselves (all are in the DOM, hidden, before any registers).
        const all = Array.from(containerRef.current.querySelectorAll<HTMLElement>(".physics-body"));
        const rowOf = (i: number) => Math.floor(i / cols);
        const rowCount = rowOf(all.length - 1) + 1;
        const rowH = Array.from({ length: rowCount }, (_, r) =>
          Math.max(...all.filter((_, i) => rowOf(i) === r).map((n) => n.offsetHeight))
        );
        const rowGap = cols === 2 ? 14 : Math.round(Math.min(56, Math.max(24, rect.height * 0.05)));
        const blockH = rowH.reduce((a, b) => a + b, 0) + rowGap * (rowCount - 1);
        const blockTop = Math.max(edgePad, (rect.height - blockH) * 0.3);
        const myRow = rowOf(props.slotIndex!);
        const rowTop = blockTop + rowH.slice(0, myRow).reduce((a, b) => a + b + rowGap, 0);
        const aligned = rowTop + h;
        const shelfTop = Math.max(h + edgePad, Math.min(rect.height - edgePad, Number.isFinite(aligned) ? aligned : rect.height * props.floorY!));
        shelf = matter.Bodies.rectangle(rect.width / 2, shelfTop + shelfThickness / 2, rect.width + 400, shelfThickness, {
          isStatic: true,
          friction: 0.65,
          restitution: 0.45,
          collisionFilter: {
            category: shelfCategory,
            mask: cardCategory,
          },
          render: { visible: false },
        });
        matter.World.add(engineRef.current.world, [body, shelf]);
      } else {
        matter.World.add(engineRef.current.world, [body]);
      }

      let laneX: number | undefined;
      let maxDrift: number | undefined;
      if (hasShelf) {
        const colWidth = rect.width / cols;
        laneX = px;
        maxDrift = Math.max(2, Math.min(16, (colWidth - w) / 2 - (cols === 2 ? 4 : 6)));
      }

      if (props.spin) {
        matter.Body.setAngularVelocity(body, props.spin);
      }
      bodiesRef.current.set(id, { element: el, body, shelf, laneX, maxDrift, props });
      syncElementToBody(el, body);
    },
    [cols, matter, sealTopAfterEntry]
  );

  const unregisterElement = useCallback((id: string) => {
    const entry = bodiesRef.current.get(id);
    if (entry && engineRef.current) {
      matter.World.remove(engineRef.current.world, entry.shelf ? [entry.body, entry.shelf] : entry.body);
      bodiesRef.current.delete(id);
    }
  }, [matter]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = matter.Engine.create();
    engineRef.current = engine;
    const bodiesMap = bodiesRef.current;

    const w = container.offsetWidth;
    const h = container.offsetHeight;
    engine.gravity.x = 0;
    engine.gravity.y = 2.4;
    engine.enableSleeping = enableSleeping;
    sealedTopRef.current = false;

    const render = matter.Render.create({
      element: container,
      engine,
      options: { width: w, height: h, wireframes: false, background: "#00000000" },
    });
    renderRef.current = render;

    const mouse = matter.Mouse.create(render.canvas);
    // CRITICAL: strip scroll/touch listeners so scrolling over the physics playground never locks!
    const mEl = mouse.element as unknown as {
      removeEventListener: (t: string, fn: EventListener) => void;
    };
    const mAny = mouse as unknown as Record<string, EventListener>;
    mEl.removeEventListener("wheel", mAny.mousewheel);
    mEl.removeEventListener("mousewheel", mAny.mousewheel);
    mEl.removeEventListener("DOMMouseScroll", mAny.mousewheel);
    mEl.removeEventListener("touchmove", mAny.mousemove);
    mEl.removeEventListener("touchstart", mAny.mousedown);
    mEl.removeEventListener("touchend", mAny.mouseup);

    const mc = matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: mouseStiffness,
        angularStiffness: 0,
        render: { visible: false },
      } as MatterType.IConstraintDefinition,
    });
    mouseConstraintRef.current = mc;

    const wall = 200;
    const wallFilter = { category: WALL_CATEGORY, mask: 0xFFFFFFFF };
    const walls = [
      matter.Bodies.rectangle(w / 2, h + wall / 2, w + wall * 2, wall, {
        isStatic: true,
        friction: 1,
        collisionFilter: wallFilter,
        render: { visible: false },
      }),
      matter.Bodies.rectangle(w + wall / 2, h / 2, wall, h * 3, {
        isStatic: true,
        friction: 1,
        collisionFilter: wallFilter,
        render: { visible: false },
      }),
      matter.Bodies.rectangle(-wall / 2, h / 2, wall, h * 3, {
        isStatic: true,
        friction: 1,
        collisionFilter: wallFilter,
        render: { visible: false },
      }),
    ];

    let dragging = false;
    const checkCursor = () => {
      if (!containerRef.current) return;
      const bodies = Array.from(bodiesMap.values()).map((e) => e.body);
      const hit = matter.Query.point(bodies, mouse.position).length > 0;
      containerRef.current.style.cursor = dragging ? "grabbing" : hit ? "grab" : "default";
    };
    const onDown = () => {
      const bodies = Array.from(bodiesMap.values()).map((e) => e.body);
      if (matter.Query.point(bodies, mouse.position).length > 0) {
        dragging = true;
        if (containerRef.current) containerRef.current.style.cursor = "grabbing";
      }
    };
    const onUp = () => {
      dragging = false;
      checkCursor();
    };
    const onBeforeUpdate = () => {
      checkCursor();
      bodiesMap.forEach((entry) => {
        const { body, laneX, maxDrift } = entry;
        if (laneX === undefined || maxDrift === undefined || body.isSleeping || mc.body === body) return;
        const dx = body.position.x - laneX;
        if (Math.abs(dx) > 0.25 || Math.abs(body.velocity.x) > 0.05) {
          let nextVx = body.velocity.x * 0.86 - dx * 0.035;
          if (Math.abs(dx) > maxDrift) {
            const clampedX = laneX + Math.sign(dx) * maxDrift;
            matter.Body.setPosition(body, { x: clampedX, y: body.position.y });
            if (Math.sign(nextVx) === Math.sign(dx)) nextVx = 0;
          }
          matter.Body.setVelocity(body, { x: nextVx, y: body.velocity.y });
        }
        if (Math.abs(body.angle) > 0.14) {
          matter.Body.setAngularVelocity(body, body.angularVelocity * 0.82 - body.angle * 0.025);
        }
      });
    };
    let tapStart: { x: number; y: number; id: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      tapStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!tapStart || tapStart.id !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
      tapStart = null;
      if (dist >= 8) return;
      const rect = render.canvas.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const bodies = Array.from(bodiesMap.values()).map((entry) => entry.body);
      const hits = matter.Query.point(bodies, pt);
      if (hits.length > 0) {
        const hit = hits[0];
        matter.Sleeping.set(hit, false);
        matter.Body.setVelocity(hit, {
          x: (Math.random() - 0.5) * 1.4,
          y: -5.5,
        });
        matter.Body.setAngularVelocity(hit, (Math.random() - 0.5) * 0.08);
      }
    };
    matter.Events.on(engine, "beforeUpdate", onBeforeUpdate);
    render.canvas.addEventListener("mousedown", onDown);
    render.canvas.addEventListener("pointerdown", onPointerDown);
    render.canvas.addEventListener("pointerup", onPointerUp);
    window.addEventListener("mouseup", onUp);
    cleanupListenersRef.current = () => {
      matter.Events.off(engine, "beforeUpdate", onBeforeUpdate);
      render.canvas.removeEventListener("mousedown", onDown);
      render.canvas.removeEventListener("pointerdown", onPointerDown);
      render.canvas.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("mouseup", onUp);
    };

    matter.World.add(engine.world, [mc, ...walls]);
    render.mouse = mouse;

    const runner = matter.Runner.create();
    runner.enabled = true;
    runnerRef.current = runner;
    let active = true;
    let rafId: number | undefined;

    const loop = () => {
      if (!active) return;
      if (sealTopAfterEntry && !sealedTopRef.current && containerRef.current) {
        const entries = Array.from(bodiesMap.values());
        if (entries.length > 0 && entries.every(({ body }) => body.bounds.min.y > 4)) {
          sealedTopRef.current = true;
          const cw = containerRef.current.offsetWidth;
          const topWall = matter.Bodies.rectangle(cw / 2, -wall / 2, cw + wall * 2, wall, {
            isStatic: true,
            friction: 0.4,
            collisionFilter: wallFilter,
            render: { visible: false },
          });
          matter.World.add(engine.world, [topWall]);
        }
      }
      syncAll();
      rafId = window.requestAnimationFrame(loop);
    };

    matter.Runner.run(runner, engine);
    syncAll();
    rafId = window.requestAnimationFrame(loop);
    setGen((g) => g + 1);

    return () => {
      active = false;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = undefined;
      if (mouseConstraintRef.current) {
        matter.World.remove(engine.world, mouseConstraintRef.current);
        mouseConstraintRef.current = null;
      }
      if (renderRef.current) {
        matter.Mouse.clearSourceEvents(renderRef.current.mouse);
        matter.Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
        renderRef.current = null;
      }
      if (runnerRef.current) {
        matter.Runner.stop(runnerRef.current);
        runnerRef.current.enabled = false;
        runnerRef.current = null;
      }
      matter.World.clear(engine.world, false);
      matter.Engine.clear(engine);
      engineRef.current = null;
      bodiesMap.clear();
    };
  }, [enableSleeping, matter, mouseStiffness, sealTopAfterEntry, syncAll]);

  const ctxValue = useMemo(
    () => ({ registerElement, unregisterElement, rendererGeneration: gen }),
    [registerElement, unregisterElement, gen]
  );

  return (
    <GravityContext.Provider value={ctxValue}>
      <div ref={containerRef} className="physics-stage">
        {children}
      </div>
    </GravityContext.Provider>
  );
}

function ClientCardLogo({ card }: { card: PhysicsClientCard }) {
  if (!card.logo) {
    return <span className="physics-badge">{card.badge}</span>;
  }
  if (card.logo.src) {
    return (
      <div className="physics-logo-row">
        <Image
          src={card.logo.src}
          alt={card.logo.alt}
          width={88}
          height={22}
          sizes="110px"
          className="physics-logo-img"
        />
        <span className="physics-badge">{card.market}</span>
      </div>
    );
  }
  return (
    <div className="physics-logo-row">
      <span className="physics-wordmark">{card.logo.text?.main}</span>
      <span className="physics-badge">{card.market}</span>
    </div>
  );
}

function DesktopPhysicsCards() {
  const [active, setActive] = useState(false);
  const [matter, setMatter] = useState<MatterModule | null>(null);
  const [resizeKey, setResizeKey] = useState(0);
  const [cols, setCols] = useState<2 | 4>(() =>
    typeof window !== "undefined" && window.innerWidth < 860 ? 2 : 4
  );

  useLayoutEffect(() => {
    const onPhysics = (e: Event) => {
      const next = Boolean((e as CustomEvent<{ active: boolean }>).detail?.active);
      if (next && typeof window !== "undefined") {
        setCols(window.innerWidth < 860 ? 2 : 4);
      }
      setActive(next);
    };
    const onSceneChange = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id;
      if (id === "leads" || id === "automate" || id === "clients") {
        void loadMatter();
      }
    };
    document.addEventListener("mappy:faq-physics", onPhysics);
    document.addEventListener("mappy:scenechange", onSceneChange);
    return () => {
      document.removeEventListener("mappy:faq-physics", onPhysics);
      document.removeEventListener("mappy:scenechange", onSceneChange);
    };
  }, []);

  useEffect(() => {
    if (!active || matter) return;
    let cancelled = false;
    loadMatter().then((m) => {
      if (!cancelled) setMatter(() => m);
    });
    return () => {
      cancelled = true;
    };
  }, [active, matter]);

  useEffect(() => {
    if (!active) return;
    let timer: number | undefined;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const nextCols: 2 | 4 = w < 860 ? 2 : 4;
        if (nextCols === cols && Math.abs(w - lastW) <= 24 && Math.abs(h - lastH) <= 90) {
          return;
        }
        lastW = w;
        lastH = h;
        setCols(nextCols);
        setResizeKey((k) => k + 1);
      }, 300);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, [active, cols]);

  if (!active || !matter) return null;

  const twoColFloors = [0.245, 0.495, 0.745, 0.985];
  const isShort4Col = cols === 4 && typeof window !== "undefined" && window.innerHeight < 780;

  return (
    <GravityWorld key={`${cols}-${resizeKey}`} matter={matter} cols={cols} sealTopAfterEntry enableSleeping mouseStiffness={0.7}>
      {CLIENT_PHYSICS_CARDS.map((c, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const row4 = Math.floor(idx / 4);
        const x = cols === 2 ? (col === 0 ? "25%" : "75%") : c.x;
        const y = cols === 2 ? -50 - (3 - row) * 70 - col * 25 : c.y;
        const floorY =
          cols === 2
            ? twoColFloors[row] + (col === 0 ? -0.008 : 0.008)
            : isShort4Col
              ? (row4 === 0 ? 0.435 : 0.915) + (idx % 2) * 0.015
              : c.floorY;
        const angle = cols === 2 ? c.angle * 0.4 : c.angle * 0.6;
        const spin = cols === 2 ? c.spin * 0.35 : c.spin * 0.4;
        // Cards only collide with their own shelf, so rows that fall together pass through each
        // other. Drop the lowest row first and each row above it a beat later; within a row, a
        // small left-to-right stagger.
        const rowsTotal = cols === 2 ? 4 : 2;
        const rowIdx = cols === 2 ? row : row4;
        const colIdx = cols === 2 ? col : idx % 4;
        const delay = (rowsTotal - 1 - rowIdx) * 300 + colIdx * 45;

        return (
          <MatterBody
            key={c.id}
            x={x}
            y={y}
            floorY={floorY}
            slotIndex={idx}
            angle={angle}
            spin={spin}
            delay={delay}
            matterBodyOptions={{
              restitution: cols === 2 ? 0.12 : 0.14,
              friction: cols === 2 ? 0.85 : 0.8,
              frictionAir: cols === 2 ? 0.03 : 0.026,
              density: 0.001,
            }}
          >
            <article className="feature-card physics-client-card">
              <ClientCardLogo card={c} />
              <h3>{c.name}</h3>
              <strong className="physics-stat">{c.stat}</strong>
              <p>{c.summary}</p>
            </article>
          </MatterBody>
        );
      })}
    </GravityWorld>
  );
}

export default function GravityPlayground() {
  return (
    <>
      <div className="faq-playground" role="region" aria-label="Clients SolvoLab works with">
        <DesktopPhysicsCards />
      </div>

      <div id="clients-answers" className="mobile-faq-list" role="region" aria-label="Clients SolvoLab works with" tabIndex={0}>
        {CLIENT_PHYSICS_CARDS.map((c) => (
          <details key={c.id}>
            <summary>
              <span>
                {c.name} · <small className="mobile-client-badge">{c.stat}</small>
              </span>
            </summary>
            <p>
              {c.summary}{" "}
              {c.slug && (
                <Link href={`/work/${c.slug}`} className="mobile-client-link">
                  View case study →
                </Link>
              )}
            </p>
          </details>
        ))}
      </div>
    </>
  );
}
