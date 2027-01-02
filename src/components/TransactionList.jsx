import { filterHistory } from '../history.js';
import { formatMoney } from '../money.js';
import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import Transaction from './Transaction';

export default function TransactionList() {
  const { transactions, removed, undoDelete } = useContext(GlobalContext);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [order, setOrder] = useState('original');
  const { matches, filtered, subtotal } = filterHistory(transactions, query, kind, order);
  return (
    <section aria-labelledby="history">
      <h3 id="history">History</h3>
      <label htmlFor="search">Search history</label>
      <input id="search" type="text" value={query} onChange={event => setQuery(event.target.value)} />
      <label htmlFor="kind">Transaction type</label>
      <select id="kind" value={kind} onChange={event => setKind(event.target.value)}>
        <option value="all">All transactions</option>
        <option value="income">Income</option>
        <option value="expense">Expenses</option>
      </select>
      <label htmlFor="order">Sort by</label>
      <select id="order" value={order} onChange={event => setOrder(event.target.value)}>
        <option value="original">Ledger order</option>
        <option value="ascending">Amount, lowest first</option>
        <option value="descending">Amount, highest first</option>
      </select>
      {filtered && <button type="button" onClick={() => { setQuery(''); setKind('all'); }}>Clear filters</button>}
      <div role="status">
        {removed && <>
          Deleted {removed.item.text}.{' '}
          <button type="button" onClick={undoDelete}>Undo</button>
        </>}
      </div>
      {transactions.length === 0 && <p>No transactions yet.</p>}
      {filtered && transactions.length > 0 && (
        <p aria-live="polite">{matches.length} of {transactions.length} shown. Subtotal: {formatMoney(subtotal)}. Balance includes all transactions.</p>
      )}
      {transactions.length > 0 && !matches.length && <p role="status">No matches. Try clearing the filters.</p>}
      <ul className="list">
        {matches.map(item => <Transaction key={item.id} transaction={item} />)}
      </ul>
    </section>
  );
}
