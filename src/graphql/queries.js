import { gql } from '@apollo/client';

// Requete pour recuperer tous les comptes
export const GET_ALL_COMPTES = gql`
  query GetAllComptes {
    allComptes { id solde dateCreation type }
  }
`;

// Requete pour recuperer un compte par ID
export const GET_COMPTE_BY_ID = gql`
  query GetCompteById($id: ID!) {
    compteById(id: $id) { id solde dateCreation type }
  }
`;

// Requete pour calculer le solde total
export const GET_TOTAL_SOLDE = gql`
  query GetTotalSolde {
    totalSolde { count sum average }
  }
`;

// Requete pour recuperer les transactions d'un compte
export const GET_COMPTE_TRANSACTIONS = gql`
  query GetCompteTransactions($id: ID!) {
    compteTransactions(id: $id) { id type montant date compte { id solde type } }
  }
`;

// Requete pour recuperer toutes les transactions
export const GET_ALL_TRANSACTIONS = gql`
  query GetAllTransactions {
    allTransactions { id type montant date compte { id solde type } }
  }
`;

// Requete pour obtenir les statistiques des transactions
export const GET_TRANSACTION_STATS = gql`
  query GetTransactionStats {
    transactionStats { count sumDepots sumRetraits }
  }
`;
