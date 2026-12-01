import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { ADD_TRANSACTION } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeTransaction } from '../graphql/types';

export default function TransactionForm() {
  const { data } = useQuery(GET_ALL_COMPTES);
  const [compteId, setCompteId] = useState('');
  const [montant, setMontant] = useState('');
  const [type, setType] = useState(TypeTransaction.DEPOT);
  const [addTransaction, { loading, error }] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [
      { query: GET_ALL_TRANSACTIONS }, { query: GET_TRANSACTION_STATS },
      { query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE },
    ],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addTransaction({
        variables: { transactionRequest: { compteId, montant: parseFloat(montant), type } },
      });
      setMontant('');
    } catch (err) {
      console.error('Erreur lors de la transaction :', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">Nouvelle transaction</h2>
      <select required value={compteId} onChange={(e) => setCompteId(e.target.value)} className="w-full border rounded px-3 py-2">
        <option value="">-- Choisir un compte --</option>
        {data?.allComptes.map((c) => (
          <option key={c.id} value={c.id}>#{c.id} — {c.type} ({c.solde} €)</option>
        ))}
      </select>
      <input
        type="number" min="0.01" step="0.01" required value={montant}
        onChange={(e) => setMontant(e.target.value)} placeholder="Montant (€)"
        className="w-full border rounded px-3 py-2"
      />
      <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border rounded px-3 py-2">
        <option value={TypeTransaction.DEPOT}>Dépôt</option>
        <option value={TypeTransaction.RETRAIT}>Retrait</option>
      </select>
      <button type="submit" disabled={loading}
        className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50">
        {loading ? 'Envoi...' : 'Ajouter la transaction'}
      </button>
      {error && <p className="text-red-600 text-sm">Erreur : {error.message}</p>}
    </form>
  );
}
