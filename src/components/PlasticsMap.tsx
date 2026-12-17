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
  /** Increment to fit the Gulf Coast lon/lat box */
  zoomToGulf: number;
  /** Increment to fit currently visible facility points */
  fitSignal: number;
}

const GULF_BOUNDS = {
  west: -98,
  east: -88,
  south: 27,
  north: 33,
};

const DRAG_THRESHOLD = 6;

function capacityScreenRadius(kt: number): number {
  return Math.max(5.5, Math.sqrt(kt) * 0.55);
}

/** SVG uses translate then scale as right-to-left: p' = p * k + t */
function fitProjectedPoints(
  points: { x: number; y: number }[],
  size: { w: number; h: number },
  pad = 28,
): { k: number; x: number; y: number } | null {
  if (points.length === 0 || size.w <= 0 || size.h <= 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const bw = Math.max(maxX - minX, 8);
  const bh = Math.max(maxY - minY, 8);
  const k = Math.min(
    8,
    Math.max(1.15, Math.min((size.w - pad * 2) / bw, (size.h - pad * 2) / bh)),
  );
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  // After scale(k), center is at (cx*k, cy*k). Translate so it lands at viewport center.
  const x = size.w / 2 - cx * k;
  const y = size.h / 2 - cy * k;
  return { k, x, y };
}

function projectLonLatBox(
  projection: GeoProjection,
  box: typeof GULF_BOUNDS,
): { x: number; y: number }[] {
  // Dense land-biased grid. geoAlbersUsa returns null over open water, so a
  // sparse coastal ring alone drifts the fit northwest (OR/CA / West Texas).
  const samples: [number, number][] = [];
  const lonSteps = 10;
  const latSteps = 8;
  for (let i = 0; i <= lonSteps; i++) {
    const lon = box.west + ((box.east - box.west) * i) / lonSteps;
    for (let j = 0; j <= latSteps; j++) {
      const lat = box.south + ((box.north - box.south) * j) / latSteps;
      samples.push([lon, lat]);
    }
  }
  // Anchor cities that must stay in frame (Houston, Lake Charles, New Orleans, Beaumont)
  samples.push(
    [-95.37, 29.76],
    [-93.22, 30.23],
    [-90.07, 29.95],
    [-94.13, 30.08],
    [-97.74, 30.27],
    [-90.18, 32.3],
  );
  return samples
    .map((c) => projection(c))
    .filter(Boolean)
    .map((pt) => ({ x: pt![0], y: pt![1] }));
}

function pointsInLonLatBox(
  facilities: { facility: Facility; x: number; y: number }[],
  box: typeof GULF_BOUNDS,
): { x: number; y: number }[] {
  return facilities
    .filter(
      ({ facility: f }) =>
        f.lon >= box.west &&
        f.lon <= box.east &&
        f.lat >= box.south &&
        f.lat <= box.north,
    )
    .map((p) => ({ x: p.x, y: p.y }));
}

export default function PlasticsMap({
  facilities,
  selectedId,
  onSelect,
  zoomToGulf,
  fitSignal,
}: PlasticsMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const detailsAnchorRef = useRef<HTMLDivElement>(null);
  const [states, setStates] = useState<FeatureCollection<Geometry> | null>(
    null,
  );
  const [size, setSize] = useState({ w: 640, h: 400 });
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 });
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const gesture = useRef<{
    mode: "none" | "pan" | "pinch";
    pointerId: number | null;
    startX: number;
    startY: number;
    tx: number;
    ty: number;
    dist: number;
    k: number;
    moved: boolean;
    targetId: string | null;
  }>({
    mode: "none",
    pointerId: null,
    startX: 0,
    startY: 0,
    tx: 0,
    ty: 0,
    dist: 0,
    k: 1,
    moved: false,
    targetId: null,
  });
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

  // Zoom to Gulf Coast from projected lon/lat box + in-box facility dots
  useEffect(() => {
    if (zoomToGulf === 0 || !states) return;
    const boxPts = projectLonLatBox(projection, GULF_BOUNDS);
    const facilityPts = pointsInLonLatBox(projected, GULF_BOUNDS);
    // Prefer facility dots so Texas/Louisiana points stay readable in frame;
    // merge with box samples so empty regions still define the geographic extent.
    const pts = facilityPts.length > 0 ? [...boxPts, ...facilityPts] : boxPts;
    const next = fitProjectedPoints(pts, size, 36);
    if (next) setTransform(next);
    // Intentionally keyed only on zoomToGulf so resize/pan are not overwritten
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomToGulf]);

  // Fit to filtered facilities when parent bumps fitSignal
  useEffect(() => {
    if (fitSignal === 0) return;
    if (projected.length === 0) return;
    const next = fitProjectedPoints(
      projected.map((p) => ({ x: p.x, y: p.y })),
      size,
    );
    if (next) setTransform(next);
    // Keyed on fitSignal so filter changes drive the fit, not every re-render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitSignal]);

  useEffect(() => {
    if (!selectedId) return;
    detailsAnchorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [selectedId]);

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

  const facilityIdFromEvent = (e: React.PointerEvent): string | null => {
    const el = (e.target as Element | null)?.closest?.("[data-facility-id]");
    return el?.getAttribute("data-facility-id") ?? null;
  };

  const pointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    const t = transformRef.current;
    gesture.current = {
      mode: "pan",
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      tx: t.x,
      ty: t.y,
      dist: 0,
      k: t.k,
      moved: false,
      targetId: facilityIdFromEvent(e),
    };
  };

  const pointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g.mode !== "pan" || g.pointerId !== e.pointerId) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
      g.moved = true;
    }
    if (!g.moved) return;
    setTransform({
      k: g.k,
      x: g.tx + dx,
      y: g.ty + dy,
    });
  };

  const pointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (g.pointerId !== e.pointerId && g.pointerId !== null) return;

    if (g.mode === "pan" && !g.moved) {
      // Tap/click: select facility under pointer, or clear
      const id = g.targetId ?? facilityIdFromEvent(e);
      if (id) {
        onSelect(id === selectedId ? null : id);
      } else {
        onSelect(null);
      }
    }

    gesture.current.mode = "none";
    gesture.current.pointerId = null;
    gesture.current.targetId = null;
    gesture.current.moved = false;
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const t = transformRef.current;
      gesture.current = {
        mode: "pinch",
        pointerId: null,
        startX: (a.clientX + b.clientX) / 2,
        startY: (a.clientY + b.clientY) / 2,
        tx: t.x,
        ty: t.y,
        dist,
        k: t.k,
        moved: true,
        targetId: null,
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
    <div className="space-y-3">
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
                pointerEvents="none"
              />
            ))}
            {projected.map(({ facility, x, y }) => {
              const selected = facility.id === selectedId;
              // Keep near-constant screen size while zoomed
              const r =
                capacityScreenRadius(facility.capacityKt) /
                Math.pow(transform.k, 0.9);
              return (
                <circle
                  key={facility.id}
                  data-facility-id={facility.id}
                  cx={x}
                  cy={y}
                  r={selected ? r * 1.3 : r}
                  fill={CHEMICAL_COLORS[facility.chemical]}
                  fillOpacity={selected ? 1 : 0.9}
                  stroke={selected ? "#102E48" : "#ffffff"}
                  strokeWidth={(selected ? 2.5 : 1.25) / transform.k}
                  className="cursor-pointer"
                  tabIndex={0}
                  role="button"
                  aria-label={`${facility.name}, ${facility.chemical}, ${facility.capacityKt} kilotons`}
                  aria-pressed={selected}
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
      <div ref={detailsAnchorRef} />
    </div>
  );
}
