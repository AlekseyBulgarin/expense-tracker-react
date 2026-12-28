import { useContext } from 'react';
import { GlobalContext } from '../context/GlobalState';
import Transaction from './Transaction';

export default function TransactionList() {
  const { transactions, removed, undoDelete } = useContext(GlobalContext);
  return (
    <section aria-labelledby="history">
      <h3 id="history">History</h3>
      <div role="status">
        {removed && <>
          Deleted {removed.item.text}.{' '}
          <button type="button" onClick={undoDelete}>Undo</button>
        </>}
      </div>
      {transactions.length === 0 && <p>No transactions yet.</p>}
      <ul className="list">
        {transactions.map(item => <Transaction key={item.id} transaction={item} />)}
      </ul>
    </section>
  );
}
