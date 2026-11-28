"use client";
/* eslint-disable @next/next/no-img-element */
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
import Matter from "matter-js";
import Link from "next/link";
import { CLIENT_PHYSICS_CARDS, type PhysicsClientCard } from "./data";

const WALL_CATEGORY = 0x0001;

type BodyEntry = {
  element: HTMLElement;
  body: Matter.Body;
  shelf?: Matter.Body;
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

function syncElementToBody(el: HTMLElement, body: Matter.Body) {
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
  matterBodyOptions?: Matter.IChamferableBodyDefinition;
};

function MatterBody({
  children,
  x = 0,
  y = 0,
  floorY,
  slotIndex,
  angle = 0,
  spin = 0,
  matterBodyOptions = { restitution: 0.85, friction: 0.15, frictionAir: 0.02, density: 0.001 },
}: MatterBodyProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const ctx = useContext(GravityContext);
  const propsRef = useRef<MatterBodyProps>({ children, x, y, floorY, slotIndex, angle, spin, matterBodyOptions });

  const register = ctx?.registerElement;
  const unregister = ctx?.unregisterElement;
  const gen = ctx?.rendererGeneration;

  useEffect(() => {
    propsRef.current = { children, x, y, floorY, slotIndex, angle, spin, matterBodyOptions };
  }, [children, x, y, floorY, slotIndex, angle, spin, matterBodyOptions]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !register || !unregister || gen === 0) return;
    register(id, el, propsRef.current);
    return () => unregister(id);
  }, [id, register, unregister, gen]);

  return (
    <div ref={ref} className="physics-body">
      {children}
    </div>
  );
}

function GravityWorld({
  children,
  sealTopAfterEntry = true,
  enableSleeping = true,
  mouseStiffness = 0.7,
}: {
  children: React.ReactNode;
  sealTopAfterEntry?: boolean;
  enableSleeping?: boolean;
  mouseStiffness?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const mouseConstraintRef = useRef<Matter.MouseConstraint | null>(null);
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
      const marginX = w / 2 + 12;
      const px = Math.max(marginX, Math.min(Math.max(marginX, rect.width - marginX), rawPx));
      const py = resolveCoord(props.y ?? 0, rect.height, h);

      const hasShelf = typeof props.floorY === "number" && typeof props.slotIndex === "number";
      const cardCategory = hasShelf ? 1 << (props.slotIndex! + 1) : WALL_CATEGORY;
      const shelfCategory = hasShelf ? 1 << (props.slotIndex! + 9) : 0;

      const body = Matter.Bodies.rectangle(px, py, w, h, {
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
        Matter.Body.translate(body, { x: 0, y: -24 - body.bounds.max.y });
      }

      let shelf: Matter.Body | undefined;
      if (hasShelf) {
        const shelfThickness = 40;
        const shelfTop = Math.max(h + 16, Math.min(rect.height - 16, rect.height * props.floorY!));
        shelf = Matter.Bodies.rectangle(rect.width / 2, shelfTop + shelfThickness / 2, rect.width + 400, shelfThickness, {
          isStatic: true,
          friction: 0.65,
          restitution: 0.45,
          collisionFilter: {
            category: shelfCategory,
            mask: cardCategory,
          },
          render: { visible: false },
        });
        Matter.World.add(engineRef.current.world, [body, shelf]);
      } else {
        Matter.World.add(engineRef.current.world, [body]);
      }

      let laneX: number | undefined;
      let maxDrift: number | undefined;
      if (hasShelf) {
        const colWidth = rect.width / 4;
        laneX = px;
        maxDrift = Math.max(4, Math.min(16, (colWidth - w) / 2 - 6));
      }

      if (props.spin) {
        Matter.Body.setAngularVelocity(body, props.spin);
      }
      bodiesRef.current.set(id, { element: el, body, shelf, laneX, maxDrift, props });
      syncElementToBody(el, body);
    },
    [sealTopAfterEntry]
  );

  const unregisterElement = useCallback((id: string) => {
    const entry = bodiesRef.current.get(id);
    if (entry && engineRef.current) {
      Matter.World.remove(engineRef.current.world, entry.shelf ? [entry.body, entry.shelf] : entry.body);
      bodiesRef.current.delete(id);
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const engine = Matter.Engine.create();
    engineRef.current = engine;
    const bodiesMap = bodiesRef.current;

    const w = container.offsetWidth;
    const h = container.offsetHeight;
    engine.gravity.x = 0;
    engine.gravity.y = 1.65;
    engine.enableSleeping = enableSleeping;
    sealedTopRef.current = false;

    const render = Matter.Render.create({
      element: container,
      engine,
      options: { width: w, height: h, wireframes: false, background: "#00000000" },
    });
    renderRef.current = render;

    const mouse = Matter.Mouse.create(render.canvas);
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

    const mc = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: mouseStiffness,
        angularStiffness: 0,
        render: { visible: false },
      } as Matter.IConstraintDefinition,
    });
    mouseConstraintRef.current = mc;

    const wall = 200;
    const wallFilter = { category: WALL_CATEGORY, mask: 0xFFFFFFFF };
    const walls = [
      Matter.Bodies.rectangle(w / 2, h + wall / 2, w + wall * 2, wall, {
        isStatic: true,
        friction: 1,
        collisionFilter: wallFilter,
        render: { visible: false },
      }),
      Matter.Bodies.rectangle(w + wall / 2, h / 2, wall, h * 3, {
        isStatic: true,
        friction: 1,
        collisionFilter: wallFilter,
        render: { visible: false },
      }),
      Matter.Bodies.rectangle(-wall / 2, h / 2, wall, h * 3, {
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
      const hit = Matter.Query.point(bodies, mouse.position).length > 0;
      containerRef.current.style.cursor = dragging ? "grabbing" : hit ? "grab" : "default";
    };
    const onDown = () => {
      const bodies = Array.from(bodiesMap.values()).map((e) => e.body);
      if (Matter.Query.point(bodies, mouse.position).length > 0) {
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
        if (Math.abs(dx) <= 0.25 && Math.abs(body.velocity.x) <= 0.05) return;
        let nextVx = body.velocity.x * 0.86 - dx * 0.035;
        if (Math.abs(dx) > maxDrift) {
          const clampedX = laneX + Math.sign(dx) * maxDrift;
          Matter.Body.setPosition(body, { x: clampedX, y: body.position.y });
          if (Math.sign(nextVx) === Math.sign(dx)) nextVx = 0;
        }
        Matter.Body.setVelocity(body, { x: nextVx, y: body.velocity.y });
      });
    };
    Matter.Events.on(engine, "beforeUpdate", onBeforeUpdate);
    render.canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    cleanupListenersRef.current = () => {
      Matter.Events.off(engine, "beforeUpdate", onBeforeUpdate);
      render.canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };

    Matter.World.add(engine.world, [mc, ...walls]);
    render.mouse = mouse;

    const runner = Matter.Runner.create();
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
          const topWall = Matter.Bodies.rectangle(cw / 2, -wall / 2, cw + wall * 2, wall, {
            isStatic: true,
            friction: 0.4,
            collisionFilter: wallFilter,
            render: { visible: false },
          });
          Matter.World.add(engine.world, [topWall]);
        }
      }
      syncAll();
      rafId = window.requestAnimationFrame(loop);
    };

    Matter.Runner.run(runner, engine);
    syncAll();
    rafId = window.requestAnimationFrame(loop);
    setGen((g) => g + 1);

    return () => {
      active = false;
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = undefined;
      if (mouseConstraintRef.current) {
        Matter.World.remove(engine.world, mouseConstraintRef.current);
        mouseConstraintRef.current = null;
      }
      if (renderRef.current) {
        Matter.Mouse.clearSourceEvents(renderRef.current.mouse);
        Matter.Render.stop(renderRef.current);
        renderRef.current.canvas.remove();
        renderRef.current = null;
      }
      if (runnerRef.current) {
        Matter.Runner.stop(runnerRef.current);
        runnerRef.current.enabled = false;
        runnerRef.current = null;
      }
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engineRef.current = null;
      bodiesMap.clear();
    };
  }, [enableSleeping, mouseStiffness, sealTopAfterEntry, syncAll]);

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
        <img src={card.logo.src} alt={card.logo.alt} className="physics-logo-img" />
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
  const [resizeKey, setResizeKey] = useState(0);

  useLayoutEffect(() => {
    const onPhysics = (e: Event) => {
      const detail = (e as CustomEvent<{ active: boolean }>).detail;
      setActive(Boolean(detail?.active));
    };
    document.addEventListener("mappy:faq-physics", onPhysics);
    return () => document.removeEventListener("mappy:faq-physics", onPhysics);
  }, []);

  useEffect(() => {
    if (!active) return;
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setResizeKey((k) => k + 1), 400);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, [active]);

  if (!active) return null;

  return (
    <GravityWorld key={resizeKey} sealTopAfterEntry enableSleeping mouseStiffness={0.7}>
      {CLIENT_PHYSICS_CARDS.map((c, idx) => (
        <MatterBody
          key={c.id}
          x={c.x}
          y={c.y}
          floorY={c.floorY}
          slotIndex={idx}
          angle={c.angle}
          spin={c.spin}
          matterBodyOptions={{
            restitution: 0.48,
            friction: 0.6,
            frictionAir: 0.018,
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
      ))}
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
