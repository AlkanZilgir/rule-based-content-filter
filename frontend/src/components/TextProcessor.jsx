import { useState } from 'react';
import { processText } from '../api.js';
import ProcessedOutput from './ProcessedOutput.jsx';

export default function TextProcessor({ rules, result, onResult }) {
  const [text, setText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setProcessing(true);
    try {
      onResult(await processText(text));
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <form className="text-form" onSubmit={handleSubmit}>
        <label htmlFor="input-text">Input text</label>
        <textarea
          id="input-text"
          rows={6}
          value={text}
          maxLength={20000}
          placeholder="The meeting with the finance team is tomorrow. The deadline is urgent."
          onChange={(e) => setText(e.target.value)}
        />
        <div className="form-footer">
          <button type="submit" className="primary" disabled={processing || !text.trim()}>
            {processing ? 'Processing…' : 'Process Text'}
          </button>
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      </form>

      <h3>Processed output</h3>
      <ProcessedOutput result={result} rules={rules} />
    </>
  );
}
