import { useQuery } from '@apollo/client';
import { GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS } from '../graphql/queries';

export default function TransactionList() {
  const { loading, error, data } = useQuery(GET_ALL_TRANSACTIONS);
  const { data: stats } = useQuery(GET_TRANSACTION_STATS);

  if (loading) return <p className="text-gray-500">Chargement...</p>;
  if (error) return <p className="text-red-600">Erreur : {error.message}</p>;

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Historique des transactions</h2>
      {stats?.transactionStats && (
        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="bg-gray-100 rounded p-2"><p className="text-xs text-gray-500">Transactions</p><p className="font-bold">{stats.transactionStats.count}</p></div>
          <div className="bg-green-50 rounded p-2"><p className="text-xs text-gray-500">Dépôts</p><p className="font-bold text-green-600">{stats.transactionStats.sumDepots} €</p></div>
          <div className="bg-red-50 rounded p-2"><p className="text-xs text-gray-500">Retraits</p><p className="font-bold text-red-600">{stats.transactionStats.sumRetraits} €</p></div>
        </div>
      )}
      {data.allTransactions.length === 0 && <p className="text-gray-500">Aucune transaction.</p>}
      <ul className="space-y-2">
        {data.allTransactions.map((t) => (
          <li key={t.id} className="border rounded p-3 flex justify-between items-center">
            <span className={t.type === 'DEPOT' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
              {t.type === 'DEPOT' ? '+' : '-'}{t.montant} €
            </span>
            <span>Compte #{t.compte?.id}</span>
            <span className="text-gray-500 text-sm">{t.date ? new Date(t.date).toLocaleDateString() : '-'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
