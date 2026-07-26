import React from 'react';

/**
 * Generates an SVG barcode representation (Code 128 style pattern simulation)
 */
export const BarcodeSVG: React.FC<{ value: string; width?: number; height?: number }> = ({
  value,
  width = 180,
  height = 50,
}) => {
  // Deterministic pseudo-random bar pattern based on hash of text value
  const generateBarPattern = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const bars: number[] = [1, 0, 1]; // Start guard
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      bars.push((code % 3) + 1, 1, ((code * 7) % 3) + 1, 1);
    }
    bars.push(1, 0, 1, 1, 1); // Stop guard
    return bars;
  };

  const pattern = generateBarPattern(value);
  const totalUnits = pattern.reduce((acc, curr) => acc + curr, 0);
  const unitWidth = width / totalUnits;

  let xPos = 0;
  const rects: React.ReactNode[] = [];

  pattern.forEach((widthUnits, index) => {
    const isBar = index % 2 === 0;
    const barWidth = widthUnits * unitWidth;
    if (isBar) {
      rects.push(
        <rect
          key={index}
          x={xPos}
          y={0}
          width={barWidth}
          height={height}
          fill="#000"
        />
      );
    }
    xPos += barWidth;
  });

  return (
    <div className="flex flex-col items-center">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="bg-white p-1">
        {rects}
      </svg>
      <span className="font-mono text-[11px] tracking-widest text-black font-bold mt-1 uppercase">
        {value}
      </span>
    </div>
  );
};

/**
 * Generates a clean vector QR Code SVG simulation with quiet zone & finder patterns
 */
export const QRCodeSVG: React.FC<{ value: string; size?: number }> = ({
  value,
  size = 110,
}) => {
  const gridSize = 21; // Standard Version 1 QR matrix size
  const cellSize = size / gridSize;

  // Generate deterministic grid pattern based on string value
  const grid: boolean[][] = Array.from({ length: gridSize }, () =>
    Array(gridSize).fill(false)
  );

  // Helper to place 7x7 position finder patterns
  const placeFinder = (startRow: number, startCol: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        if (
          r === 0 || r === 6 || c === 0 || c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          grid[startRow + r][startCol + c] = true;
        }
      }
    }
  };

  // Place 3 position finders
  placeFinder(0, 0);
  placeFinder(0, gridSize - 7);
  placeFinder(gridSize - 7, 0);

  // Timing patterns
  for (let i = 8; i < gridSize - 8; i += 2) {
    grid[6][i] = true;
    grid[i][6] = true;
  }

  // Populate rest deterministically with seed from string
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed = (seed * 31 + value.charCodeAt(i)) % 1000000007;
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      // Don't overwrite finders or timing
      const inTopLeftFinder = r < 8 && c < 8;
      const inTopRightFinder = r < 8 && c >= gridSize - 8;
      const inBottomLeftFinder = r >= gridSize - 8 && c < 8;
      if (!inTopLeftFinder && !inTopRightFinder && !inBottomLeftFinder && r !== 6 && c !== 6) {
        seed = (seed * 16807) % 2147483647;
        grid[r][c] = seed % 2 === 0;
      }
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white p-1 rounded-sm">
      {grid.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize + 0.2}
              height={cellSize + 0.2}
              fill="#000"
            />
          ) : null
        )
      )}
    </svg>
  );
};
