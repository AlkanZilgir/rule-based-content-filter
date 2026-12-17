export default function ProcessedOutput({ result, rules }) {
  if (!result) {
    return (
      <div className="output empty">
        Enter text and press “Process Text” to see the result here.
      </div>
    );
  }

  const totalMatches = result.matched_rules.reduce((sum, m) => sum + m.count, 0);

  return (
    <>
      <div className="output" aria-live="polite">
        {result.segments.map((segment, index) => (
          <Segment key={index} segment={segment} />
        ))}
      </div>
      <p className="summary">
        {totalMatches === 0
          ? 'No rules matched this text.'
          : `${result.matched_rules.length} of ${rules.length} rules matched, ${totalMatches} ${
              totalMatches === 1 ? 'match' : 'matches'
            } in total.`}
      </p>
    </>
  );
}

// One piece of the text. React escapes the text, so user input is never
// rendered as HTML.
function Segment({ segment }) {
  if (segment.rule_ids.length === 0) {
    return segment.text;
  }

  const hasTooltip = segment.labels.length > 0;
  const style = segment.color
    ? {
        // The color arrives as #rrggbb; "40" adds transparency so text stays readable.
        backgroundColor: `${segment.color}40`,
        boxShadow: `inset 0 -2px 0 ${segment.color}`,
      }
    : undefined;

  return (
    <>
      <mark
        className={hasTooltip ? 'match has-tooltip' : 'match'}
        style={style}
        title={hasTooltip ? segment.labels.join(', ') : undefined}
      >
        {segment.text}
      </mark>
      {segment.end_labels.map((label) => (
        <span key={label} className="tag inline">
          {label}
        </span>
      ))}
    </>
  );
}
