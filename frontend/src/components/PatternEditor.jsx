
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
          placeholder="Row 1: With Color A, k1, sl1, k1..."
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
    </section>
  );
}