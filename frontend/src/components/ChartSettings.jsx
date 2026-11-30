
import PatternColors from './PatternColors';
import PatternRepeats from './PatternRepeats';

export default function ChartSettings({
  colorA,
  colorB,
  setColorA,
  setColorB,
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
    <section className="workspace-panel settings-panel">
      <h2>Chart Settings</h2>

      <PatternColors
        colorA={colorA}
        colorB={colorB}
        setColorA={setColorA}
        setColorB={setColorB}
      />

      <PatternRepeats
        horizontalInput={horizontalInput}
        verticalInput={verticalInput}
        horizontalValid={horizontalValid}
        verticalValid={verticalValid}
        hasChart={hasChart}
        exceedsChartLimit={exceedsChartLimit}
        handleRepeatChange={handleRepeatChange}
        maxRepeats={maxRepeats}
        maxChartCells={maxChartCells}
      />
    </section>
  );
}