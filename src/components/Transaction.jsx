import { useContext } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { formatMoney } from '../money.js';

export default function Transaction({ transaction }) {
  const { deleteTransaction } = useContext(GlobalContext);
  const { id, text, cents } = transaction;
  return (
    <li className={cents < 0n ? 'minus' : 'plus'}>
      <span>{text}</span>
      <span>{cents > 0n ? '+' : ''}{formatMoney(cents)}</span>
      <button type="button" className="delete-btn" aria-label={'Delete ' + text}
        onClick={() => deleteTransaction(id)}>×</button>
    </li>
  );
}
