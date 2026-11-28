import gsap from "gsap";
import { CHAPTER_IDS, INITIAL_WORKFLOW_NODES, type ChapterId, type WorkflowNodeData } from "./data";

function getHashScene(): ChapterId | null {
  let raw = "";
  try {
    raw = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return null;
  }
  return CHAPTER_IDS.includes(raw as ChapterId) ? (raw as ChapterId) : null;
}

function setRailCurrent(sceneId: string) {
  document.querySelectorAll<HTMLElement>("[data-rail] [data-scene]").forEach((el) => {
    if (el.dataset.scene === sceneId) {
      el.setAttribute("aria-current", "location");
    } else {
      el.removeAttribute("aria-current");
    }
  });
}

function initPlayStage(): (() => void) | null {
  const stage = document.getElementById("playStage");
  const autoBtn = document.getElementById("autoLayout");
  const linksSvg = stage?.querySelector<SVGSVGElement>(".demo-links");
  if (!stage || !linksSvg) return null;

  const statusEl = document.getElementById("demo-status");
  const MAX_NODES = 12;
  const MAX_DEPTH = 2;
  const PALETTE = ["#5E3FD1", "#C92EAE", "#1A1328", "#7E5CE0", "#A61F8E"];
  const BASE_SIZE = 16;

  const setStatus = (msg: string) => {
    if (statusEl) statusEl.textContent = msg;
  };

  let nodes: WorkflowNodeData[] = INITIAL_WORKFLOW_NODES.map((n) => ({ ...n }));
  let nextId = Math.max(...nodes.map((n) => n.id)) + 1;
  let selectedId = 1;
  let stageActive = false;
  let isEditing = false;

  const findNode = (id: number) => nodes.find((n) => n.id === id);
  const childrenOf = (id: number | null) => nodes.filter((n) => n.parent === id);

  const depthOf = (node: WorkflowNodeData | undefined): number => {
    let d = 0;
    let cur = node;
    while (cur && cur.parent !== null) {
      d += 1;
      cur = findNode(cur.parent);
    }
    return d;
  };

  const limitMessage = (action: "child" | "sibling", node: WorkflowNodeData | undefined) => {
    if (nodes.length >= MAX_NODES) {
      return "This workflow supports up to 12 steps. Delete a step to keep mapping.";
    }
    if (action === "child" && depthOf(node) >= MAX_DEPTH) {
      return "This map supports three levels. Press Enter to add a sibling, or select a parent.";
    }
    return "";
  };

  const nodeStyleForSize = (size?: number) => {
    const scale = (size || BASE_SIZE) / BASE_SIZE;
    return {
      fontSize: `${size || BASE_SIZE}px`,
      padding: `${Math.round(10 * scale)}px ${Math.round(24 * scale)}px`,
    };
  };

  type LayoutResult = {
    width: number;
    height: number;
    positions: Record<number, { x: number; y: number }>;
  };

  const computeLayout = (): LayoutResult => {
    const width = stage.clientWidth || 320;
    const height = Math.max(stage.clientHeight, 340);
    const positions: Record<number, { x: number; y: number }> = {};
    const roots = nodes.filter((n) => n.parent === null);
    if (!roots.length) return { width, height, positions };

    let maxD = 0;
    nodes.forEach((n) => {
      maxD = Math.max(maxD, depthOf(n));
    });

    const padX = Math.min(108, Math.max(58, width * 0.21));
    const spanX = Math.max(1, width - padX * 2);
    const xForDepth = (d: number) => (maxD ? padX + (spanX * d) / maxD : padX + spanX / 2);

    const leafCount = (node: WorkflowNodeData): number => {
      const kids = childrenOf(node.id);
      return kids.length ? kids.reduce((acc, k) => acc + leafCount(k), 0) : 1;
    };

    const totalLeaves = roots.reduce((acc, r) => acc + leafCount(r), 0);
    const stepY = height / (totalLeaves + 1);
    let cursor = 0;

    const place = (node: WorkflowNodeData, depth: number): number => {
      const kids = childrenOf(node.id);
      let y: number;
      if (!kids.length) {
        cursor += 1;
        y = stepY * cursor;
      } else {
        const ys = kids.map((k) => place(k, depth + 1));
        y = (Math.min(...ys) + Math.max(...ys)) / 2;
      }
      positions[node.id] = { x: xForDepth(depth), y };
      return y;
    };

    roots.forEach((r) => place(r, 0));

    nodes.forEach((n) => {
      if (n.fx != null && n.fy != null) {
        positions[n.id] = { x: n.fx * width, y: n.fy * height };
      }
    });

    return { width, height, positions };
  };

  const drawEdges = (layout: LayoutResult) => {
    linksSvg.innerHTML = "";
    nodes.forEach((n) => {
      if (n.parent === null) return;
      const from = layout.positions[n.parent];
      const to = layout.positions[n.id];
      if (!from || !to) return;
      const dx = Math.max(48, (to.x - from.x) * 0.48);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute(
        "d",
        `M ${from.x} ${from.y} C ${from.x + dx} ${from.y}, ${to.x - dx} ${to.y}, ${to.x} ${to.y}`
      );
      linksSvg.appendChild(path);
    });
  };

  let lastLayout: LayoutResult | null = null;

  const render = () => {
    const layout = computeLayout();
    stage.querySelectorAll(".demo-node").forEach((el) => el.remove());
    linksSvg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
    linksSvg.innerHTML = "";

    nodes.forEach((n) => {
      const pos = layout.positions[n.id];
      if (!pos) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "demo-node";
      if (n.id === selectedId) btn.classList.add("selected");
      if (n.id === selectedId && isEditing) btn.classList.add("editing");
      btn.dataset.nodeId = String(n.id);
      btn.style.background = n.color;
      const sizing = nodeStyleForSize(n.size);
      btn.style.fontSize = sizing.fontSize;
      btn.style.padding = sizing.padding;
      btn.setAttribute("aria-pressed", String(n.id === selectedId));
      btn.setAttribute("aria-label", `${n.label}${n.id === selectedId ? ", selected" : ""}`);

      const labelSpan = document.createElement("span");
      labelSpan.className = "label";
      labelSpan.textContent = n.label || "Untitled";
      btn.appendChild(labelSpan);

      if (stageActive && n.id === selectedId) {
        const handles: { className: string; action: "child" | "sibling"; key: string }[] = [
          { className: "add-child", action: "child", key: "Tab" },
          { className: "add-sibling", action: "sibling", key: "Enter" },
        ];
        handles.forEach((h) => {
          const handle = document.createElement("span");
          handle.className = `demo-handle ${h.className}`;
          handle.dataset.demoAction = h.action;
          const disabledReason = limitMessage(h.action, n);
          if (disabledReason) {
            handle.setAttribute("aria-disabled", "true");
            handle.title = disabledReason;
          }
          const keyEl = document.createElement("span");
          keyEl.className = "demo-handle-key";
          keyEl.textContent = h.key;
          handle.appendChild(keyEl);
          btn.appendChild(handle);
        });
      }

      stage.appendChild(btn);
      const halfW = btn.offsetWidth / 2 + 7;
      const halfH = btn.offsetHeight / 2 + 7;
      pos.x = Math.max(halfW, Math.min(layout.width - halfW, pos.x));
      pos.y = Math.max(halfH, Math.min(layout.height - halfH, pos.y));
      btn.style.left = `${pos.x}px`;
      btn.style.top = `${pos.y}px`;
    });

    drawEdges(layout);
    lastLayout = layout;

    const current = findNode(selectedId);
    if (current) {
      document.dispatchEvent(
        new CustomEvent("mappy:demo-selection", {
          detail: { color: current.color, size: current.size || BASE_SIZE },
        })
      );
    }
  };

  const addNode = (parentId: number | null) => {
    if (nodes.length >= MAX_NODES) {
      setStatus(limitMessage("sibling", findNode(selectedId)));
      return;
    }
    const sel = findNode(selectedId);
    const colorIdx = (nodes.length + (parentId === null ? 0 : depthOf(sel))) % PALETTE.length;
    const item: WorkflowNodeData = {
      id: nextId++,
      parent: parentId,
      label: "New automation",
      color: PALETTE[colorIdx],
      size: sel ? sel.size : BASE_SIZE,
    };
    nodes.push(item);
    selectedId = item.id;
    isEditing = false;
    setStatus(nodes.length === MAX_NODES ? limitMessage("sibling", item) : "");
    render();
  };

  const addSibling = () => {
    const sel = findNode(selectedId);
    if (sel) addNode(sel.parent);
  };

  const addChild = () => {
    const sel = findNode(selectedId);
    const msg = limitMessage("child", sel);
    if (msg) {
      setStatus(msg);
      return;
    }
    if (sel) addNode(sel.id);
  };

  const deleteSelected = () => {
    const sel = findNode(selectedId);
    if (!sel || sel.parent === null) return;
    const removeIds = new Set<number>([sel.id]);
    let changed = true;
    while (changed) {
      changed = false;
      nodes.forEach((n) => {
        if (n.parent !== null && removeIds.has(n.parent) && !removeIds.has(n.id)) {
          removeIds.add(n.id);
          changed = true;
        }
      });
    }
    nodes = nodes.filter((n) => !removeIds.has(n.id));
    selectedId = sel.parent;
    isEditing = false;
    setStatus("");
    render();
  };

  const moveSelection = (dir: "left" | "right" | "up" | "down") => {
    const sel = findNode(selectedId);
    if (!sel) return;
    if (dir === "left" && sel.parent !== null) {
      selectedId = sel.parent;
    } else if (dir === "right") {
      const kids = childrenOf(sel.id);
      if (kids.length) selectedId = kids[0].id;
    } else if (dir === "up" || dir === "down") {
      const siblings = nodes.filter((n) => n.parent === sel.parent);
      const idx = siblings.findIndex((n) => n.id === sel.id);
      selectedId = siblings[(idx + (dir === "up" ? -1 : 1) + siblings.length) % siblings.length].id;
    }
    isEditing = false;
    render();
  };

  const activateStage = (focusStage = true) => {
    stageActive = true;
    stage.classList.add("is-active");
    render();
    if (focusStage) stage.focus();
  };

  const deactivateStage = (focusStage = true) => {
    stageActive = false;
    isEditing = false;
    stage.classList.remove("is-active");
    render();
    if (focusStage) stage.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== stage || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Tab" && (!stageActive || e.shiftKey)) {
      if (stageActive) deactivateStage(false);
      return;
    }
    if (!stageActive) {
      if (e.key === "Escape") return;
      activateStage(false);
    }
    const sel = findNode(selectedId);
    if (!sel) return;
    if (e.key === "Escape") {
      e.preventDefault();
      deactivateStage();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      isEditing = false;
      addChild();
      stage.focus();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      isEditing = false;
      addSibling();
      stage.focus();
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      moveSelection(e.key.replace("Arrow", "").toLowerCase() as "left" | "right" | "up" | "down");
      stage.focus();
      return;
    }
    if (e.key === "Delete" || (e.key === "Backspace" && !isEditing)) {
      e.preventDefault();
      deleteSelected();
      stage.focus();
      return;
    }
    if (e.key === "Backspace" && isEditing) {
      e.preventDefault();
      sel.label = sel.label.slice(0, -1);
      render();
      stage.focus();
      return;
    }
    if (e.key.length === 1 && (e.key !== " " || isEditing)) {
      e.preventDefault();
      sel.label = isEditing ? sel.label + e.key : e.key;
      isEditing = true;
      render();
      stage.focus();
    }
  };

  let dragState: {
    id: number;
    btn: HTMLButtonElement;
    pointerId: number;
    rect: DOMRect;
    grabX: number;
    grabY: number;
    halfW: number;
    halfH: number;
    moved: boolean;
  } | null = null;
  let suppressNextClick = false;

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const handle = target.closest<HTMLElement>(".demo-handle");
    if (stageActive && handle) {
      e.preventDefault();
      if (handle.dataset.demoAction === "child") addChild();
      else addSibling();
      stage.focus();
      return;
    }
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const nodeBtn = target.closest<HTMLElement>(".demo-node");
    if (!stageActive) activateStage();
    if (nodeBtn) {
      selectedId = Number(nodeBtn.dataset.nodeId);
      isEditing = false;
      render();
      stage.focus();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest(".demo-handle")) return;
    const btn = target.closest<HTMLButtonElement>(".demo-node");
    if (!btn || !lastLayout) return;
    const id = Number(btn.dataset.nodeId);
    const pos = lastLayout.positions[id];
    if (!pos) return;
    const rect = stage.getBoundingClientRect();
    dragState = {
      id,
      btn,
      pointerId: e.pointerId,
      rect,
      grabX: e.clientX - (rect.left + pos.x),
      grabY: e.clientY - (rect.top + pos.y),
      halfW: btn.offsetWidth / 2 + 7,
      halfH: btn.offsetHeight / 2 + 7,
      moved: false,
    };
    btn.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragState || e.pointerId !== dragState.pointerId || !lastLayout) return;
    const nx = e.clientX - dragState.rect.left - dragState.grabX;
    const ny = e.clientY - dragState.rect.top - dragState.grabY;
    const prev = lastLayout.positions[dragState.id];
    if (!dragState.moved) {
      if (Math.abs(nx - prev.x) < 3 && Math.abs(ny - prev.y) < 3) return;
      dragState.moved = true;
      dragState.btn.classList.add("dragging");
    }
    e.preventDefault();
    const cx = Math.max(dragState.halfW, Math.min(lastLayout.width - dragState.halfW, nx));
    const cy = Math.max(dragState.halfH, Math.min(lastLayout.height - dragState.halfH, ny));
    lastLayout.positions[dragState.id] = { x: cx, y: cy };
    dragState.btn.style.left = `${cx}px`;
    dragState.btn.style.top = `${cy}px`;
    drawEdges(lastLayout);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const st = dragState;
    dragState = null;
    st.btn.classList.remove("dragging");
    if (st.moved) suppressNextClick = true;
    if (st.btn.hasPointerCapture(st.pointerId)) {
      st.btn.releasePointerCapture(st.pointerId);
    }
    if (!st.moved) return;
    const node = findNode(st.id);
    const pos = lastLayout?.positions[st.id];
    if (node && pos && lastLayout?.width && lastLayout?.height) {
      node.fx = pos.x / lastLayout.width;
      node.fy = pos.y / lastLayout.height;
    }
    if (!stageActive) activateStage();
    selectedId = st.id;
    isEditing = false;
    render();
    stage.focus();
  };

  const onAutoLayout = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!stageActive) activateStage();
    nodes.forEach((n) => {
      delete n.fx;
      delete n.fy;
    });
    isEditing = false;
    render();
    stage.focus();
  };

  const onDemoEdit = (e: Event) => {
    if (!stageActive) activateStage(false);
    const sel = findNode(selectedId);
    if (!sel) return;
    const detail = (e as CustomEvent<{ color?: string; size?: number }>).detail || {};
    if (detail.color != null) sel.color = detail.color;
    if (detail.size != null) sel.size = detail.size;
    isEditing = false;
    render();
  };

  const onSceneChange = (e: Event) => {
    const detail = (e as CustomEvent<{ id: string }>).detail;
    if (stageActive && detail?.id !== "automate") deactivateStage(false);
  };

  let rafId = 0;
  const scheduleRender = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      render();
    });
  };

  const ro = new ResizeObserver(scheduleRender);
  ro.observe(stage);
  autoBtn?.addEventListener("click", onAutoLayout);
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerUp);
  stage.addEventListener("click", onClick);
  stage.addEventListener("keydown", onKeyDown);
  document.addEventListener("mappy:demo-edit", onDemoEdit);
  document.addEventListener("mappy:scenechange", onSceneChange);
  window.addEventListener("resize", scheduleRender, { passive: true });
  render();

  return () => {
    ro.disconnect();
    autoBtn?.removeEventListener("click", onAutoLayout);
    stage.removeEventListener("pointerdown", onPointerDown);
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerup", onPointerUp);
    stage.removeEventListener("pointercancel", onPointerUp);
    stage.removeEventListener("click", onClick);
    stage.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("mappy:demo-edit", onDemoEdit);
    document.removeEventListener("mappy:scenechange", onSceneChange);
    window.removeEventListener("resize", scheduleRender);
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}

export function initMappyExperience(): () => void {
  const html = document.documentElement;
  html.classList.add("mappy-solvo-page");

  const experience = document.querySelector<HTMLElement>(".map-experience");
  const viewport = document.querySelector<HTMLElement>(".map-viewport");

  const resetClasses = () => {
    html.classList.remove("cinematic-mode", "mobile-cinematic-mode");
    document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
      el.removeAttribute("aria-current");
    });
  };

  const resetStoryMap = (map: HTMLElement | null) => {
    if (!map) return;
    const edges = Array.from(map.querySelectorAll<SVGPathElement>("[data-story-edge]"));
    const nodes = Array.from(map.querySelectorAll<HTMLElement>("[data-story-node]"));
    if (edges.length) gsap.set(edges, { clearProps: "strokeDasharray,strokeDashoffset" });
    if (nodes.length) gsap.set(nodes, { clearProps: "visibility,scale,transform" });
  };

  const prepareStoryMap = (map: HTMLElement) => {
    const edges = Array.from(map.querySelectorAll<SVGPathElement>("[data-story-edge]"));
    const rootNode = map.querySelector<HTMLElement>(".thought-node.root");
    const branchNodes = Array.from(map.querySelectorAll<HTMLElement>(".thought-node.branch"));
    const leafNodes = Array.from(map.querySelectorAll<HTMLElement>(".thought-node.leaf"));
    edges.forEach((edge) => {
      const len = Math.ceil(edge.getTotalLength() || 220);
      gsap.set(edge, { strokeDasharray: len, strokeDashoffset: len });
    });
    if (rootNode) gsap.set(rootNode, { visibility: "inherit", scale: 0.88 });
    if (branchNodes.length) gsap.set(branchNodes, { visibility: "hidden", scale: 0 });
    if (leafNodes.length) gsap.set(leafNodes, { visibility: "hidden", scale: 0 });
    return { edges, rootNode, branchNodes, leafNodes };
  };

  const playStoryMap = (map: HTMLElement): gsap.core.Timeline => {
    const { edges, rootNode, branchNodes, leafNodes } = prepareStoryMap(map);
    const tl = gsap.timeline();
    if (rootNode) {
      tl.to(rootNode, { scale: 1, duration: 0.24, ease: "power2.out" }, 0);
    }
    if (edges.length > 0) {
      tl.to(edges.slice(0, 2), { strokeDashoffset: 0, duration: 0.54, ease: "power2.inOut", stagger: 0.06 }, 0.16);
    }
    if (branchNodes.length > 0) {
      tl.fromTo(
        branchNodes,
        { visibility: "hidden", scale: 0 },
        { visibility: "inherit", scale: 1, duration: 0.34, ease: "back.out(1.45)", stagger: 0.08 },
        0.56
      );
    }
    if (edges.length > 2) {
      tl.to(edges.slice(2, 6), { strokeDashoffset: 0, duration: 0.56, ease: "power2.inOut", stagger: 0.06 }, 0.78);
    }
    if (leafNodes.length > 0) {
      tl.fromTo(
        leafNodes,
        { visibility: "hidden", scale: 0 },
        { visibility: "inherit", scale: 1, duration: 0.34, ease: "back.out(1.45)", stagger: 0.07 },
        1.22
      );
    }
    return tl;
  };

  const mountDesktopCinematic = (): (() => void) => {
    if (!experience || !viewport) return () => { };
    const overlays = new Map<ChapterId, HTMLElement>();
    CHAPTER_IDS.forEach((id) => {
      const overlay = viewport.querySelector<HTMLElement>(`[data-story-overlay="${id}"]`);
      if (overlay) overlays.set(id, overlay);
    });
    if (overlays.size !== CHAPTER_IDS.length) return () => { };
    const solvoOverlay = overlays.get("solvolab")!;
    const solvoInner = solvoOverlay.querySelector<HTMLElement>(".story-inner");
    if (!solvoInner) return () => { };

    html.classList.add("cinematic-mode");

    type SubChapterId = Exclude<ChapterId, "solvolab">;
    const SUB_CHAPTER_IDS: readonly SubChapterId[] = ["website", "leads", "automate", "clients", "start"];

    type StoryStop =
      | { kind: "hub"; focusBubble: SubChapterId }
      | {
          kind: "chapter";
          id: SubChapterId;
          websiteView?: "intro" | "cta";
          leadsView?: "intro" | "deck";
          automateView?: "intro" | "showcase";
          leadIndex?: number;
        };

    // Scroll zooms out to #solvolab's flowchart hub between sections, and zooms straight into each card bubble.
    const stops: readonly StoryStop[] = [
      { kind: "hub", focusBubble: "website" },
      { kind: "chapter", id: "website", websiteView: "intro" },
      { kind: "chapter", id: "website", websiteView: "cta" },
      { kind: "hub", focusBubble: "leads" },
      { kind: "chapter", id: "leads", leadsView: "intro" },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 0 },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 1 },
      { kind: "chapter", id: "leads", leadsView: "deck", leadIndex: 2 },
      { kind: "hub", focusBubble: "automate" },
      { kind: "chapter", id: "automate", automateView: "intro" },
      { kind: "chapter", id: "automate", automateView: "showcase" },
      { kind: "hub", focusBubble: "clients" },
      { kind: "chapter", id: "clients" },
      { kind: "hub", focusBubble: "start" },
      { kind: "chapter", id: "start" },
    ];
    const last = stops.length - 1;
    const stopIndexForChapter = (id: ChapterId) => {
      if (id === "solvolab") return 0;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === id);
      return idx >= 0 ? idx : 0;
    };
    const chapterOf = (stop: StoryStop): ChapterId | "hub" =>
      stop.kind === "chapter" ? stop.id : "hub";

    experience.style.setProperty("--story-distance", "0px");

    let selected = 0;
    let shown: SubChapterId | "hub" = "hub";
    let busy = false;
    let flight: gsap.core.Timeline | null = null;
    let websiteChange: gsap.core.Timeline | null = null;
    let leadsChange: gsap.core.Timeline | null = null;
    let automateChange: gsap.core.Timeline | null = null;
    let automateMapTl: gsap.core.Timeline | null = null;
    let leadTimer: number | undefined;
    let physicsActive = false;
    let websiteCtaActive = false;
    let leadsIntroActive = false;
    let automateShowcaseActive = false;
    let hashRaf = 0;
    let wheelAccum = 0;
    let wheelLockedUntil = 0;
    let footerReturnLockUntil = 0;
    let lastWheelTime = 0;
    let lastWheelDelta = 0;
    let lastWheelDir = 0;
    const destinations = new Map<SubChapterId, { clip: string; origin: string }>();

    function clearLeadTimer() {
      if (leadTimer !== undefined) {
        window.clearTimeout(leadTimer);
        leadTimer = undefined;
      }
    }

    function syncLeadCard(animate: boolean) {
      const stop = stops[selected];
      const idx = stop.kind === "chapter" && typeof stop.leadIndex === "number" ? stop.leadIndex : 0;
      document.dispatchEvent(new CustomEvent("mappy:lead-index", { detail: { index: idx } }));
      clearLeadTimer();
      if (!animate) return;
      busy = true;
      leadTimer = window.setTimeout(() => {
        leadTimer = undefined;
        busy = false;
      }, 400);
    }

    function resetOverlayMap(id: "automate") {
      automateMapTl?.kill();
      automateMapTl = null;
      const map = overlays.get(id)?.querySelector<HTMLElement>("[data-story-map]") ?? null;
      resetStoryMap(map);
    }

    function playOverlayMap(id: "automate") {
      const map = overlays.get(id)?.querySelector<HTMLElement>("[data-story-map]") ?? null;
      if (!map) return;
      automateMapTl?.kill();
      automateMapTl = null;
      const tl = playStoryMap(map);
      automateMapTl = tl;
      tl.eventCallback("onComplete", () => {
        if (automateMapTl === tl) {
          automateMapTl = null;
        }
      });
    }

    function setHubFocus(focusId?: SubChapterId) {
      solvoOverlay.querySelectorAll<HTMLElement>("[data-hub-bubble]").forEach((el) => {
        if (focusId && el.dataset.hubBubble === focusId) el.dataset.nextStep = "true";
        else delete el.dataset.nextStep;
      });
    }

    function measure() {
      gsap.set(solvoInner, { clearProps: "transform,transformOrigin" });
      const vp = viewport!.getBoundingClientRect();
      for (const id of SUB_CHAPTER_IDS) {
        const bubble = solvoOverlay.querySelector<HTMLElement>(`[data-hub-bubble="${id}"]`);
        if (bubble && vp.width > 0 && vp.height > 0) {
          const r = bubble.getBoundingClientRect();
          const top = Math.max(0, r.top - vp.top);
          const right = Math.max(0, vp.right - r.right);
          const bottom = Math.max(0, vp.bottom - r.bottom);
          const left = Math.max(0, r.left - vp.left);
          const radius = Math.round(Math.min(r.height / 2, 24));
          const cx = Math.round(r.left + r.width / 2 - vp.left);
          const cy = Math.round(r.top + r.height / 2 - vp.top);
          destinations.set(id, {
            clip: `inset(${Math.round(top)}px ${Math.round(right)}px ${Math.round(bottom)}px ${Math.round(left)}px round ${radius}px)`,
            origin: `${cx}px ${cy}px`,
          });
        } else {
          destinations.set(id, {
            clip: "inset(42% 20% 42% 52% round 22px)",
            origin: "66% 50%",
          });
        }
      }
    }

    function setPhysics(active: boolean) {
      if (physicsActive === active) return;
      physicsActive = active;
      document.dispatchEvent(new CustomEvent("mappy:faq-physics", { detail: { active } }));
    }

    function setWebsiteCtaActive(active: boolean) {
      if (websiteCtaActive === active) return;
      websiteCtaActive = active;
      document.dispatchEvent(new CustomEvent("mappy:website-cta-active", { detail: { active } }));
    }

    function setLeadsIntroActive(active: boolean) {
      if (leadsIntroActive === active) return;
      leadsIntroActive = active;
      document.dispatchEvent(new CustomEvent("mappy:leads-intro-active", { detail: { active } }));
    }

    function setAutomateShowcaseActive(active: boolean) {
      if (automateShowcaseActive === active) return;
      automateShowcaseActive = active;
      document.dispatchEvent(new CustomEvent("mappy:automate-showcase-active", { detail: { active } }));
    }

    function updateWebsiteView(animate = false) {
      const overlay = overlays.get("website")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.websiteView === "cta" ? "cta" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.websiteView === view && !websiteChange) {
        if (animate) busy = false;
        return;
      }
      websiteChange?.kill();
      websiteChange = null;
      overlay.dataset.websiteView = view;
      if (view === "intro") {
        setWebsiteCtaActive(false);
      }
      if (!animate) {
        if (view === "cta") setWebsiteCtaActive(false);
        gsap.set(content, { clearProps: "y" });
        return;
      }
      if (view === "cta") {
        setWebsiteCtaActive(true);
      }
      busy = true;
      websiteChange = gsap.timeline({
        onComplete: () => {
          websiteChange = null;
          busy = false;
        },
      });
      websiteChange.fromTo(
        content,
        { y: view === "cta" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
    }

    function updateLeadsView(animate = false): boolean {
      const overlay = overlays.get("leads")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.leadsView === "deck" ? "deck" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.leadsView === view && !leadsChange) {
        return false;
      }
      leadsChange?.kill();
      leadsChange = null;
      clearLeadTimer();
      overlay.dataset.leadsView = view;
      if (view === "deck") {
        setLeadsIntroActive(false);
      }
      if (!animate) {
        if (view === "intro") setLeadsIntroActive(false);
        gsap.set(content, { clearProps: "y" });
        return true;
      }
      if (view === "intro") {
        setLeadsIntroActive(true);
      }
      busy = true;
      leadsChange = gsap.timeline({
        onComplete: () => {
          leadsChange = null;
          busy = false;
        },
      });
      leadsChange.fromTo(
        content,
        { y: view === "deck" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
      return true;
    }

    function updateAutomateView(animate = false) {
      const overlay = overlays.get("automate")!;
      const stop = stops[selected];
      const view = stop.kind === "chapter" && stop.automateView === "showcase" ? "showcase" : "intro";
      const content = overlay.querySelector<HTMLElement>(".story-inner")!;
      if (overlay.dataset.automateView === view && !automateChange) {
        if (animate) busy = false;
        return;
      }
      automateChange?.kill();
      automateChange = null;
      overlay.dataset.automateView = view;
      if (view === "intro") {
        setAutomateShowcaseActive(false);
      }
      if (!animate) {
        if (view === "showcase") setAutomateShowcaseActive(false);
        gsap.set(content, { clearProps: "y" });
        return;
      }
      if (view === "showcase") {
        setAutomateShowcaseActive(true);
      }
      busy = true;
      automateChange = gsap.timeline({
        onComplete: () => {
          automateChange = null;
          busy = false;
        },
      });
      automateChange.fromTo(
        content,
        { y: view === "showcase" ? 18 : -18 },
        { y: 0, duration: 0.34, ease: "power2.out", clearProps: "y" }
      );
    }

    function closeLayer() {
      flight?.kill();
      flight = null;
      leadsChange?.kill();
      leadsChange = null;
      automateChange?.kill();
      automateChange = null;
      clearLeadTimer();
      setWebsiteCtaActive(false);
      setLeadsIntroActive(false);
      setAutomateShowcaseActive(false);
      resetOverlayMap("automate");
      if (shown !== "hub") {
        const overlay = overlays.get(shown)!;
        const inner = overlay.querySelector<HTMLElement>(".story-inner");
        overlay.hidden = true;
        overlay.inert = true;
        gsap.set(overlay, { clearProps: "visibility,clipPath,zIndex" });
        if (inner) gsap.set(inner, { clearProps: "visibility,y" });
      }
      gsap.set(solvoInner, { clearProps: "transform,transformOrigin" });
      solvoOverlay.inert = false;
      shown = "hub";
      setPhysics(false);
      busy = false;
    }

    function showSelected(instant: boolean, id = chapterOf(stops[selected])) {
      if (id === "hub" || id === "solvolab") {
        gsap.set(solvoInner, { clearProps: "transform,transformOrigin" });
        solvoOverlay.hidden = false;
        solvoOverlay.inert = false;
        const stop = stops[selected];
        setHubFocus(stop.kind === "hub" ? stop.focusBubble : "website");
        busy = false;
        return;
      }

      const overlay = overlays.get(id)!;
      const inner = overlay.querySelector<HTMLElement>(".story-inner");
      const destination = destinations.get(id) ?? {
        clip: "inset(42% 20% 42% 52% round 22px)",
        origin: "66% 50%",
      };
      shown = id;
      setHubFocus(id);
      if (id === "website") updateWebsiteView(false);
      if (id === "automate") {
        updateAutomateView(false);
        if (!instant) {
          const map = overlay.querySelector<HTMLElement>("[data-story-map]");
          if (map) prepareStoryMap(map);
        } else {
          resetOverlayMap("automate");
        }
      }
      if (id === "leads") {
        updateLeadsView(false);
        syncLeadCard(false);
      }

      overlay.hidden = false;
      solvoOverlay.inert = true;

      flight = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.inOut" },
        onComplete: () => {
          busy = false;
          overlay.inert = false;
          setPhysics(id === "clients");
        },
        onReverseComplete: () => {
          closeLayer();
          showSelected(false);
        },
      });
      gsap.set(overlay, { zIndex: 3, visibility: "visible", clipPath: destination.clip });
      gsap.set(solvoInner, { transformOrigin: destination.origin });
      flight
        .fromTo(solvoInner, { scale: 1 }, { scale: 1.12, duration: 0.54 }, 0)
        .fromTo(
          overlay,
          { clipPath: destination.clip },
          { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.54 },
          0
        );
      if (inner) {
        flight.fromTo(
          inner,
          { visibility: "hidden", y: 12 },
          { visibility: "visible", y: 0, duration: 0.24, ease: "power2.out" },
          0.54
        );
      }
      if (id === "website") {
        const stop = stops[selected];
        if (stop.kind === "chapter" && stop.websiteView === "cta") {
          flight.call(
            () => {
              if (!flight?.reversed()) setWebsiteCtaActive(true);
            },
            [],
            0.54
          );
        }
      }
      if (id === "leads") {
        const stop = stops[selected];
        if (stop.kind === "chapter" && stop.leadsView !== "deck") {
          flight.call(
            () => {
              if (!flight?.reversed()) setLeadsIntroActive(true);
            },
            [],
            0.54
          );
        }
      }
      if (id === "automate") {
        const stop = stops[selected];
        flight.call(
          () => {
            if (!flight?.reversed()) {
              if (stop.kind === "chapter" && stop.automateView === "showcase") {
                setAutomateShowcaseActive(true);
              } else {
                playOverlayMap("automate");
              }
            }
          },
          [],
          0.54
        );
      }
      if (id === "clients") {
        flight.call(
          () => {
            if (!flight?.reversed()) setPhysics(true);
          },
          [],
          0.54
        );
      }
      if (instant) {
        flight.progress(1);
        busy = false;
        overlay.inert = false;
        if (id === "website") {
          const stop = stops[selected];
          setWebsiteCtaActive(stop.kind === "chapter" && stop.websiteView === "cta");
        }
        if (id === "leads") {
          const stop = stops[selected];
          setLeadsIntroActive(stop.kind === "chapter" && stop.leadsView !== "deck");
        }
        if (id === "automate") {
          const stop = stops[selected];
          setAutomateShowcaseActive(stop.kind === "chapter" && stop.automateView === "showcase");
        }
        if (id === "clients") setPhysics(true);
      } else {
        busy = true;
        flight.timeScale(1).play();
      }
    }

    function present() {
      const id = chapterOf(stops[selected]);
      if (shown === "hub") {
        showSelected(false);
        return;
      }
      const outgoing = overlays.get(shown)!;
      if (shown === id) {
        if (id === "website") {
          updateWebsiteView(flight?.progress() === 1);
        } else if (id === "leads") {
          const stop = stops[selected];
          const viewChanged = updateLeadsView(flight?.progress() === 1);
          if (viewChanged) {
            syncLeadCard(false);
          } else if (stop.kind === "chapter" && stop.leadsView === "deck") {
            syncLeadCard(flight?.progress() === 1);
          } else if (flight?.progress() === 1) {
            busy = false;
          }
        } else if (id === "automate") {
          updateAutomateView(flight?.progress() === 1);
        }
        if (flight && flight.progress() < 1) {
          busy = true;
          flight.timeScale(1).play();
        } else {
          outgoing.inert = false;
          if (id !== "website" && id !== "leads" && id !== "automate") busy = false;
        }
        return;
      }

      if (outgoing.contains(document.activeElement)) {
        solvoOverlay.focus({ preventScroll: true });
      }
      outgoing.inert = true;
      if (shown === "website") setWebsiteCtaActive(false);
      if (shown === "leads") setLeadsIntroActive(false);
      if (shown === "automate") setAutomateShowcaseActive(false);
      if (shown === "clients") setPhysics(false);
      if (shown === "automate") resetOverlayMap("automate");
      if (flight && flight.progress() > 0) {
        busy = true;
        flight.timeScale(id === "hub" ? 1.1 : 1.4).reverse();
      } else {
        closeLayer();
        showSelected(false);
      }
    }

    function select(index: number, instant = false, syncHash = true) {
      selected = Math.max(0, Math.min(last, index));
      const stop = stops[selected];
      const railId: ChapterId = stop.kind === "hub" ? "solvolab" : stop.id;
      setRailCurrent(railId);
      setHubFocus(stop.kind === "hub" ? stop.focusBubble : stop.id);
      if (syncHash && window.location.hash !== `#${railId}`) {
        window.history.replaceState(window.history.state, "", `#${railId}`);
      }
      document.dispatchEvent(new CustomEvent("mappy:scenechange", { detail: { id: railId } }));

      if (instant) {
        websiteChange?.kill();
        websiteChange = null;
        leadsChange?.kill();
        leadsChange = null;
        automateChange?.kill();
        automateChange = null;
        clearLeadTimer();
        closeLayer();
        showSelected(true);
      } else {
        present();
      }
    }

    function goToChapter(id: ChapterId, instant = false) {
      if (window.scrollY > 4) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
      select(stopIndexForChapter(id), instant);
    }

    const onLeadRequest = (event: Event) => {
      const requested = (event as CustomEvent<{ index: number }>).detail?.index;
      if (typeof requested !== "number" || shown !== "leads" || busy) return;
      const idx = stops.findIndex((s) => s.kind === "chapter" && s.id === "leads" && s.leadIndex === requested);
      if (idx >= 0 && idx !== selected) select(idx);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const scale = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? 400 : 1;
      const dy = event.deltaY * scale;
      if (Math.abs(dy) < 1) return;

      const dir = dy > 0 ? 1 : -1;
      const now = performance.now();

      // When viewing the footer below the viewport, let native scroll return cleanly to the top.
      if (window.scrollY > 4) {
        if (dir < 0) footerReturnLockUntil = now + 380;
        return;
      }

      // From the final chapter ("start"), scrolling down transitions into the native footer.
      if (selected === last && dir > 0) {
        if (busy || now < wheelLockedUntil) event.preventDefault();
        return;
      }

      if (selected === 0 && dir < 0) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      if (now < footerReturnLockUntil) {
        wheelAccum = 0;
        return;
      }

      const gap = now - lastWheelTime;
      const isNewGesture =
        gap > 150 || dir !== lastWheelDir || Math.abs(dy) > Math.abs(lastWheelDelta) + 18;
      lastWheelTime = now;
      lastWheelDelta = dy;
      lastWheelDir = dir;

      if (busy) {
        wheelAccum = 0;
        if (!isNewGesture) wheelLockedUntil = now + 140;
        return;
      }

      if (now < wheelLockedUntil) {
        if (!isNewGesture || gap <= 140) {
          wheelLockedUntil = Math.max(wheelLockedUntil, now + 110);
          wheelAccum = 0;
          return;
        }
      }

      if (gap > 200 || (wheelAccum !== 0 && Math.sign(wheelAccum) !== dir)) {
        wheelAccum = 0;
      }
      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 24) return;

      wheelAccum = 0;
      wheelLockedUntil = now + 260;
      select(selected + dir);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-scene]") : null;
      const id = target?.dataset.scene as ChapterId;
      if (!CHAPTER_IDS.includes(id) || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (window.location.hash !== `#${id}`) window.history.pushState(window.history.state, "", `#${id}`);
      goToChapter(id);
    };

    const onHash = () => {
      const id = getHashScene();
      if (!id && window.location.hash) return;
      window.cancelAnimationFrame(hashRaf);
      hashRaf = window.requestAnimationFrame(() => {
        hashRaf = 0;
        goToChapter(id ?? "solvolab", true);
      });
    };

    const onPageKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "PageDown" && event.key !== "PageUp" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true], .demo-layout, footer")) return;
      if (window.scrollY > 4) return;

      const dir = event.key === "PageDown" || event.key === "ArrowDown" ? 1 : -1;
      if (selected === last && dir > 0) {
        if (!busy) {
          document.querySelector(".site-footer")?.scrollIntoView({ behavior: "smooth" });
        } else {
          event.preventDefault();
        }
        return;
      }

      event.preventDefault();
      if (busy) return;
      const next = selected + dir;
      if (next >= 0 && next <= last) select(next);
    };

    const onResize = () => {
      measure();
      select(selected, true, false);
    };

    overlays.forEach((overlay, key) => {
      if (key === "solvolab") {
        overlay.hidden = false;
        overlay.inert = false;
      } else {
        overlay.hidden = true;
        overlay.inert = true;
      }
    });
    measure();
    const initial = getHashScene();
    if (initial) goToChapter(initial, true);
    else select(0, true, !window.location.hash);
    document.addEventListener("click", onClick);
    document.addEventListener("mappy:lead-request", onLeadRequest);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onPageKey);
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);

    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mappy:lead-request", onLeadRequest);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onPageKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      window.cancelAnimationFrame(hashRaf);
      clearLeadTimer();
      websiteChange?.kill();
      leadsChange?.kill();
      automateChange?.kill();
      closeLayer();
      experience.style.removeProperty("--story-distance");
      setHubFocus(undefined);
      gsap.set(solvoInner, { clearProps: "transform,transformOrigin" });
      overlays.forEach((overlay) => {
        const inner = overlay.querySelector<HTMLElement>(".story-inner");
        overlay.hidden = false;
        overlay.inert = false;
        delete overlay.dataset.websiteView;
        delete overlay.dataset.leadsView;
        delete overlay.dataset.automateView;
        gsap.set(overlay, { clearProps: "visibility,clipPath,zIndex" });
        if (inner) gsap.set(inner, { clearProps: "visibility,y,transform,transformOrigin" });
      });
      resetClasses();
    };
  };

  const mountMobileCinematic = (): (() => void) => {
    const overlays: Record<ChapterId, HTMLElement> = {} as Record<ChapterId, HTMLElement>;
    CHAPTER_IDS.forEach((id) => {
      const ov = document.querySelector<HTMLElement>(`[data-story-overlay="${id}"]`);
      if (ov) overlays[id] = ov;
    });
    if (CHAPTER_IDS.some((id) => !overlays[id])) return () => { };

    html.classList.add("mobile-cinematic-mode");

    let activeScene: ChapterId = "solvolab";
    let scrollTarget: ChapterId | null = null;
    let rafScroll = 0;
    let rafHash = 0;

    const setActive = (id: ChapterId) => {
      if (activeScene === id) return;
      activeScene = id;
      setRailCurrent(id);
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(window.history.state, "", `#${id}`);
      }
      document.dispatchEvent(new CustomEvent("mappy:scenechange", { detail: { id } }));
    };

    const updateActive = () => {
      rafScroll = 0;
      const readingLine = window.innerHeight * 0.34;
      const id = CHAPTER_IDS.find((id) => overlays[id].getBoundingClientRect().bottom > readingLine) ?? "start";
      if (scrollTarget && id !== scrollTarget) return;
      scrollTarget = null;
      setActive(id);
    };

    const onScroll = () => {
      if (!rafScroll && !rafHash) rafScroll = window.requestAnimationFrame(updateActive);
    };

    const scrollToScene = (id: ChapterId, behavior: ScrollBehavior = "auto") => {
      scrollTarget = id;
      overlays[id].scrollIntoView({ block: "start", behavior });
      setActive(id);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-scene]") : null;
      const id = target?.dataset.scene as ChapterId | undefined;
      if (!target || !id || !CHAPTER_IDS.includes(id)) return;
      if (target instanceof HTMLAnchorElement && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
        return;
      }
      e.preventDefault();
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(window.history.state, "", `#${id}`);
      }
      overlays[id].focus({ preventScroll: true });
      scrollToScene(id, mqReduced.matches ? "auto" : "smooth");
    };

    const onHash = () => {
      const id = getHashScene();
      if (!id && window.location.hash) return;
      window.cancelAnimationFrame(rafScroll);
      rafScroll = 0;
      window.cancelAnimationFrame(rafHash);
      rafHash = window.requestAnimationFrame(() => {
        rafHash = 0;
        scrollToScene(id ?? "solvolab");
      });
    };

    const clearTarget = () => {
      if (scrollTarget) {
        scrollTarget = null;
        onScroll();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    CHAPTER_IDS.forEach((id) => ro.observe(overlays[id]));

    const mobileMapTimelines = new Map<HTMLElement, gsap.core.Timeline>();
    const mobileMaps = [overlays.automate]
      .map((ov) => ov.querySelector<HTMLElement>("[data-story-map]"))
      .filter((el): el is HTMLElement => Boolean(el));
    const ioMap = mobileMaps.length
      ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            mobileMapTimelines.get(el)?.kill();
            mobileMapTimelines.set(el, playStoryMap(el));
            ioMap?.unobserve(el);
          });
        },
        { threshold: 0.35 }
      )
      : null;
    mobileMaps.forEach((el) => ioMap?.observe(el));

    document.addEventListener("click", onClick);
    window.addEventListener("wheel", clearTarget, { passive: true });
    window.addEventListener("touchstart", clearTarget, { passive: true });
    window.addEventListener("keydown", clearTarget);
    window.addEventListener("scrollend", clearTarget);
    window.addEventListener("popstate", onHash);
    window.addEventListener("hashchange", onHash);

    setRailCurrent("solvolab");
    if (getHashScene()) onHash();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      ioMap?.disconnect();
      mobileMapTimelines.forEach((tl) => tl.kill());
      mobileMapTimelines.clear();
      mobileMaps.forEach((el) => resetStoryMap(el));
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", clearTarget);
      window.removeEventListener("touchstart", clearTarget);
      window.removeEventListener("keydown", clearTarget);
      window.removeEventListener("scrollend", clearTarget);
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("hashchange", onHash);
      window.cancelAnimationFrame(rafScroll);
      window.cancelAnimationFrame(rafHash);
      resetClasses();
    };
  };

  const mqDesktop = window.matchMedia("(min-width: 1100px) and (min-height: 700px)");
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isDesktopCinematic = mqDesktop.matches && !mqReduced.matches;
  let wasReduced = mqReduced.matches;
  let activeTeardown = isDesktopCinematic ? mountDesktopCinematic() : mountMobileCinematic();

  const onMediaChange = () => {
    const nextDesktop = mqDesktop.matches && !mqReduced.matches;
    const reducedChanged = mqReduced.matches !== wasReduced;
    if (nextDesktop === isDesktopCinematic && !reducedChanged) return;
    const hash = getHashScene();
    activeTeardown();
    if (hash) window.history.replaceState(window.history.state, "", `#${hash}`);
    isDesktopCinematic = nextDesktop;
    wasReduced = mqReduced.matches;
    activeTeardown = isDesktopCinematic ? mountDesktopCinematic() : mountMobileCinematic();
  };

  mqDesktop.addEventListener("change", onMediaChange);
  mqReduced.addEventListener("change", onMediaChange);

  const destroyStage = initPlayStage();

  return () => {
    mqDesktop.removeEventListener("change", onMediaChange);
    mqReduced.removeEventListener("change", onMediaChange);
    activeTeardown();
    destroyStage?.();
    html.classList.remove("mappy-solvo-page");
  };
}
