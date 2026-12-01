import { useQuery } from '@apollo/client';
import { GET_ALL_COMPTES, GET_TOTAL_SOLDE } from '../graphql/queries';

export default function CompteList() {
  const { loading, error, data } = useQuery(GET_ALL_COMPTES);
  const { data: stats } = useQuery(GET_TOTAL_SOLDE);

  if (loading) return <p className="text-gray-500">Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur : {error.message}</p>;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Liste des comptes</h2>
      {stats?.totalSolde && (
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="bg-gray-100 rounded p-2"><p className="text-xs text-gray-500">Comptes</p><p className="font-bold">{stats.totalSolde.count}</p></div>
          <div className="bg-gray-100 rounded p-2"><p className="text-xs text-gray-500">Total</p><p className="font-bold">{stats.totalSolde.sum} €</p></div>
          <div className="bg-gray-100 rounded p-2"><p className="text-xs text-gray-500">Moyenne</p><p className="font-bold">{stats.totalSolde.average.toFixed(2)} €</p></div>
        </div>
      )}
      {data.allComptes.length === 0 && <p className="text-gray-500">Aucun compte.</p>}
      <ul className="space-y-2">
        {data.allComptes.map((c) => (
          <li key={c.id} className="border rounded p-3 flex justify-between items-center">
            <span>#{c.id} <span className={c.type === 'EPARGNE' ? 'text-purple-600' : 'text-blue-600'}>{c.type}</span></span>
            <span className="font-semibold">{c.solde} €</span>
            <span className="text-gray-500 text-sm">
              {c.dateCreation ? new Date(c.dateCreation).toLocaleDateString() : '-'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
