import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { totals, formatMoney } from '../money.js';
import { makeBackup, readBackup } from '../backup.js';

export default function Backup() {
  const { transactions, removed, restore } = useContext(GlobalContext);
  const [message, setMessage] = useState('');

  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const canRestore = !transactions.length && !removed;

  async function selectFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    setBusy(true);
    setPreview(null);
    setMessage('');
    try {
      setPreview(await readBackup(file));
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'Invalid JSON file.' : error.message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    try {
      const url = URL.createObjectURL(makeBackup(transactions));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'transactions-' + new Date().toISOString().slice(0, 10) + '.json';
      try {
        link.click();
        setMessage('Download requested. Keep the unencrypted file private.');
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section aria-labelledby="backup">
      <h3 id="backup">Local backup</h3>
      <p>Reloading clears this tab. The file includes all transactions, even hidden rows.</p>
      <button type="button" onClick={download} disabled={!transactions.length}>Save JSON</button>
      {canRestore ? (
        <>
          <label htmlFor="file">Restore from JSON</label>
          <input type="file" id="file" accept=".json,application/json" disabled={busy} onChange={selectFile} />
          {preview && <div>
            <p>{preview.length} transactions · Balance {formatMoney(totals(preview).balance)}</p>
            <button type="button" onClick={() => {
              restore(preview);
              setMessage('Backup restored.');
              setPreview(null);
            }}>Confirm restore</button>
            <button type="button" onClick={() => setPreview(null)}>Cancel</button>
          </div>}
        </>
      ) : <p>Open a fresh tab to restore a backup without replacing your history.</p>}
      <p role="status">{message}</p>
    </section>
  );
}
