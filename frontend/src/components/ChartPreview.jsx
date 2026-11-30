
import PatternChart from './PatternChart';
import StitchDetails from './StitchDetails';
import { exportChartPdf } from '../utils/exportChartPdf';

export default function ChartPreview({
  response,
  error,
  loading,
  hasChart,
  chartWidth,
  chartHeight,
  colorA,
  colorB,
  selectedStitch,
  setSelectedStitch,
  horizontalRepeats,
  verticalRepeats,
}) {
  const handleExportPdf = () => {
    if (!hasChart) {
      return;
    }

    exportChartPdf({
      parsedArray: response.parsed_array,
      stitchDetails: response.stitch_details,
      colorA,
      colorB,
      horizontalRepeats,
      verticalRepeats,
    });
  };

  return (
    <section className="workspace-panel preview-panel">
      <div className="chart-preview-header">
        <div className="chart-preview-title">
          <h2>Chart Preview</h2>

          {hasChart && (
            <span className="chart-dimensions" aria-live="polite">
              {chartWidth} stitches × {chartHeight} chart rows
            </span>
          )}
        </div>

        <button
          type="button"
          className="export-pdf-button"
          onClick={handleExportPdf}
          disabled={!hasChart || loading}
        >
          Export PDF
        </button>
      </div>

      <div className="chart-placeholder">
        {error ? (
          <p role="alert">{error}</p>
        ) : response?.success && Array.isArray(response.parsed_array) ? (
          <PatternChart
            parsedArray={response.parsed_array}
            stitchDetails={response.stitch_details}
            colorA={colorA}
            colorB={colorB}
            selectedStitch={selectedStitch}
            setSelectedStitch={setSelectedStitch}
            horizontalRepeats={horizontalRepeats}
            verticalRepeats={verticalRepeats}
          />
        ) : response && !response.success ? (
          <p role="alert">{response.instructions}</p>
        ) : response?.success ? (
          <p>Chart data is not available.</p>
        ) : loading ? (
          <p>Generating chart...</p>
        ) : (
          <p>Your generated chart will appear here.</p>
        )}
      </div>

      <StitchDetails selectedStitch={selectedStitch} />
    </section>
  );
}