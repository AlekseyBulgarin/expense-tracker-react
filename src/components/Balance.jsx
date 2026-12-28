import { useContext } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { formatMoney } from '../money.js';

export default function Balance() {
  const { balance } = useContext(GlobalContext);
  return (
    <>
      <h4>Your balance</h4>
      <h1 aria-live="polite">{formatMoney(balance)}</h1>
    </>
  );
}
