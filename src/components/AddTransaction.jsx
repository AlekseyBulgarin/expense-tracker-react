import { useContext, useState } from 'react';
import { GlobalContext } from '../context/GlobalState';
import { MAX_ROWS } from '../backup.js';
import { parseCents } from '../money.js';

let nextId = 1;

export default function AddTransaction() {
  const { transactions, addTransaction } = useContext(GlobalContext);
  const [error, setError] = useState(null);

  if (transactions.length >= MAX_ROWS) {
    return <p role="status">This ledger has reached 5,000 entries. Save JSON before starting a new ledger in another tab, or remove an entry.</p>;
  }

  function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = form.elements.description.value.trim();
    const cents = parseCents(form.elements.amount.value);
    if (!text || cents === null) {
      const field = !text ? 'description' : 'amount';
      setError({ field, message: !text ? 'Enter a description.' : 'Enter a nonzero amount of up to 20 characters with at most two decimal places.' });
      form.elements[field].focus();
      return;
    }
    addTransaction({ text, cents, id: nextId++ });
    setError(null);
    form.reset();
    form.elements.description.focus();
  }

  function validation(field) {
    const invalid = error?.field === field;
    return {
      'aria-invalid': invalid,
      'aria-describedby': invalid ? 'entry-error' : undefined,
      onInput: () => { if (invalid) setError(null); },
    };
  }

  return (
    <>
      <h3>Add transaction</h3>
      <form onSubmit={onSubmit} noValidate>
        <label htmlFor="description">Description</label>
        <input id="description" {...validation("description")} name="description" type="text" maxLength={100} required />
        <label htmlFor="amount">Amount in USD (negative for expenses)</label>
        <input id="amount" {...validation("amount")} name="amount" type="text" placeholder="-12.50" required />
        <div id="entry-error" role="alert">{error?.message}</div>
        <button type="submit" className="btn">Add transaction</button>
      </form>
    </>
  );
}
