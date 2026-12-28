import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import Transaction from './Transaction';

export default function TransactionList() {
  const { transactions, removed, undoDelete } = useContext(GlobalContext);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = transactions.filter(item => item.text.toLowerCase().includes(term));
  return (
    <section aria-labelledby="history">
      <h3 id="history">History</h3>
      <label htmlFor="search">Search history</label>
      <input id="search" type="text" value={query} onChange={event => setQuery(event.target.value)} />
      {term && <button type="button" onClick={() => setQuery('')}>Clear search</button>}
      <div role="status">
        {removed && <>
          Deleted {removed.item.text}.{' '}
          <button type="button" onClick={undoDelete}>Undo</button>
        </>}
      </div>
      {transactions.length === 0 && <p>No transactions yet.</p>}
      {term && transactions.length > 0 && (
        <p aria-live="polite">{matches.length} of {transactions.length} shown. Totals include all transactions.</p>
      )}
      <ul className="list">
        {matches.map(item => <Transaction key={item.id} transaction={item} />)}
      </ul>
    </section>
  );
}
