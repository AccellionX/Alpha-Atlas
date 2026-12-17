"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { geoAlbersUsa, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import type { Facility } from "@/lib/types";
import { CHEMICAL_COLORS } from "@/lib/types";

type StatesTopology = Topology<{
  states: GeometryCollection;
}>;

interface PlasticsMapProps {
  facilities: Facility[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  zoomToGulf: number;
}

function capacityRadius(kt: number): number {
  return Math.max(3.5, Math.sqrt(kt) * 0.42);
}

export default function PlasticsMap({
  facilities,
  selectedId,
  onSelect,
  zoomToGulf,
}: PlasticsMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [states, setStates] = useState<FeatureCollection<Geometry> | null>(
    null,
  );
  const [size, setSize] = useState({ w: 640, h: 400 });
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 });
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const gesture = useRef<{
    mode: "none" | "pan" | "pinch";
    x: number;
    y: number;
    tx: number;
    ty: number;
    dist: number;
    k: number;
  }>({ mode: "none", x: 0, y: 0, tx: 0, ty: 0, dist: 0, k: 1 });
  const clipId = useId().replace(/:/g, "");

  useEffect(() => {
    let cancelled = false;
    import("us-atlas/states-10m.json").then((mod) => {
      if (cancelled) return;
      const topo = mod.default as unknown as StatesTopology;
      const fc = feature(
        topo,
        topo.objects.states,
      ) as FeatureCollection<Geometry>;
      setStates(fc);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (zoomToGulf === 0) return;
    const { w, h } = size;
    setTransform({
      k: 3.2,
      x: w * 0.15,
      y: h * -0.55,
    });
  }, [zoomToGulf, size]);

  const projection: GeoProjection = useMemo(() => {
    const p = geoAlbersUsa();
    if (states) {
      p.fitExtent(
        [
          [8, 8],
          [size.w - 8, size.h - 8],
        ],
        states,
      );
    } else {
      p.translate([size.w / 2, size.h / 2]).scale(size.w);
    }
    return p;
  }, [states, size]);

  const pathGen = useMemo(() => geoPath(projection), [projection]);

  const projected = useMemo(() => {
    return facilities
      .map((f) => {
        const pt = projection([f.lon, f.lat]);
        if (!pt) return null;
        return { facility: f, x: pt[0], y: pt[1] };
      })
      .filter(Boolean) as { facility: Facility; x: number; y: number }[];
  }, [facilities, projection]);

  const applyZoom = useCallback(
    (
      nextK: number,
      cx: number,
      cy: number,
      from: { k: number; x: number; y: number },
    ) => {
      const k = Math.min(8, Math.max(0.6, nextK));
      const x = cx - ((cx - from.x) * k) / from.k;
      const y = cy - ((cy - from.y) * k) / from.k;
      setTransform({ k, x, y });
    },
    [],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const t = transformRef.current;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      applyZoom(t.k * factor, cx, cy, t);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [applyZoom]);

  const pointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    const t = transformRef.current;
    gesture.current = {
      mode: "pan",
      x: e.clientX,
      y: e.clientY,
      tx: t.x,
      ty: t.y,
      dist: 0,
      k: t.k,
    };
  };

  const pointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g.mode !== "pan") return;
    setTransform({
      k: g.k,
      x: g.tx + (e.clientX - g.x),
      y: g.ty + (e.clientY - g.y),
    });
  };

  const pointerUp = () => {
    gesture.current.mode = "none";
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const t = transformRef.current;
      gesture.current = {
        mode: "pinch",
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
        tx: t.x,
        ty: t.y,
        dist,
        k: t.k,
      };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2 || gesture.current.mode !== "pinch") return;
    e.preventDefault();
    const [a, b] = [e.touches[0], e.touches[1]];
    const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !gesture.current.dist) return;
    const cx = (a.clientX + b.clientX) / 2 - rect.left;
    const cy = (a.clientY + b.clientY) / 2 - rect.top;
    const nextK = gesture.current.k * (dist / gesture.current.dist);
    applyZoom(nextK, cx, cy, {
      k: gesture.current.k,
      x: gesture.current.tx,
      y: gesture.current.ty,
    });
  };

  const resetView = () => setTransform({ k: 1, x: 0, y: 0 });

  return (
    <div
      ref={wrapRef}
      className="relative h-[min(42vh,360px)] w-full min-h-[300px] overflow-hidden border border-ink/10 bg-cream md:h-[min(56vh,520px)] md:min-h-[360px]"
    >
      <svg
        ref={svgRef}
        role="img"
        aria-label="Map of sample U.S. plastics facilities. Use the table view for an accessible list."
        className="h-full w-full touch-none select-none"
        viewBox={`0 0 ${size.w} ${size.h}`}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onClick={() => onSelect(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect width={size.w} height={size.h} />
          </clipPath>
        </defs>
        <rect width={size.w} height={size.h} fill="#F9F4EB" />
        <g
          clipPath={`url(#${clipId})`}
          transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}
        >
          {states?.features.map((feat, i) => (
            <path
              key={i}
              d={pathGen(feat) ?? undefined}
              fill="#E8E2D6"
              stroke="#102E48"
              strokeWidth={0.6 / transform.k}
              strokeOpacity={0.35}
            />
          ))}
          {projected.map(({ facility, x, y }) => {
            const selected = facility.id === selectedId;
            const r =
              capacityRadius(facility.capacityKt) / Math.sqrt(transform.k);
            return (
              <circle
                key={facility.id}
                cx={x}
                cy={y}
                r={selected ? r * 1.25 : r}
                fill={CHEMICAL_COLORS[facility.chemical]}
                fillOpacity={selected ? 1 : 0.88}
                stroke={selected ? "#102E48" : "#ffffff"}
                strokeWidth={(selected ? 2 : 1) / transform.k}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`${facility.name}, ${facility.chemical}, ${facility.capacityKt} kilotons`}
                aria-pressed={selected}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(selected ? null : facility.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(selected ? null : facility.id);
                  }
                }}
              />
            );
          })}
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2">
        <p className="max-w-[70%] rounded bg-white/95 px-2 py-1.5 text-[11px] leading-snug text-ink/80 shadow-sm">
          Sample points for layout only. Your live data plugs in here.
        </p>
        <button
          type="button"
          onClick={resetView}
          className="pointer-events-auto min-h-11 rounded border border-ink/20 bg-white px-3 text-xs font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
        >
          Reset zoom
        </button>
      </div>
    </div>
  );
}
