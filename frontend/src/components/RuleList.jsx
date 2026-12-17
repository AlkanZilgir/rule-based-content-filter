const MATCH_TYPE_LABELS = {
  contains: 'Contains',
  startsWith: 'Starts with',
  exact: 'Exact match',
};

const ACTION_LABELS = {
  highlight: 'Highlight',
  tooltip: 'Tooltip',
};

export default function RuleList({ rules, loading, error, matchCounts }) {
  if (loading) return <p className="muted">Loading rules…</p>;
  if (error) return <p className="error" role="alert">{error}</p>;
  if (rules.length === 0) {
    return <p className="muted">No rules yet. Create the first one below.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="rules-table">
        <thead>
          <tr>
            <th>Keyword</th>
            <th>Match type</th>
            <th>Action</th>
            <th>Color / Label</th>
            <th className="num">Matches</th>
          </tr>
        </thead>
        <tbody>
          {rules.map((rule) => {
            const count = matchCounts ? matchCounts[rule.id] || 0 : null;
            return (
              <tr key={rule.id} className={count > 0 ? 'matched' : undefined}>
                <td className="keyword">{rule.keyword}</td>
                <td>{MATCH_TYPE_LABELS[rule.match_type]}</td>
                <td>{ACTION_LABELS[rule.action_type]}</td>
                <td>
                  {rule.action_type === 'highlight' ? (
                    <span
                      className="swatch"
                      style={{ backgroundColor: rule.color }}
                      title={rule.color}
                    />
                  ) : (
                    <span className="tag">{rule.label}</span>
                  )}
                </td>
                <td className="num">
                  {count === null ? '–' : count > 0 ? <strong>{count}</strong> : 0}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
