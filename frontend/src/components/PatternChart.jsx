
import { formatChartData } from '../utils/formatChartData';
import { repeatChartData } from '../utils/repeatChartData';
import { useState, useEffect, useRef } from 'react';

// Display the parsed pattern as a visual knitting chart
export default function PatternChart({
  parsedArray,
  stitchDetails,
  colorA,
  colorB,
  selectedStitch,
  setSelectedStitch,
  horizontalRepeats,
  verticalRepeats,
}) {
  const originalRows = formatChartData(parsedArray, { stitchDetails });

  const rows = repeatChartData(
    originalRows,
    horizontalRepeats,
    verticalRepeats
    );
    const chartRef = useRef(null);
    const [availableWidth, setAvailableWidth] = useState(500);

    useEffect(() => {
    const container = chartRef.current;

    if (!container || typeof ResizeObserver === 'undefined') {
        return;
    }

    const observer = new ResizeObserver(([entry]) => {
        setAvailableWidth(entry.contentRect.width);
    });

    observer.observe(container);

    return () => observer.disconnect();
    }, []);

    const chartWidth = rows.reduce(
    (max, row) => Math.max(max, row.squares.length),
    0
    );

    const chartHeight = rows.length;

    const cellSize = Math.max(
    1,
    Math.min(
        35,
        (availableWidth - 36) / Math.max(chartWidth, 1),
        400 / Math.max(chartHeight, 1)
    )
    );

  return (
    <div
        className="pattern-chart"
        ref={chartRef}
        style={{ '--cell-size': `${cellSize}px` }}
        >
      {[...rows].reverse().map((row) => (
        <div key={row.rowNumber} className="chart-row">
          {[...row.squares].reverse().map((square) => {
            const isSelected =
              selectedStitch?.row === square.row &&
              selectedStitch?.position === square.position;

            const instruction =
              square.stitch === 'knit'
                ? 'Knit (k1)'
                : square.stitch === 'slip'
                  ? 'Slip (sl1)'
                  : 'Unknown';

            const details = `Row ${square.row}, Stitch ${square.position + 1}: ${instruction}`;

            return (
              <button
                key={square.position}
                type="button"
                className={`chart-cell ${isSelected ? 'selected' : ''}`}
                style={{
                  backgroundColor: square.color === 'A' ? colorA : colorB,
                }}
                onClick={() => setSelectedStitch(square)}
                data-tooltip={details}
                aria-label={details}
                aria-pressed={isSelected}
              />
            );
          })}

          <span className="row-number">{row.rowNumber}</span>
        </div>
      ))}
    </div>
  );
}