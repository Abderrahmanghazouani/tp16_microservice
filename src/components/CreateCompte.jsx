import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { SAVE_COMPTE } from '../graphql/mutations';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';
import { TypeCompte } from '../graphql/types';

// date du jour au format "yyyy/MM/dd" (format accepte par java.util.Date cote Spring)
const today = () => new Date().toISOString().slice(0, 10).replaceAll('-', '/');

export default function CreateCompte() {
  const [solde, setSolde] = useState('');
  const [type, setType] = useState(TypeCompte.COURANT);
  const [saveCompte, { loading, error }] = useMutation(SAVE_COMPTE, {
    refetchQueries: [{ query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE }],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveCompte({
        variables: { compte: { solde: parseFloat(solde), dateCreation: today(), type } },
      });
      setSolde('');
      setType(TypeCompte.COURANT);
    } catch (err) {
      console.error('Erreur lors de la creation du compte :', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">Créer un compte</h2>
      <input
        type="number" min="0" step="0.01" required value={solde}
        onChange={(e) => setSolde(e.target.value)} placeholder="Solde initial (€)"
        className="w-full border rounded px-3 py-2"
      />
      <select value={type} onChange={(e) => setType(e.target.value)} className="w-full border rounded px-3 py-2">
        <option value={TypeCompte.COURANT}>Courant</option>
        <option value={TypeCompte.EPARGNE}>Épargne</option>
      </select>
      <button type="submit" disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Création...' : 'Créer le compte'}
      </button>
      {error && <p className="text-red-600 text-sm">Erreur : {error.message}</p>}
    </form>
  );
}
