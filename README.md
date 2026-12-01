# TP 16 : Projet React avec GraphQL et Apollo Client

Module **Architecture Microservices : conception, déploiement et orchestration**.

## 1. Objectif

Créer une application web **React** qui consomme l'API **GraphQL** du TP15 (`banque-service`, Spring Boot, port 8082) avec **Apollo Client**. L'application permet :

- de **gérer les comptes** : création et liste, avec des statistiques (nombre de comptes, solde total, solde moyen) ;
- de **gérer les transactions** : dépôt et retrait sur un compte, historique, statistiques (nombre, somme des dépôts, somme des retraits) ;
- d'**afficher les erreurs** renvoyées par l'API, par exemple « Solde insuffisant ».

L'interface est faite avec **Tailwind CSS**.

| Élément | Valeur |
|---|---|
| Front | React 19 + **Vite**, http://localhost:3000 |
| Client GraphQL | `@apollo/client` 3 + `graphql` 16 |
| Style | Tailwind CSS 3 |
| Back | TP15 `banque-service` sur http://localhost:8082/graphql (proxy Vite) |

## 2. Architecture

```
 Navigateur (localhost:3000)
   React + ApolloProvider
      │  POST /graphql  (query / mutation)
      ▼
 Vite dev server ── proxy '/graphql' ──► Spring Boot TP15 (127.0.0.1:8082/graphql)
                                              │ Spring for GraphQL + JPA
                                              ▼
                                           H2 (comptes, transactions)
```

Le proxy de Vite renvoie `/graphql` vers le port 8082. Pour le navigateur, front et back ont donc la même origine, et il n'y a **pas de problème de CORS**.

## 3. Structure du projet

```
tp16/
├── package.json
├── vite.config.js          port 3000 + proxy /graphql -> 127.0.0.1:8082
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx              ApolloProvider + layout en 2 colonnes
    ├── index.css            @tailwind base/components/utilities
    ├── apollo/
    │   └── client.js        ApolloClient (HttpLink '/graphql', InMemoryCache, network-only)
    ├── graphql/
    │   ├── queries.js       GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_TOTAL_SOLDE,
    │   │                    GET_COMPTE_TRANSACTIONS, GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS
    │   ├── mutations.js     SAVE_COMPTE, ADD_TRANSACTION
    │   └── types.js         TypeCompte, TypeTransaction
    └── components/
        ├── CreateCompte.jsx     formulaire (useMutation SAVE_COMPTE)
        ├── CompteList.jsx       liste + stats (useQuery GET_ALL_COMPTES, GET_TOTAL_SOLDE)
        ├── TransactionForm.jsx  formulaire (useMutation ADD_TRANSACTION)
        └── TransactionList.jsx  historique + stats (useQuery GET_ALL_TRANSACTIONS, GET_TRANSACTION_STATS)
```

## 4. Installation et lancement

**Prérequis** : Node.js 18 ou plus, et le backend TP15 démarré sur le port 8082, avec les transactions (voir la section 7).

```bash
npm install
npm run dev
# ouvrir http://localhost:3000
```

Dépendances ajoutées au projet Vite :

```bash
npm install @apollo/client graphql
npm install -D tailwindcss@3 postcss autoprefixer
```

## 5. Points clés du code

**Apollo Client** (`src/apollo/client.js`) :

```js
const httpLink = createHttpLink({ uri: '/graphql', credentials: 'include' });
export const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'network-only' },
    query: { fetchPolicy: 'network-only' },
  },
});
```

**Mutation avec variables, puis rafraîchissement de la liste** (`CreateCompte.jsx`) :

```js
const [saveCompte, { loading, error }] = useMutation(SAVE_COMPTE, {
  refetchQueries: [{ query: GET_ALL_COMPTES }, { query: GET_TOTAL_SOLDE }],
});
await saveCompte({ variables: { compte: { solde: parseFloat(solde), dateCreation: today(), type } } });
```

**Lecture** (`CompteList.jsx`) :

```js
const { loading, error, data } = useQuery(GET_ALL_COMPTES);
if (loading) return <p>Chargement...</p>;
if (error) return <p className="text-red-600">Erreur : {error.message}</p>;
```

**Proxy** (`vite.config.js`) :

```js
server: { port: 3000, proxy: { '/graphql': 'http://127.0.0.1:8082' } }
```

## 6. Résultats (captures)

### Interface initiale

On voit les deux colonnes : comptes à gauche, transactions à droite. Les statistiques sont calculées par le backend.

![Interface](screenshots/01-interface-initiale.jpg)

### Création d'un compte (mutation `saveCompte`)

![Saisie](screenshots/02-saisie-creation-compte.jpg)

Après la création, la liste et les statistiques se mettent à jour automatiquement grâce à `refetchQueries`. On a ici 3 comptes, dont un COURANT à 1500 € et un EPARGNE à 3000 €.

![Comptes créés](screenshots/03-comptes-crees.jpg)

### Dépôt de 500 € sur le compte #2 (mutation `addTransaction`)

Le solde du compte #2 passe de 1500 € à **2000 €**. La transaction `+500 €` apparaît dans l'historique, et les statistiques des dépôts valent 500 €.

![Dépôt](screenshots/04-depot-500.jpg)

### Retrait de 200 € sur le compte #3

Le solde du compte #3 passe de 3000 € à **2800 €**. L'historique affiche `-200 €`, et les statistiques indiquent 2 transactions, 500 € de dépôts et 200 € de retraits.

![Retrait](screenshots/05-retrait-200.jpg)

### Gestion des erreurs : retrait supérieur au solde

On tente un retrait de 10 000 € sur un compte qui contient 2800 €. Le backend lève l'exception « Solde insuffisant », le `GraphQLExceptionHandler` du TP15 la renvoie dans `errors[]`, et le composant l'affiche **sans planter**. Le solde ne change pas.

![Erreur](screenshots/06-erreur-solde-insuffisant.jpg)

## 7. Modifications nécessaires et problèmes rencontrés

| Point de l'énoncé | Problème | Solution appliquée |
|---|---|---|
| `npx create-react-app` | CRA est abandonné et échoue avec React 19 (conflit de dépendances) | Projet créé avec **Vite** (`npm create vite@latest tp16 -- --template react`) |
| `uri: '/graphql'` | Sans proxy, la requête part vers le port 3000, où il n'y a pas d'API | Proxy Vite `/graphql` → `127.0.0.1:8082`. On utilise `127.0.0.1` plutôt que `localhost`, qui peut être résolu en IPv6 et provoquer une erreur 502. |
| `npx tailwindcss init` | Cette commande n'existe plus dans Tailwind v4 | `tailwindcss@3` + `tailwind.config.js` + `postcss.config.js` |
| `interfaces.js` contenant `export interface ...` | C'est du TypeScript dans un fichier `.js` : erreur de syntaxe | Fichier non créé (projet en JavaScript) |
| Transactions dans le backend TP15 | Requises par `TransactionForm` et `TransactionList` | Ajout de `Transaction`, `TypeTransaction`, `TransactionRequest` et `TransactionRepository`, ainsi que de `addTransaction(transactionRequest: …)`, `compteTransactions`, `allTransactions` et `transactionStats` dans le schéma et le contrôleur. Le solde est mis à jour à chaque transaction, avec un contrôle « Solde insuffisant ». |
| `DELETE_COMPTE`, `GET_COMPTE_BY_TYPE` | Ces opérations n'existent pas dans le schéma du backend | Non utilisées |
| Création de compte sans date | `dateCreation` serait `null` | La date du jour est envoyée au format `yyyy/MM/dd` |
| Liste non rafraîchie après une mutation | Le cache d'Apollo n'est pas mis à jour automatiquement | `refetchQueries` sur les mutations |
| `Received status code 502` | Le backend était arrêté, ou son schéma contenait deux fois `type Query` | Schéma corrigé, puis *Rebuild* et relance du TP15 |

## 8. Résumé de révision pour le QCM

- **Apollo Client** :
  - `new ApolloClient({ link, cache })` crée le client : `HttpLink` ou `createHttpLink` donne l'URI de l'API, et `InMemoryCache` est le cache normalisé (par `__typename` et `id`).
  - `<ApolloProvider client={client}>` entoure l'application pour rendre le client accessible à tous les composants.
- **`gql`** transforme une chaîne de caractères en document GraphQL. Les opérations sont nommées (par exemple `query GetAllComptes`), et les **variables** sont typées : `$compte: CompteRequest!`, où `!` signifie « obligatoire ».
- **`useQuery(QUERY, { variables })`** :
  - renvoie `{ loading, error, data, refetch }` ;
  - s'exécute **automatiquement** au rendu du composant.
- **`useMutation(MUTATION, options)`** :
  - renvoie `[mutate, { loading, error, data }]` ;
  - s'exécute seulement quand on appelle `mutate({ variables })`.
- **Rafraîchir après une mutation** : `refetchQueries`, `update(cache, …)` ou `refetch()`.
- **`fetchPolicy`** :
  - `cache-first` (par défaut) lit le cache d'abord ;
  - `network-only` interroge toujours le serveur ;
  - `cache-and-network` affiche le cache puis le met à jour ;
  - `no-cache` ne passe jamais par le cache.
- **Erreurs GraphQL** : la réponse HTTP vaut 200, et les erreurs sont dans `errors[]`. Apollo les expose dans `error.message`.
- **Proxy du serveur de développement** : il évite le CORS en servant front et back depuis la même origine. Sans proxy, il faudrait `@CrossOrigin` ou une configuration CORS côté Spring.
- **Tailwind CSS** : on écrit des classes utilitaires (`grid lg:grid-cols-2`, `bg-white p-6 rounded-lg shadow`). Le fichier `tailwind.config.js` liste dans `content` les fichiers à analyser.
- **Hooks React** : `useState` gère l'état des formulaires. Un formulaire contrôlé lie `value` et `onChange`, et `e.preventDefault()` empêche le rechargement de la page à l'envoi.
