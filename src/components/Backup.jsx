import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { makeBackup } from '../backup.js';

export default function Backup() {
  const { transactions } = useContext(GlobalContext);
  const [message, setMessage] = useState('');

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
      <p role="status">{message}</p>
    </section>
  );
}
