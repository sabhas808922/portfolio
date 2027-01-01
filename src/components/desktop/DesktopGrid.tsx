"use client";

import { desktopIcons } from "@/config/portfolio";
import { useDesktopStore } from "@/store/useDesktopStore";
import {
  GRID, STRIDE_X, STRIDE_Y,
  getMaxCols, getMaxRows,
  cellToPixel, pixelToCell,
  getDefaultCell, findNearestFreeCell,
} from "@/lib/grid";
import { useViewport } from "@/hooks/useViewport";
import DesktopIcon from "./DesktopIcon";

export default function DesktopGrid() {
  const { iconPositions, isDraggingIcon, setIconPosition, setIsDraggingIcon } = useDesktopStore();

  const { width, height } = useViewport();
  const maxCols = getMaxCols(width);
  const maxRows = getMaxRows(height);

  // Resolve a unique cell per icon: user-placed icons first, then defaults fill the gaps.
  const resolvedPositions: Record<string, { col: number; row: number }> = {};
  const taken = new Set<string>();
  const place = (id: string, target: { col: number; row: number }) => {
    const cell = findNearestFreeCell(target.col, target.row, taken, maxCols, maxRows);
    resolvedPositions[id] = cell;
    taken.add(`${cell.col},${cell.row}`);
  };
  const isStored = (id: string) => {
    const pos = iconPositions[id];
    return !!pos && pos.col < maxCols && pos.row < maxRows;
  };
  desktopIcons.forEach((app) => {
    if (isStored(app.id)) place(app.id, iconPositions[app.id]);
  });
  desktopIcons.forEach((app, index) => {
    if (!isStored(app.id)) place(app.id, getDefaultCell(index, maxRows));
  });

  /** Snap a dropped icon to the nearest cell not used by another icon. */
  const handleSnap = (id: string, x: number, y: number) => {
    setIsDraggingIcon(false);
    const target = pixelToCell(x, y, maxCols, maxRows);
    const occupied = new Set(
      Object.entries(resolvedPositions)
        .filter(([otherId]) => otherId !== id)
        .map(([, p]) => `${p.col},${p.row}`)
    );
    const { col, row } = findNearestFreeCell(target.col, target.row, occupied, maxCols, maxRows);
    setIconPosition(id, col, row);
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">

      {/* ── Grid overlay: CSS background lines, zero DOM cost ── */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: isDraggingIcon ? 1 : 0,
          backgroundImage: [
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          ].join(","),
          backgroundSize: `${STRIDE_X}px ${STRIDE_Y}px`,
          backgroundPosition: `${GRID.padLeft}px ${GRID.padTop}px`,
          pointerEvents: "none",
        }}
      />

      {/* ── Icons at their resolved grid positions ── */}
      {desktopIcons.map((app) => {
        const pos = resolvedPositions[app.id];
        if (!pos) return null;
        const { x, y } = cellToPixel(pos.col, pos.row);

        return (
          <div
            key={app.id}
            className="absolute pointer-events-auto"
            style={{ left: x, top: y, width: GRID.cellW, zIndex: 1 }}
          >
            <DesktopIcon
              app={app}
              onDragStart={() => setIsDraggingIcon(true)}
              onSnap={(ox, oy) => handleSnap(app.id, x + ox, y + oy)}
            />
          </div>
        );
      })}
    </div>
  );
}

