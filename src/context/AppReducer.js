export default function reducer(state, { type, payload }) {
  const { transactions, removed } = state;
  switch (type) {
    case 'RESTORE':
      if (transactions.length || removed || !payload.length) return state;
      return { transactions: payload, removed: null };
    case 'ADD_TRANSACTION':
      return { transactions: [payload, ...transactions], removed: null };
    case 'DELETE_TRANSACTION': {
      const index = transactions.findIndex(item => item.id === payload);
      if (index < 0) return state;
      const remaining = transactions.slice();
      const [item] = remaining.splice(index, 1);
      return { transactions: remaining, removed: { item, index } };
    }
    case 'UNDO_DELETE': {
      if (!removed) return state;
      const restored = transactions.slice();
      restored.splice(removed.index, 0, removed.item);
      return { transactions: restored, removed: null };
    }
    default:
      return state;
  }
}
