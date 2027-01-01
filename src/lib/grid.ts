// ── Grid layout constants ─────────────────────────────────────────────────
// All measurements in px. Keep in sync with DesktopIcon's w-24 (96px) width.

export const GRID = {
  /** Icon cell width (matches w-24) */
  cellW: 96,
  /** Icon cell height (icon box + label + breathing room) */
  cellH: 104,
  /** Horizontal gap between cells */
  gapX: 16,
  /** Vertical gap between cells */
  gapY: 12,
  /** Distance from top of viewport to first cell row (taskbar = 32px + padding) */
  padTop: 52,
  /** Distance from left edge */
  padLeft: 16,
  /** Distance from right edge */
  padRight: 16,
  /** Distance from bottom edge (dock ≈ 72px + padding) */
  padBottom: 88,
} as const;

/** Horizontal distance between cell origins */
export const STRIDE_X = GRID.cellW + GRID.gapX;
/** Vertical distance between cell origins */
export const STRIDE_Y = GRID.cellH + GRID.gapY;

/** Compute how many columns fit in the given viewport width */
export function getMaxCols(viewportW: number): number {
  return Math.max(1, Math.floor((viewportW - GRID.padLeft - GRID.padRight) / STRIDE_X));
}

/** Compute how many rows fit in the given viewport height */
export function getMaxRows(viewportH: number): number {
  return Math.max(1, Math.floor((viewportH - GRID.padTop - GRID.padBottom) / STRIDE_Y));
}

/** Convert a grid cell to its top-left pixel position */
export function cellToPixel(col: number, row: number): { x: number; y: number } {
  return {
    x: GRID.padLeft + col * STRIDE_X,
    y: GRID.padTop  + row * STRIDE_Y,
  };
}

/** Convert an absolute pixel position to the nearest grid cell */
export function pixelToCell(
  px: number,
  py: number,
  maxCols: number,
  maxRows: number,
): { col: number; row: number } {
  const col = Math.round((px - GRID.padLeft) / STRIDE_X);
  const row = Math.round((py - GRID.padTop)  / STRIDE_Y);
  return {
    col: Math.max(0, Math.min(col, maxCols - 1)),
    row: Math.max(0, Math.min(row, maxRows - 1)),
  };
}

/**
 * Default column-first layout: fills rows in column 0 before moving to column 1.
 * Matches classic macOS left-column icon placement.
 */
export function getDefaultCell(
  index: number,
  maxRows: number,
): { col: number; row: number } {
  return {
    col: Math.floor(index / maxRows),
    row: index % maxRows,
  };
}

/**
 * Spiral (BFS-like) search for the nearest unoccupied cell around (targetCol, targetRow).
 * @param occupied  Set of "col,row" strings that are taken
 * @param excludeId The id being moved (its old cell is not "occupied" for this search)
 */
export function findNearestFreeCell(
  targetCol: number,
  targetRow: number,
  occupied: Set<string>,
  maxCols: number,
  maxRows: number,
): { col: number; row: number } {
  const key = (c: number, r: number) => `${c},${r}`;

  if (!occupied.has(key(targetCol, targetRow))) {
    return { col: targetCol, row: targetRow };
  }

  const limit = Math.max(maxCols, maxRows);
  for (let radius = 1; radius <= limit; radius++) {
    for (let dc = -radius; dc <= radius; dc++) {
      for (let dr = -radius; dr <= radius; dr++) {
        // Only check the outer shell of this radius square
        if (Math.abs(dc) !== radius && Math.abs(dr) !== radius) continue;
        const c = targetCol + dc;
        const r = targetRow + dr;
        if (c < 0 || c >= maxCols || r < 0 || r >= maxRows) continue;
        if (!occupied.has(key(c, r))) return { col: c, row: r };
      }
    }
  }

  // Absolute fallback — should never reach here if grid has free cells
  return { col: targetCol, row: targetRow };
}
