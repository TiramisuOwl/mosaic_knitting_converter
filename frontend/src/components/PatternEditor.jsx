
export default function PatternEditor({
  patternInput,
  setPatternInput,
  handleGenerate,
  loading,
}) {
  return (
    <section className="workspace-panel editor-panel">
      <h2>Pattern Editor</h2>

      <div className="pattern-input">
        <label htmlFor="pattern-text">
          Pattern Instructions
        </label>

        <textarea
          id="pattern-text"
          placeholder={
            "Row 1: With Color A, k2, sl2\n" +
            "Row 3: With Color B, sl2, k2"
          }
          value={patternInput}
          onChange={(event) => setPatternInput(event.target.value)}
          rows={12}
        />
      </div>

      <button
        type="button"
        className="generate-button"
        onClick={handleGenerate}
        disabled={!patternInput.trim() || loading}
      >
        {loading ? 'Generating...' : 'Generate Chart'}
      </button>

      <details className="pattern-guide">
        <summary>Pattern Input Guide</summary>

        <div className="pattern-guide-content">
          <p>
            Enter one row per line with comma-separated
            stitch instructions.
          </p>

          <dl>
            <dt>k3</dt>
            <dd>Knit 3 stitches</dd>

            <dt>sl2</dt>
            <dd>Slip 2 stitches</dd>

            <dt>Using A</dt>
            <dd>Select the working color</dd>

            <dt>*k2, sl2*3</dt>
            <dd>Repeat the stitch group 3 times</dd>

            <dt>RS / WS</dt>
            <dd>Right-side or wrong-side row</dd>
          </dl>

          <p>
            Use two colors and an equal number of stitches
            per row. Row numbers must increase but do not
            have to be consecutive.
          </p>

          <p>
            Colors may be labeled A/B, 1/2, or named.
            Customize the displayed colors in Chart Settings.
          </p>

          <p>
            Wrong-side rows are validated but not displayed.
          </p>

          <strong>Example:</strong>

          <pre>
            {'Row 1: Using A, *k2, sl2*3\n' +
             'Row 3: Using B, *sl2, k2*3'}
          </pre>
        </div>
      </details>
    </section>
  );
}
