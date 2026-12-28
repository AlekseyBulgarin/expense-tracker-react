import { useContext } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { formatMoney } from '../money.js';

export default function IncomeExpenses() {
  const { income, expenses } = useContext(GlobalContext);
  return (
    <div className="inc-exp-container">
      <div><h4>Income</h4><p className="money plus">{formatMoney(income)}</p></div>
      <div><h4>Expenses</h4><p className="money minus">{formatMoney(expenses)}</p></div>
    </div>
  );
}
