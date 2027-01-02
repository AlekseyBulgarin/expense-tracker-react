import { filterHistory, historyPage } from '../history.js';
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
  const [requested, setPage] = useState(1);
  const { page, pages, items } = historyPage(matches, requested);
  return (
    <section aria-labelledby="history">
      <h3 id="history">History</h3>
      <label htmlFor="search">Search history</label>
      <input id="search" type="text" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} />
      <label htmlFor="kind">Transaction type</label>
      <select id="kind" value={kind} onChange={event => { setKind(event.target.value); setPage(1); }}>
        <option value="all">All transactions</option>
        <option value="income">Income</option>
        <option value="expense">Expenses</option>
      </select>
      <label htmlFor="order">Sort by</label>
      <select id="order" value={order} onChange={event => { setOrder(event.target.value); setPage(1); }}>
        <option value="original">Ledger order</option>
        <option value="ascending">Amount, lowest first</option>
        <option value="descending">Amount, highest first</option>
      </select>
      {filtered && <button type="button" onClick={() => { setQuery(''); setKind('all'); setPage(1); }}>Clear filters</button>}
      <div role="status">
        {removed && <>
          Deleted {removed.item.text}.{' '}
          <button type="button" onClick={undoDelete}>Undo</button>
        </>}
      </div>
      {transactions.length === 0 && <p>No transactions yet.</p>}
      {filtered && transactions.length > 0 && (
        <p aria-live="polite">{matches.length} of {transactions.length} matched. Subtotal for all matches: {formatMoney(subtotal)}. Balance includes all transactions.</p>
      )}
      {transactions.length > 0 && !matches.length && <p role="status">No matches. Try clearing the filters.</p>}
      <ul className="list">
        {items.map(item => <Transaction key={item.id} transaction={item} />)}
      </ul>
      {pages > 1 && <nav aria-label="History pages">
        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span aria-live="polite"> Page {page} of {pages} </span>
        <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </section>
  );
}
