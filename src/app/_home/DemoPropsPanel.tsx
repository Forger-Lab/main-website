"use client";
import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";

const DEFAULT_SWATCHES = ["#5E3FD1", "#C92EAE", "#1A1328", "#7E5CE0", "#A61F8E"];
const MIN_SIZE = 12;
const MAX_SIZE = 96;

function normalizeHex(val: string): string | null {
  const clean = val.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean
      .split("")
      .map((c) => c + c)
      .join("")
      .toUpperCase()}`;
  }
  return null;
}

export default function DemoPropsPanel() {
  const [swatches, setSwatches] = useState<string[]>(DEFAULT_SWATCHES);
  const [color, setColor] = useState<string>("#5E3FD1");
  const [hexInput, setHexInput] = useState<string>("#5E3FD1");
  const [size, setSize] = useState<number>(16);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSelect = (e: Event) => {
      const detail = (e as CustomEvent<{ color?: string; size?: number }>).detail;
      if (!detail) return;
      if (detail.color) {
        const next = detail.color.toUpperCase();
        setColor(next);
        setHexInput(next);
      }
      if (typeof detail.size === "number") {
        setSize(detail.size);
      }
    };
    document.addEventListener("mappy:demo-selection", onSelect);
    return () => document.removeEventListener("mappy:demo-selection", onSelect);
  }, []);

  const emitEdit = (patch: { color?: string; size?: number }) => {
    document.dispatchEvent(new CustomEvent("mappy:demo-edit", { detail: patch }));
  };

  const applyColor = (nextHex: string) => {
    const up = nextHex.toUpperCase();
    setColor(up);
    setHexInput(up);
    emitEdit({ color: up });
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const parsed = normalizeHex(val);
    if (parsed) {
      setColor(parsed);
      emitEdit({ color: parsed });
    }
  };

  const canSaveSwatch =
    Boolean(normalizeHex(hexInput)) && !swatches.some((s) => s.toUpperCase() === color.toUpperCase());

  const saveSwatch = () => {
    const parsed = normalizeHex(hexInput) || color;
    if (swatches.some((s) => s.toUpperCase() === parsed.toUpperCase())) return;
    setSwatches((prev) => [...prev.slice(0, 9), parsed]);
  };

  const updateSizeFromClientX = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const next = Math.round(MIN_SIZE + ratio * (MAX_SIZE - MIN_SIZE));
    setSize(next);
    emitEdit({ size: next });
  };

  const ratio = Math.max(0, Math.min(1, (size - MIN_SIZE) / (MAX_SIZE - MIN_SIZE)));
  const pct = (ratio * 100).toFixed(2);

  return (
    <div className="demo-props" aria-label="Selected workflow node properties">
      <div className="swatch-row">
        {swatches.map((sw) => {
          const active = sw.toUpperCase() === color.toUpperCase();
          return (
            <button
              key={sw}
              type="button"
              aria-label={`Colour ${sw}`}
              style={{ background: sw }}
              className={`swatch-btn${active ? " is-selected" : ""}`}
              onClick={() => applyColor(sw)}
            />
          );
        })}
      </div>

      <div className="mappy-colorful">
        <HexColorPicker color={color} onChange={applyColor} />
      </div>

      <div className="hex-row">
        <input
          aria-label="Hex colour"
          className="hex-input"
          spellCheck={false}
          value={hexInput}
          onChange={(e) => handleHexChange(e.target.value)}
        />
        <button
          type="button"
          disabled={!canSaveSwatch}
          title="Save to palette"
          className="hex-save-btn"
          onClick={saveSwatch}
        >
          Save
        </button>
      </div>

      <div
        ref={sliderRef}
        role="slider"
        tabIndex={0}
        aria-label="Size"
        aria-orientation="horizontal"
        aria-valuemin={MIN_SIZE}
        aria-valuemax={MAX_SIZE}
        aria-valuenow={size}
        aria-valuetext={String(size)}
        className="size-slider"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateSizeFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1 && e.pressure === 0) return;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            updateSizeFromClientX(e.clientX);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            const next = Math.min(MAX_SIZE, size + 2);
            setSize(next);
            emitEdit({ size: next });
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = Math.max(MIN_SIZE, size - 2);
            setSize(next);
            emitEdit({ size: next });
          }
        }}
      >
        <div className="size-slider-fill" style={{ width: `${pct}%` }} />
        <div className="size-slider-thumb" style={{ left: `calc(${pct}% - 8px)` }} />
        <span className="size-slider-label">Size</span>
        <span className="size-slider-value">{size}</span>
      </div>
    </div>
  );
}
