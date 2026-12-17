import { useState } from 'react';
import { createRule } from '../api.js';

export default function RuleForm({ onCreated }) {
  const [keyword, setKeyword] = useState('');
  const [matchType, setMatchType] = useState('contains');
  const [actionType, setActionType] = useState('highlight');
  const [color, setColor] = useState('#e5484d');
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    if (!keyword.trim()) {
      setError('Enter a keyword.');
      return;
    }
    if (actionType === 'tooltip' && !label.trim()) {
      setError('Enter a label for the tooltip.');
      return;
    }

    setSaving(true);
    try {
      const rule = await createRule({
        keyword,
        match_type: matchType,
        action_type: actionType,
        color: actionType === 'highlight' ? color : null,
        label: actionType === 'tooltip' ? label : null,
      });
      onCreated(rule);
      setKeyword('');
      setLabel('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="rule-form" onSubmit={handleSubmit}>
      <h3>Add new rule</h3>

      <label htmlFor="keyword">Keyword</label>
      <input
        id="keyword"
        type="text"
        value={keyword}
        maxLength={100}
        placeholder="e.g. urgent"
        onChange={(e) => setKeyword(e.target.value)}
      />

      <label htmlFor="match-type">Match type</label>
      <select id="match-type" value={matchType} onChange={(e) => setMatchType(e.target.value)}>
        <option value="contains">Contains</option>
        <option value="startsWith">Starts with</option>
        <option value="exact">Exact match</option>
      </select>

      <label htmlFor="action-type">Action</label>
      <select id="action-type" value={actionType} onChange={(e) => setActionType(e.target.value)}>
        <option value="highlight">Highlight</option>
        <option value="tooltip">Tooltip</option>
      </select>

      {actionType === 'highlight' ? (
        <>
          <label htmlFor="color">Color</label>
          <input
            id="color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </>
      ) : (
        <>
          <label htmlFor="label">Label</label>
          <input
            id="label"
            type="text"
            value={label}
            maxLength={50}
            placeholder="e.g. IMPORTANT"
            onChange={(e) => setLabel(e.target.value)}
          />
        </>
      )}

      <div className="form-footer">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Rule'}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </form>
  );
}
