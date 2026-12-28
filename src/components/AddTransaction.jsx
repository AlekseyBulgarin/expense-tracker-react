import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { parseCents } from '../money.js';

let nextId = 1;

export default function AddTransaction() {
  const { addTransaction } = useContext(GlobalContext);
  const [error, setError] = useState('');

  function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = form.elements.description.value.trim();
    const cents = parseCents(form.elements.amount.value);
    if (!text || cents === null) {
      setError(!text ? 'Enter a description.' : 'Enter a nonzero amount with up to two decimal places.');
      form.elements[!text ? 'description' : 'amount'].focus();
      return;
    }
    addTransaction({ text, cents, id: nextId++ });
    setError('');
    form.reset();
    form.elements.description.focus();
  }

  return (
    <>
      <h3>Add transaction</h3>
      <form onSubmit={onSubmit} onInput={() => setError('')}>
        <label htmlFor="description">Description</label>
        <input id="description" name="description" type="text" maxLength={100} required />
        <label htmlFor="amount">Amount in USD (negative for expenses)</label>
        <input id="amount" name="amount" type="text" maxLength={20} placeholder="-12.50" required />
        <div role="alert">{error}</div>
        <button type="submit" className="btn">Add transaction</button>
      </form>
    </>
  );
}
