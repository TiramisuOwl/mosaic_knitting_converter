
import { jsPDF } from 'jspdf';
import { formatChartData } from './formatChartData';
import { repeatChartData } from './repeatChartData';

export function exportChartPdf({
  parsedArray,
  stitchDetails,
  colorA,
  colorB,
  horizontalRepeats = 1,
  verticalRepeats = 1,
}) {
  const originalRows = formatChartData(parsedArray, {
    stitchDetails,
  });

  const rows = repeatChartData(
    originalRows,
    horizontalRepeats,
    verticalRepeats
  );

  if (rows.length === 0) {
    return;
  }

  const chartWidth = Math.max(
    ...rows.map((row) => row.squares.length)
  );

  const chartHeight = rows.length;

  if (chartWidth === 0) {
    return;
  }

  // Choose a page orientation based on chart dimensions.
  const orientation =
    chartWidth > chartHeight ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const margin = 15;
  const chartTop = 48;
  const rowNumberWidth = 12;
  const footerSpace = 40;

  // Scale the chart to fit the printable page.
  const availableWidth =
    pageWidth - margin * 2 - rowNumberWidth;

  const availableHeight =
    pageHeight - chartTop - footerSpace;

  const cellSize = Math.min(
    10,
    availableWidth / chartWidth,
    availableHeight / chartHeight
  );

  const gridWidth = chartWidth * cellSize;
  const gridHeight = chartHeight * cellSize;

  const chartLeft =
    (pageWidth - gridWidth - rowNumberWidth) / 2;

  // Document header.
  pdf.setTextColor(35, 35, 35);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);

  pdf.text('Mosaic Knitting Chart', margin, 20);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);

  pdf.text(
    'Generated using Mosaic Knitting Converter',
    margin,
    27
  );

  pdf.setDrawColor(200, 200, 200);
  pdf.setLineWidth(0.3);
  pdf.line(margin, 32, pageWidth - margin, 32);

  // Chart dimensions and repeat information.
  pdf.text(
    `Dimensions: ${chartWidth} stitches x ${chartHeight} chart rows`,
    margin,
    38
  );

  pdf.text(
    `Repeats: ${horizontalRepeats} horizontal x ${verticalRepeats} vertical`,
    margin,
    43
  );

  // Draw the chart in the same orientation as the preview.
  const displayRows = [...rows].reverse();

  displayRows.forEach((row, rowIndex) => {
    const y = chartTop + rowIndex * cellSize;

    const displaySquares = [...row.squares].reverse();

    displaySquares.forEach((square, columnIndex) => {
      const x = chartLeft + columnIndex * cellSize;

      const color = square.color === 'A' ? colorA : colorB;

      pdf.setFillColor(color);
      pdf.setDrawColor(150, 150, 150);
      pdf.setLineWidth(Math.min(0.15, cellSize / 10));

      pdf.rect(x, y, cellSize, cellSize, 'FD');
    });

    // Draw the corresponding row number.
    pdf.setTextColor(35, 35, 35);
    pdf.setFontSize(
      Math.max(3, Math.min(10, cellSize * 2))
    );

    pdf.text(
      String(row.rowNumber),
      chartLeft + displaySquares.length * cellSize + 3,
      y + cellSize / 2,
      { baseline: 'middle' }
    );
  });

  // Color legend.
  const legendY = chartTop + gridHeight + 12;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text('Color Legend', margin, legendY);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setLineWidth(0.2);
  pdf.setDrawColor(150, 150, 150);

  pdf.setFillColor(colorA);
  pdf.rect(margin, legendY + 5, 6, 6, 'FD');
  pdf.text('Color A', margin + 10, legendY + 9.5);

  pdf.setFillColor(colorB);
  pdf.rect(margin + 45, legendY + 5, 6, 6, 'FD');
  pdf.text('Color B', margin + 55, legendY + 9.5);

  // Page footer.
  pdf.setDrawColor(200, 200, 200);
  pdf.line(
    margin,
    pageHeight - 15,
    pageWidth - margin,
    pageHeight - 15
  );

  pdf.setTextColor(100, 100, 100);
  pdf.setFontSize(9);

  pdf.text(
    'Page 1 of 1',
    pageWidth / 2,
    pageHeight - 9,
    { align: 'center' }
  );

  // Download the finished PDF.
  pdf.save('mosaic-knitting-chart.pdf');
}
