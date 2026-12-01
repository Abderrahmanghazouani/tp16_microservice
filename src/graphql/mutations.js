import { gql } from '@apollo/client';

// Mutation pour creer un compte
export const SAVE_COMPTE = gql`
  mutation SaveCompte($compte: CompteRequest!) {
    saveCompte(compte: $compte) { id solde dateCreation type }
  }
`;

// Mutation pour ajouter une transaction
export const ADD_TRANSACTION = gql`
  mutation AddTransaction($transactionRequest: TransactionRequest!) {
    addTransaction(transactionRequest: $transactionRequest) {
      id type montant date
      compte { id solde type }
    }
  }
`;
