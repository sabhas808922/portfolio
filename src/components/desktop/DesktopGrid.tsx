"use client";

import { useEffect, useState, useCallback } from "react";
import { desktopIcons } from "@/config/portfolio";
import { useDesktopStore } from "@/store/useDesktopStore";
import {
  GRID, STRIDE_X, STRIDE_Y,
  getMaxCols, getMaxRows,
  cellToPixel, pixelToCell,
  getDefaultCell, findNearestFreeCell,
} from "@/lib/grid";
import DesktopIcon from "./DesktopIcon";

export default function DesktopGrid() {
  const { iconPositions, isDraggingIcon, setIconPosition, setIsDraggingIcon } = useDesktopStore();

  // Compute grid dimensions reactively from window size
  const [maxCols, setMaxCols] = useState(8);
  const [maxRows, setMaxRows] = useState(6);

  useEffect(() => {
    const update = () => {
      setMaxCols(getMaxCols(window.innerWidth));
      setMaxRows(getMaxRows(window.innerHeight));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /**
   * Build the "occupied" set from currently stored positions, excluding the
   * icon being dragged so it can freely move into its old cell.
   */
  const buildOccupied = useCallback(
    (excludeId: string) => {
      const occupied = new Set<string>();
      desktopIcons.forEach((app) => {
        if (app.id === excludeId) return;
        const pos = iconPositions[app.id];
        if (pos) occupied.add(`${pos.col},${pos.row}`);
      });
      return occupied;
    },
    [iconPositions]
  );

  /**
   * Called by DesktopIcon when the user releases a drag.
   * @param id       - icon id being moved
   * @param baseX    - icon's absolute x before drag started
   * @param baseY    - icon's absolute y before drag started
   * @param offsetX  - info.offset.x from Framer Motion (drag delta)
   * @param offsetY  - info.offset.y from Framer Motion (drag delta)
   */
  const handleSnap = useCallback(
    (id: string, baseX: number, baseY: number, offsetX: number, offsetY: number) => {
      setIsDraggingIcon(false);

      const targetX = baseX + offsetX;
      const targetY = baseY + offsetY;
      const { col: rawCol, row: rawRow } = pixelToCell(targetX, targetY, maxCols, maxRows);

      const occupied = buildOccupied(id);
      const { col, row } = findNearestFreeCell(rawCol, rawRow, occupied, maxCols, maxRows);

      setIconPosition(id, col, row);
    },
    [maxCols, maxRows, buildOccupied, setIconPosition, setIsDraggingIcon]
  );

  /**
   * Resolve the position for each icon:
   * - Use stored position if valid (within current grid bounds)
   * - Otherwise compute default column-first position, skipping cells taken by others
   */
  const resolvedPositions = (() => {
    const result: Record<string, { col: number; row: number }> = {};
    const occupied = new Set<string>();

    desktopIcons.forEach((app, index) => {
      const stored = iconPositions[app.id];
      if (stored && stored.col < maxCols && stored.row < maxRows) {
        result[app.id] = stored;
        occupied.add(`${stored.col},${stored.row}`);
      } else {
        // Auto-assign default — skip already-taken cells
        const defaultPos = getDefaultCell(index, maxRows);
        const safe = findNearestFreeCell(defaultPos.col, defaultPos.row, occupied, maxCols, maxRows);
        result[app.id] = safe;
        occupied.add(`${safe.col},${safe.row}`);
      }
    });
    return result;
  })();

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
              onSnap={(ox, oy) => handleSnap(app.id, x, y, ox, oy)}
            />
          </div>
        );
      })}
    </div>
  );
}

