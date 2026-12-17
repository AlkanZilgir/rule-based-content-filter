import { useEffect, useState } from 'react';
import { fetchRules } from './api.js';
import RuleList from './components/RuleList.jsx';
import RuleForm from './components/RuleForm.jsx';
import TextProcessor from './components/TextProcessor.jsx';

export default function App() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  // Result of the last "Process Text" call, or null if nothing was processed yet.
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchRules()
      .then(setRules)
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, []);

  function handleRuleCreated(rule) {
    setRules((current) => [...current, rule]);
  }

  // rule id -> number of matches in the last processed text
  const matchCounts = result
    ? Object.fromEntries(result.matched_rules.map((m) => [m.rule_id, m.count]))
    : null;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Rule-Based Content Filter</h1>
        <p>Define rules, enter text, and see the matches marked.</p>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Rule Management</h2>
          <RuleList
            rules={rules}
            loading={loading}
            error={loadError}
            matchCounts={matchCounts}
          />
          <RuleForm onCreated={handleRuleCreated} />
        </section>

        <section className="panel">
          <h2>Text Processing</h2>
          <TextProcessor rules={rules} result={result} onResult={setResult} />
        </section>
      </main>
    </div>
  );
}
