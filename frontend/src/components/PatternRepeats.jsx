
export default function PatternRepeats({
  horizontalInput,
  verticalInput,
  horizontalValid,
  verticalValid,
  hasChart,
  exceedsChartLimit,
  handleRepeatChange,
  maxRepeats,
  maxChartCells,
}) {
  return (
    <div className="pattern-repeats">
      <h3>Pattern Repeats</h3>

      <div className="repeat-input-group">
        <div className="repeat-input">
          <label htmlFor="horizontal-repeats">
            Horizontal Repeats
          </label>

          <input
            id="horizontal-repeats"
            type="number"
            min="1"
            max={maxRepeats}
            step="1"
            value={horizontalInput}
            disabled={!hasChart}
            aria-invalid={!horizontalValid}
            onChange={(event) =>
              handleRepeatChange(event.target.value, 'horizontal')
            }
          />

          {!horizontalValid && (
            <span className="repeat-error">
              Enter a whole number from 1 to {maxRepeats}.
            </span>
          )}
        </div>

        <div className="repeat-input">
          <label htmlFor="vertical-repeats">
            Vertical Repeats
          </label>

          <input
            id="vertical-repeats"
            type="number"
            min="1"
            max={maxRepeats}
            step="1"
            value={verticalInput}
            disabled={!hasChart}
            aria-invalid={!verticalValid}
            onChange={(event) =>
              handleRepeatChange(event.target.value, 'vertical')
            }
          />

          {!verticalValid && (
            <span className="repeat-error">
              Enter a whole number from 1 to {maxRepeats}.
            </span>
          )}
        </div>
      </div>

      {exceedsChartLimit && (
        <p className="repeat-error" role="alert">
          Reduce the repeat counts. Repeated charts are limited
          to {maxChartCells.toLocaleString()} cells.
        </p>
      )}

      {!hasChart && (
        <p className="repeat-hint">
          Generate a chart to customize pattern repeats.
        </p>
      )}
    </div>
  );
}