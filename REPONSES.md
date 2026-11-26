# TP final « Médiathèque » : feuille de réponses

- **Dépôt git** : `<à compléter : lien du repo avant dépôt sur Moodle>`
- **Projet** : `mediatheque/` (Vite + React 19 + TypeScript, Zod, TanStack Query, React Router, Zustand, React Hook Form, Tailwind 4, shadcn/ui, Vitest + MSW).
- **Comptes** : `lea@mediatheque.fr` / `lea`, `tom@mediatheque.fr` / `tom`, `admin@mediatheque.fr` / `admin`.

## Validation globale (exécutée)

| Commande | Résultat |
|---|---|
| `npm run typecheck` | OK, aucune erreur |
| `npm run lint` | 0 avertissement, 0 erreur |
| `npm run build` | OK. `AdminPage-*.js` (≈ 83 ko) est un chunk séparé |
| `npm run test:run` | 7 fichiers, 27 tests passés en ≈ 3 s, sans API lancée |
| `node scripts/check-db.ts` | `db.json : 30 livres valides, 0 refusés` |
| `node scripts/check-db.ts db-corrompu.json` | 3 refusés : n°2 « Année obligatoire », n°5 « Genre inconnu », n°10 (auteur absent) |

### Légende des expérimentations

- ✅ **Mesuré** : exécuté pour de vrai (CLI, `tsc`, `oxlint`, `curl`, Vitest, build).
- 🧠 **Analysé** : réponse déduite du code et du comportement documenté des bibliothèques. Les expérimentations qui demandent le navigateur (onglet Réseau, DevTools, Lighthouse) n'ont pas été rejouées à la main. À confirmer visuellement avant le rendu si le correcteur l'exige.

### Écarts et choix à signaler

- Les versions installées sont celles du registre à ce jour (TypeScript 7, React Router 8, MSW 3, Vitest 5, etc.).
- Dans MSW 3, l'option de `server.listen` s'appelle `onUnhandledFrame` (comme dans l'énoncé).
- Sous jsdom, le `fetch` de Node refuse les URL relatives (`/api/books`). `src/test/setup.ts` les résout contre `location.href`, et les handlers utilisent `*/api/...`.
- Règle de lint de l'énoncé `"@/features/*/*"` : elle ne détecte **pas** `@/features/books/api/queries` (le `*` ne traverse pas les `/`). C'est ce que montre E8.2. Je l'ai remplacée par `"@/features/*/**"` : l'import profond est refusé, `@/features/books` reste autorisé (✅ testé).
- `cn` : shadcn génère `export { cn } from "cn"` dans `shared/lib/utils.ts`. L'application importe `cn` depuis `@/shared/lib/utils`.
- `RootLayout` reste simple : lien actif via `NavLink` + `cn`.
- Le lien « Voir la fiche » (BookCard) préchauffe le cache au survol et au focus.

---

## Étape 0 : Créer le projet

**Fait** : projet Vite `react-ts`, `App.css` et `assets/` supprimés, `main.tsx` lève une `Error` explicite si `#root` est absent, json-server `1.0.0-beta.15`, scripts, proxy `/api`, `strictPort`, alias `@` (Vite + tsconfig), `.env` + `src/env.d.ts`, Tailwind 4, React Compiler.

- **E0.1** 🧠 La page s'affiche quand même : Vite retire les types sans les vérifier. `npm run typecheck` signale `TS2322: Type 'string' is not assignable to type 'number'`. `npm run build` échoue, car `tsc -b` passe avant `vite build`.
- **E0.2** 🧠 Avec `API_URL`, `import.meta.env.API_URL` vaut `undefined` : Vite n'expose que les variables préfixées `VITE_`. Sans redémarrage, Vite ne relit pas le `.env`. Après redémarrage, c'est toujours `undefined` (mauvais préfixe).
- **E0.3** 🧠 Avec `strictPort: true`, le second `npm run dev` échoue (« Port 5173 is already in use »). Sans `strictPort`, Vite prend 5174 : l'URL change et le proxy comme les favoris pointent ailleurs.
- **E0.4** ✅ `localhost:3001/users` et `localhost:5173/api/users` renvoient `403 {"error":"forbidden"}` (le proxy relaie tel quel). Le `POST /login` sans en-tête `Content-Type` marche : `{"id":"u2","email":"lea@mediatheque.fr","name":"Léa Martin","role":"member"}`, sans mot de passe.
- **E0.5** 🧠 La durée se lit dans l'onglet Réseau, colonne Time et cascade (Waterfall, « Waiting for server response »). Elle est d'environ 2 s.

**Q0.1** Le proxy rend l'appel same-origin : pas de CORS, pas d'URL de backend en dur dans le code. En production, il faut un équivalent : reverse proxy (nginx, Caddy), règle de réécriture de l'hébergeur, ou un backend qui sert aussi le front. Sinon, activer CORS côté API et changer `VITE_API_URL`.

**Q0.2** Vite résout les imports au runtime (build et dev). `tsc` vérifie les types et ne connaît pas l'alias de Vite. Sans l'alias Vite, ça compile mais plante au runtime ou au build (module introuvable). Sans le tsconfig, ça tourne mais `tsc` et l'éditeur disent « Cannot find module ».

**Q0.3** Critère : le code est-il livré au navigateur ? `react`, `zod` (et `@tanstack/*`) sont dans le bundle ou en dépendance directe : `dependencies`. `tailwindcss` et `json-server` sont des outils de build ou de dev : `devDependencies`. Pour une SPA bundlée, la distinction est peu critique (tout est empaqueté), mais elle documente l'intention.

**Q0.4** `tsc -b` vérifie les types, `vite build` ne fait que transformer et empaqueter. Avec E0.1, `vite build` seul produirait un bundle contenant le bug. `tsc -b && vite build` bloque la mise en production.

**Q0.5** Non. Tout ce qui est `VITE_*` est inliné dans le JavaScript public : n'importe qui le lit. Il faut garder la clé côté serveur : un petit backend ou une fonction serverless appelle le service, le front n'appelle que ce backend.

---

## Étape 1 : Le domaine, typé et validé

**Fait** : `GENRES`, `Genre`, `GENRE_LABELS` (`satisfies`), `isValidIsbn13`, `BookInputSchema`, `BookSchema`, `BookPageSchema`, types dérivés avec `z.infer` (dans `features/books/api/schemas.ts`, emplacement final de l'étape 8). `shared/lib/format.ts` (formateurs `Intl` hors fonctions), `scripts/check-db.ts`.

- **E1.1** ✅ `tsc` signale `schemas.ts(14,3): TS2741 Property 'poesie' is missing…` sur l'objet `GENRE_LABELS`. Il signale aussi des erreurs d'indexation (`TS7053`) dans `BookForm` et `CatalogFilters`.
- **E1.2** ✅ `TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.` L'option est dans `tsconfig.app.json`. Les `enum` ne sont pas « effaçables » : ils génèrent du code. Cette option est nécessaire pour que `node scripts/check-db.ts` fonctionne (Node retire les types sans compiler).
- **E1.3** 🧠 Sans `as const`, `GENRES` est un `string[]` et `Genre` devient `string`. `z.enum(GENRES)` ne compile plus (il exige un tuple), et `satisfies Record<Genre, string>` n'impose plus rien : l'oubli d'un genre n'est plus détecté.
- **E1.4** ✅ Dans `db-corrompu.json`, `"year": "1857"` est une chaîne. `z.number("Année obligatoire")` applique son message à tout échec de type, donc « Année obligatoire ».
- **E1.5** ✅ À Paris (hiver, UTC+1), `new Date(2026,0,1,0,30).toISOString().slice(0,10)` renvoie `2025-12-31`. `toISOString` convertit en UTC : 0 h 30 locale devient 23 h 30 la veille. D'où `toIsoDate` avec les composantes locales.
- **E1.6** 🧠 `parse({})` lève une `ZodError` : à réserver aux cas où une donnée invalide est une erreur de programmation (ou si on veut propager). `safeParse({})` renvoie `{ success:false, error }` sans exception : à préférer aux frontières (réponse API, formulaire, `localStorage`) où l'on gère l'échec.

**Q1.1** Le type `Book` est **inféré** du schéma (`z.infer`). Seul le schéma est écrit, une seule fois ; au module 2, il fallait écrire le type `Card` ET le prédicat `isCard` à la main, deux sources à garder synchronisées.

**Q1.2** `BookInputSchema` décrit ce que l'utilisateur saisit ; `BookSchema` ajoute ce que le serveur attribue ou renvoie (`id`, `borrowedBy`, `dueDate`). Le formulaire ne doit jamais envoyer `id`, `borrowedBy` ni `dueDate` : le serveur les fixe.

**Q1.3** JSON n'a pas de type date : un objet `Date` serait sérialisé en chaîne ISO complète (avec heure et fuseau). Une chaîne `YYYY-MM-DD` est lisible, indépendante du fuseau, comparable lexicographiquement et validable par `z.iso.date()`.

**Q1.4** `Intl.DateTimeFormat` et `RelativeTimeFormat` coûtent à construire : on les crée une fois. `timeZone: "UTC"` évite le décalage de jour : `"2026-12-09"` est parsé comme minuit UTC, et formaté en fuseau local (Amérique), on afficherait le 8.

**Q1.5** Avec `Record<string, string>`, l'oubli d'un genre n'est plus détecté (toute clé string est acceptée). On perd aussi le type précis des clés : `GENRE_LABELS.nimportequoi` compile.

---

## Étape 2 : Composants et listes

**Fait** : `GenreBadge`, `Availability` (prop `Pick<Book, "borrowedBy" | "dueDate">`), `BookCard`, `BookGrid`, `Panel`. (Les données d'exemple ont été remplacées plus tard par l'API, comme demandé à l'étape 4.)

- **E2.1** 🧠 La console affiche « Each child in a list should have a unique "key" prop ». `npm run lint` le signale aussi quand la règle est active (règle `react/jsx-key`, hors config minimale de l'énoncé).
- **E2.2** 🧠 `{0 && <BookGrid/>}` affiche littéralement `0` (le piège du zéro). Avec `SAMPLE_BOOKS` vide, la page affiche « 0 » au lieu de « Aucun livre ne correspond. » ou de rien. Avec `length > 0 &&`, il n'y a pas de problème.
- **E2.3** 🧠 On modifie le même objet partagé à chaque rendu. En développement, `StrictMode` rend deux fois les composants : on voit plus d'astérisques (et elles s'accumulent à chaque re-rendu). Les props sont en lecture seule : un rendu doit être pur.
- **E2.4** 🧠 TypeScript dit `Property 'bookCard' does not exist on type 'JSX.IntrinsicElements'`. React traite une balise en minuscule comme un élément HTML. Au module 1, en JavaScript, le navigateur affichait une balise HTML inconnue `<bookcard>` (rien de visible), sans erreur.
- **E2.5** ✅ TypeScript refuse `<Panel title="Catalogue" />` sans enfant : `TS2741: Property 'children' is missing in type '{ title: string; }' but required in type '{ title: string; children: ReactNode; }'`. Oui, c'est le comportement voulu : `children: ReactNode` est obligatoire car un `Panel` est un conteneur qui n'a pas de sens sans contenu.

**Q2.1** Composants : 5 (`GenreBadge`, `Availability`, `BookCard`, `BookGrid`, `Panel`, plus `App`). Éléments : un `<BookCard …/>` écrit dans le code compte pour un élément JSX créé à chaque rendu. Instances de `BookCard` à l'écran : une par livre affiché (6 à l'étape 2).

**Q2.2** `Pick<Book, …>` ne demande que ce dont le composant a besoin : il est plus facile à tester et à réutiliser. On peut l'appeler avec `<Availability book={{ borrowedBy: null, dueDate: null }} />` sans fabriquer un faux livre complet.

**Q2.3** La `key` identifie une instance entre deux rendus. Avec l'index, quand l'ordre change l'instance (et son state local) reste attachée à la position, pas au livre (cf. E3.3). `book.id` suit le livre.

**Q2.4** `sm:` s'applique à partir de 640 px de large, `lg:` à partir de 1024 px. La grille passe de 1 colonne (mobile) à 2 colonnes (≥ sm) puis 4 colonnes (≥ lg). Approche mobile-first.

---

## Étape 3 : State, événements, valeurs dérivées

**Fait** : `Filters`, `parseGenre`/`parseSort`, `visibleBooks` avec `toSorted`, `CatalogFilters` contrôlé, state unique dans la page, `showDetails` local dans `BookCard` avec `aria-expanded`. (Ces éléments ont ensuite été remplacés par les paramètres d'URL et le tri serveur à l'étape 7, comme l'énoncé le demande : `visibleBooks` est supprimé.)

- **E3.1** 🧠 Rien ne se passe à l'écran : une variable locale ne déclenche pas de rendu, et elle est de toute façon réinitialisée à chaque rendu.
- **E3.2** 🧠 L'**ancienne** valeur : le state est une photo figée pour ce rendu. `onChange` planifie le nouveau rendu, et `filters.q` reste l'ancienne valeur jusqu'au rendu suivant.
- **E3.3** 🧠 La carte à l'index 0 reste ouverte, mais c'est maintenant un autre livre : l'instance (et son `showDetails`) est liée à la position/`key`, pas au livre. Avec `book.id`, l'instance suit le livre.
- **E3.4** 🧠 Chaque frappe fait deux rendus (un avec l'ancien tableau, puis un avec le nouveau après l'effet). Le lint signale `set-state-in-effect`. Raisons de refuser : (1) rendu inutile et état dérivé qui peut être incohérent (un rendu avec un résultat périmé) ; (2) état dupliqué à synchroniser, alors qu'un simple calcul pendant le rendu suffit.
- **E3.5** 🧠 L'affichage initial est identique. Mais en tapant, la liste change de taille : `BookGrid` appelle alors un nombre différent de `useState` (ceux de `BookCard`) entre deux rendus, et React lève une erreur de type « Rendered fewer hooks than expected ». Les hooks doivent être appelés dans un composant rendu par React, pas appelés comme une fonction.
- **E3.6** 🧠 Avec le Compiler, DevTools affiche un badge « Memo ✨ ». Sans le plugin, il disparaît : les composants ne sont plus mémoïsés automatiquement.

**Q3.1** Parce que `CatalogFilters` n'est qu'un formulaire de saisie, et que la liste (frère) a besoin des mêmes filtres : le state vit chez l'ancêtre commun. Dans `CatalogFilters`, la liste ne pourrait pas le lire.

**Q3.2** `showDetails` ne concerne qu'une carte : un state local par instance. Dans `App`, il faudrait un state par livre, et tout `App` se re-rendrait à chaque clic.

**Q3.3** La forme fonctionnelle part de la **dernière** valeur du state. `setFilters({ ...filters, ...changes })` utilise la valeur du rendu courant : fausse quand plusieurs mises à jour sont faites dans le même rendu (la 2ᵉ écrase la 1ʳᵉ), ou depuis une closure périmée.

**Q3.4** Avec `as Genre`, une valeur inconnue passerait silencieusement le typage et entrerait dans le state (`genre` hors `GENRES`), et `GENRE_LABELS[genre]` renverrait `undefined` à l'exécution. `parseGenre` retombe sur `"tous"`.

---

## Étape 4 : Charger à la main

**Fait** : `http.ts` (seul fichier qui appelle `fetch`, `HttpError`, validation Zod), `fetchBooksByGenre`, `useBooks` (union discriminée, drapeau `ignore`, compteur `attempt`), `Spinner`, `ErrorView`. Ce code a été remplacé à l'étape 5 (`useBooks` supprimé). `http.ts` est conservé.

- **E4.1** 🧠 Deux requêtes `books` en développement : `StrictMode` monte, démonte, remonte le composant et l'effet tourne deux fois. Ce n'est pas un bug : c'est un test volontaire de la robustesse des effets (production : 1). Le drapeau `ignore` n'empêche pas la requête de partir : il jette seulement la réponse de la première.
- **E4.2** 🧠 TypeScript refuse : une fonction `async` renvoie une `Promise`, or un effet doit renvoyer `undefined` ou une fonction de nettoyage. Une promesse ne peut pas servir de cleanup.
- **E4.3** 🧠 Sans `ignore`, avec `--jitter 2000`, les réponses arrivent dans le désordre : la dernière arrivée gagne, et le `<select>` peut afficher « essai » pendant que les livres affichés sont ceux de « sf ». Avec `ignore`, ça reste cohérent.
- **E4.4** 🧠 Avec `/bookz`, json-server répond 404 : `HttpError(404)` et le message « Erreur HTTP 404 ». Sans le test `!response.ok`, le corps d'erreur serait validé comme une liste de livres : « Réponse inattendue du serveur » (la vraie cause 404 serait cachée).
- **E4.5** 🧠 L'écran affiche « Réponse inattendue du serveur ». La console affiche `z.prettifyError` pour les livres 2, 5 et 10, comme `check-db.ts` (même schéma). Ici, la liste entière est invalidée, pas seulement les mauvais livres.
- **E4.6** 🧠 Le lint (`react/exhaustive-deps`) signale la dépendance manquante. En cas d'oubli, quand on change de genre, l'effet ne se relance pas : les livres affichés ne changent plus (seul le `<select>` change).

**Q4.1** Trois booléens indépendants autorisent des états absurdes : par exemple `isLoading = true` avec des `books` déjà là et une `error`. Avec une union discriminée, on ne peut pas avoir `status: "loading"` et `books` en même temps.

**Q4.2** `setState` synchrone dans un effet provoque un rendu supplémentaire immédiat (cascade de rendus). Le lint conseille de dériver l'état ou d'utiliser une bibliothèque de données.

**Q4.3** La requête repart et « Chargement… » réapparaît : le hook ne garde aucun cache. Manquent : cache et déduplication, `staleTime`, revalidation (focus, reconnexion), retry avec backoff, annulation (`AbortController`), invalidation après mutation, devtools.

**Q4.4** Le statut et le code métier permettent de réagir différemment : 404 → « Ce livre n'existe pas » (fiche), 401 → « E-mail ou mot de passe incorrect » (connexion), 409 `isbn_taken` (formulaire admin), 409 `already_borrowed`/`loan_limit` (emprunt).

---

## Étape 5 : TanStack Query

**Fait** : `query-client.ts` (hors composant), `QueryClientProvider` et devtools, factory `bookQueries` (`all`, `list`, `detail`, `borrowedBy`), `useQuery` dans la page. `staleTime: 10_000` par défaut (utilisé aussi en E9.2).

- **E5.1** 🧠 Sans `genre` dans la clé, tous les genres partagent la même entrée : on change de genre et rien ne change à l'écran (la donnée en cache est servie comme fraîche). Une seule entrée dans les devtools.
- **E5.2** 🧠 4 requêtes (1 + 3 retries par défaut), avec backoff exponentiel (≈ 1 s, 2 s, 4 s) : le message apparaît après ≈ 7 s. L'option `retry` (et `retryDelay`) du `QueryClient` règle cela (`retry: false` dans les tests).
- **E5.3** 🧠 Au retour sur « sf », la donnée du cache s'affiche immédiatement, sans « Chargement… ». Les devtools passent l'entrée en `stale` puis `fetching` : une requête repart en arrière-plan (si `staleTime` est dépassé, sinon `fresh` : pas de requête).
- **E5.4** 🧠 Au retour sur l'onglet, `refetchOnWindowFocus` relance les requêtes périmées. Avec `staleTime: 10_000`, aucune requête si la donnée a moins de 10 s.
- **E5.5** 🧠 Une seule requête `books` : les deux composants utilisent la même clé, TanStack Query déduplique.
- **E5.6** 🧠 Non : chaque genre a sa propre entrée de cache, et la donnée affichée est celle de la clé courante. Les réponses tardives remplissent leur propre entrée.

**Q5.1** `ignore` est remplacé par la clé de requête (la donnée affichée est celle de la clé courante) ; l'union `loading/error/success` par `isPending`/`error`/`data` ; `attempt` par `refetch`/`retry`. TanStack Query s'en charge.

**Q5.2** `isPending` : aucune donnée en cache pour la clé. `isFetching` : une requête est en cours (même s'il y a déjà une donnée). Au retour sur « sf » (E5.3) : `isPending` est faux (cache) et `isFetching` vrai (refetch).

**Q5.3** `staleTime` : durée pendant laquelle une donnée est « fraîche » (pas de refetch). `gcTime` : durée de conservation en mémoire d'une entrée inutilisée (5 min par défaut). Un long `staleTime` est dangereux pour des données qui changent vite et comptent : stock, solde, disponibilité d'un livre emprunté.

**Q5.4** Une factory centralise clé et fonction : un seul endroit à modifier, pas de clés qui divergent (cf. E7.5), réutilisable (`useQuery`, `prefetchQuery`, `ensureQueryData`, `invalidateQueries`) et typée.

---

## Étape 6 : React Router, une URL par écran

**Fait** : `RootLayout`, `CatalogPage`, `BookPage`, `Link`, `createBrowserRouter`, redirection `/` → `/catalogue`.

- **E6.1** 🧠 Avec `<a href>`, le filtre « Doc » montre une nouvelle requête HTML : rechargement complet de la page. Le cache TanStack est perdu (devtools vides), tous les states sont réinitialisés. `Link` navigue côté client sans rechargement.
- **E6.2** 🧠 Seul l'en-tête s'affiche : sans `<Outlet />`, la route enfant n'est pas rendue.
- **E6.3** 🧠 `string | undefined`. Le routeur ne connaît le motif d'URL qu'à l'exécution (`path: "catalogue/:bookId"` est une chaîne). Il ne peut pas inférer le type ; il ne sait pas que ce n'est pas un nombre, et le paramètre peut manquer sur d'autres routes.
- **E6.4** 🧠 « tous » : le filtre était dans un `useState` de la page, détruit en quittant la route. Le bouton précédent donne le même résultat. L'étape 7 met le filtre dans l'URL.
- **E6.5** 🧠 Non (le cache de `useQuery` contient la fiche, `gcTime` 5 min) : la fiche s'affiche immédiatement, puis se rafraîchit en arrière-plan si elle est périmée.

**Q6.1** Pour `/catalogue/12` : la route `/` (`RootLayout` : en-tête et `<Outlet/>`), puis `catalogue/:bookId` (`BookPage`, `bookId = "12"`). Les routes `*` et `catalogue` ne correspondent pas. `errorElement` s'applique en cas d'erreur à n'importe quel niveau.

**Q6.2** Le routeur est un état global de l'application : le recréer à chaque rendu perdrait l'historique/l'état de navigation. Créé hors des composants, il est unique et stable.

**Q6.3** `NavLink` expose `isActive`/`isPending` pour styler le lien courant ; `Link` non. `Link` est un élément déclaratif (accessible, clic droit, ouverture dans un nouvel onglet) ; `useNavigate` est impératif, pour une navigation après une action (ex. après connexion ou création).

**Q6.4** `replace` remplace l'entrée courante de l'historique au lieu d'en ajouter une. Sans lui, « précédent » renverrait sur `/` qui redirige immédiatement vers `/catalogue` : on serait piégé.

---

## Étape 7 : L'URL est un état, la pagination par le serveur

**Fait** : `search.ts` (`CatalogSearchSchema` avec `.catch`, `parseCatalogSearch`, `DEFAULT_PARAMS`), `fetchBooks` (`_page`, `_per_page`, `_sort`, `title:contains`, `genre`), `bookQueries.list(filters)` avec `keepPreviousData`, `changeSearch`, `Pagination`, grille atténuée avec `isPlaceholderData`.

- **E7.1** 🧠 Oui : la copie de l'URL dans un nouvel onglet restitue le filtre, et le bouton précédent restitue les filtres successifs (ils sont dans l'URL, donc dans l'historique).
- **E7.2** 🧠 `/catalogue?genre=poesie&page=-3&sort=prix` s'affiche comme `/catalogue` (valeurs par défaut via `.catch`). Sans `.catch` sur `genre`, `parse` lève une `ZodError` au rendu, interceptée par `errorElement` : `RouteError` s'affiche (via `ErrorView`) avec le message d'erreur.
- **E7.3** 🧠 Avec `replace: true`, la saisie ne crée qu'une entrée d'historique : « précédent » quitte le catalogue ou revient au filtre précédent. Avec `replace: false`, il faut remonter lettre par lettre. Je préfère `replace` pour la saisie (historique utile) et `push` pour les choix discrets (genre, tri, page).
- **E7.4** 🧠 Avec `keepPreviousData`, l'ancienne page reste affichée, atténuée, pendant que la suivante charge : pas de saut visuel. Sans, la grille disparaît au profit de « Chargement… » à chaque page : clignotement.
- **E7.5** 🧠 Tous les filtres partagent une même entrée de cache : la première liste reste affichée quel que soit le genre, la page, le tri ou la recherche. C'est plus grave qu'en E5.1 : toute la navigation du catalogue ne change plus rien, alors que l'URL dit autre chose (l'URL et l'écran divergent).
- **E7.6** 🧠 Une requête par frappe : 9 pour « fondation » (une par lettre). Seule la dernière (« fondation ») est utile. B1 : debounce.

**Q7.1** L'URL est modifiable par l'utilisateur (saisie manuelle, lien partagé, ancien favori) : c'est une entrée externe non fiable. Zod garantit un type correct et des valeurs sûres pour la suite.

**Q7.2** Le résultat change : la page 4 d'un autre filtre peut ne pas exister. Garder la page afficherait une page vide ou inexistante.

**Q7.3** Client : instantané, pas de requête, simple. Serveur : volume non borné, transfert limité à la page, et filtre/tri cohérents avec la pagination. Le client ne suffit plus au-delà de quelques centaines à quelques milliers de livres (poids du téléchargement et du rendu).

**Q7.4** `useSuspenseQuery` suspendrait à chaque nouvelle clé (donc à chaque frappe) : le fallback `Spinner` remplacerait toute la page, démontant la saisie (perte du focus, du texte). `keepPreviousData` ne s'applique pas de la même façon avec Suspense.

---

## Étape 8 : Ranger par feature

**Fait** : arborescence `app/`, `features/{books,auth,loans,theme}/`, `shared/{api,lib,ui}/`, `index.ts` publics, `.oxlintrc.json` remplacé (avec la correction signalée plus haut).

- **E8.1** ✅ `no-restricted-imports: '@/features/books' import is restricted… shared/ ne dépend d'aucune feature`.
- **E8.2** ✅ Avec la règle **telle que donnée dans l'énoncé** (`"@/features/*/*"`), l'import `@/features/books/api/queries` depuis `features/loans/tmp.ts` n'est **pas** refusé (0 erreur). Avec `"@/features/*/**"`, l'erreur apparaît : « Importer une autre feature par son index.ts ». La correction : `import { bookQueries } from "@/features/books"`.
- **E8.3** ✅ Avec la règle corrigée, l'import `@/features/books/api/queries` dans `CatalogPage.tsx` est refusé (même message). Dans une feature, les imports sont relatifs : les chemins par alias vers sa propre feature passent par le même motif que ceux d'une autre feature, donc la règle ne peut pas distinguer ; l'import relatif montre que le fichier appartient à la feature et permet de la déplacer.

**Q8.1** Tout ce qui concerne une fonctionnalité est au même endroit : on la supprime en retirant un dossier et ses exports. Avec `components/`, `hooks/`, `api/` à la racine, une fonctionnalité est dispersée et reste en partie dans le code après suppression.

**Q8.2** `shared/` est la base commune : si elle dépend d'une feature, on crée des dépendances circulaires et `shared` n'est plus réutilisable ni testable seule. Elle deviendrait un fourre-tout lié à une feature.

**Q8.3** Le linter (règle `no-restricted-imports`) : seul `index.ts` est importable de l'extérieur, donc les fichiers internes ne sont pas utilisés ailleurs.

---

## Étape 9 : Charger avec la navigation, Suspense et erreurs

**Fait** : `book-loader.ts` (`ensureQueryData`, `data(…, {status: 404})`), route sans chemin avec son `errorElement`, route `*` avec loader qui lève 404, `useSuspenseQuery` dans `BookPage`, `RouteError` (`isRouteErrorResponse`), `Suspense` + barre de navigation dans `RootLayout`, préchargement `onMouseEnter`/`onFocus`.

- **E9.1** 🧠 Avec le loader, l'ancienne page reste affichée avec la barre fine `h-0.5` en haut pendant 1,5 s, puis la fiche apparaît d'un coup, sans « Chargement du livre… ». La requête démarre au clic (à la navigation), avant le rendu. À l'étape 6 (E6.5), la page s'affichait d'abord puis « Chargement du livre… » (requête lancée par le composant).
- **E9.2** 🧠 Au survol : `GET /books/:id` part (`prefetchQuery`). Un clic dans la seconde suivante n'en envoie pas d'autre (donnée fraîche, `staleTime` 10 s). 20 secondes plus tard, le loader fait `ensureQueryData` qui sert la donnée du cache sans requête, et `useSuspenseQuery` la rafraîchit en arrière-plan : une requête repart car la donnée est périmée (au-delà de 10 s). C'est le `staleTime` du `QueryClient` qui explique la différence.
- **E9.3** 🧠 Avec `throw new Error("boom")`, l'`errorElement` de la route sans chemin affiche l'erreur **sous l'en-tête** (le layout reste). En retirant cet `errorElement`, l'erreur remonte à la route racine : c'est tout l'écran, y compris l'en-tête, qui disparaît ou est remplacé par `RouteError` (layout perdu).
- **E9.4** 🧠 La page fonctionne : `useSuspenseQuery` charge lui-même, et `Suspense` (dans `RootLayout`) affiche le `Spinner`. Perdu : le chargement avant la navigation (barre de progression, pas d'écran vide), le préchargement, et la conversion d'une erreur 404 en `data(…, 404)` (le composant verrait une `HttpError` brute).

**Q9.1** `useEffect` : après le rendu du composant (après le montage). `useQuery` : au rendu (montage du composant), via l'effet interne. Loader : **avant** le rendu, dès le début de la navigation (et même au survol avec `prefetchQuery`).

**Q9.2** Le cache de TanStack Query est partagé : après l'emprunt, `invalidateQueries` rafraîchit la fiche, la liste et les compteurs. Les données d'un loader (`useLoaderData`) ne se mettent pas à jour sans revalidation du routeur et ne sont pas partagées avec les autres écrans.

**Q9.3** `data` est de type `Book` (jamais `undefined`) : le composant ne s'exécute pas tant que la requête n'a pas réussi (il suspend ; l'erreur est lancée vers un `errorElement`).

**Q9.4** Le catalogue change de clé à chaque frappe ou page : `useQuery` + `keepPreviousData` garde l'ancienne liste à l'écran. Une fiche est une page entière que l'on atteint par navigation : le loader + Suspense donnent un affichage d'un coup, sans état intermédiaire dans le composant.

---

## Étape 10 : L'état global, la session et le thème

**Fait** : `UserSchema`, `login`, `useAuthStore` (`persist`, `partialize`, `merge` validé par Zod), `useCurrentUser`, `RequireAuth({ role })`, `LoginPage` (Actions React 19 : `useActionState`, `useFormStatus` dans `SubmitButton`), `safeRedirect`, `Field`, `UserMenu`, routes `/login` et `/emprunts`, `useThemeStore` + `ThemeToggle`, `@custom-variant dark` (ajouté par shadcn dans `index.css`).

- **E10.1** 🧠 Le sélecteur renvoie un nouvel objet à chaque appel : Zustand v5 voit un snapshot différent à chaque rendu et boucle (« The result of getSnapshot should be cached », « Maximum update depth exceeded »). `useShallow((s) => ({ user: s.user }))` compare les champs de l'objet (comparaison superficielle) et renvoie la même référence si rien n'a changé.
- **E10.2** 🧠 Le `localStorage` contient `mediatheque-auth` : `{"state":{"user":{"id":"u2","email":…,"name":…,"role":"member"}},"version":0}`. En passant à `"admin"` et en rechargeant, l'interface se comporte comme un administrateur : lien « Administration », accès à `/admin`. L'API devrait vérifier l'identité et le rôle sur chaque requête sensible (jeton signé ou cookie de session), côté serveur. Le contrôle côté client n'est que de l'ergonomie.
- **E10.3** 🧠 `"superadmin"` n'est pas dans l'enum : `safeParse` échoue, et la session est ignorée, l'utilisateur est déconnecté. C'est la fonction `merge` du store (`PersistedSchema.safeParse` puis `current` en repli).
- **E10.4** 🧠 L'e-mail est vidé : React 19 réinitialise les champs non contrôlés d'un `<form action>` après l'action. `defaultValue={state.email}` le restaure depuis l'état renvoyé par l'action.
- **E10.5** 🧠 Non, le bouton n'affiche jamais « Connexion… ». `useFormStatus` lit l'état du `<form>` **parent** : appelé dans le composant qui rend le formulaire, il n'est pas dans le formulaire, donc `pending` reste faux.
- **E10.6** ✅ (testé dans `LoginPage.test.tsx` : « redirect externe refusé ») On arrive sur `/catalogue`, pas sur `example.com`. Le test évite la redirection ouverte (open redirect), utilisée pour l'hameçonnage.

**Q10.1** État global **client** (session, préférence), pas de l'état serveur. Zustand : s'utilise hors composants, sélecteurs fins (seul le composant concerné se re-rend), `persist` intégré. Avec un Context, chaque changement re-rend tous les consommateurs et il faut ajouter la persistance à la main.

**Q10.2** Le `localStorage` est modifiable par l'utilisateur (DevTools), par une extension, par une version précédente de l'application ou un script injecté (XSS). Il faut le valider comme n'importe quelle entrée externe.

**Q10.3** Un cookie `httpOnly` (+ `Secure`, `SameSite`) : inaccessible au JavaScript, donc non volable par un XSS. Un jeton dans `localStorage` est lisible par n'importe quel script de la page. Contre-partie : un cookie demande une protection CSRF.

**Q10.4** Le formulaire de connexion est minuscule (2 champs, pas de validation riche) : les Actions React 19 suffisent (pending, état renvoyé, remise à zéro native). React Hook Form apporte validation, erreurs par champ, état par champ : utile pour le formulaire d'ajout de livre.

**Q10.5** Oui : c'est de la synchronisation avec un système externe (le DOM, classe sur `<html>`), le vrai rôle d'un effet. En E3.4, l'effet servait à recopier du state dans un autre state : un calcul pendant le rendu suffisait.

---

## Étape 11 : Emprunter et rendre, les mutations

**Fait** : `borrowBook`, `returnBook`, `fetchBorrowedBy`, `bookQueries.borrowedBy`, `useBorrowBook` (`onSuccess` invalide), `useReturnBook` (optimiste : `cancelQueries`, photo, `filter`, rollback, `onSettled` invalide), `BookPage` (bouton, lien de connexion, messages 409), `LoansPage`, `LoanRow`, `LoanCount`.

- **E11.1** 🧠 La fiche affiche toujours « Disponible » et le bouton « Emprunter » (cache périmé), le compteur de l'en-tête ne bouge pas, jusqu'au prochain refetch (focus après `staleTime`, rechargement…).
- **E11.2** 🧠 Message : « Quelqu'un vient d'emprunter ce livre. » (409 `already_borrowed`). La fiche dit toujours « Disponible » car `onSuccess` n'est pas appelé en cas d'erreur, donc rien n'est invalidé. Avec `onSettled`, la fiche se rafraîchit, devient « Emprunté, retour prévu… » et le bouton disparaît.
- **E11.3** 🧠 Avec `--delay 2000`, le livre disparaît **tout de suite** (optimiste), avant la réponse. API arrêtée : la ligne disparaît puis réapparaît (`onError`) et le message « Le retour a échoué : le livre est revenu dans la liste. » s'affiche. Test automatisé équivalent dans `LoansPage.test.tsx` ✅.
- **E11.4** 🧠 Sans `onError`, le livre ne revient pas immédiatement : il reste absent jusqu'à `onSettled` qui invalide et recharge. `onSettled` suffit à retrouver la vérité du serveur (le livre revient après le refetch), mais pas à montrer l'échec ni à restaurer sans réseau : si l'API est arrêtée, le refetch échoue aussi, et la liste (sans le livre) reste fausse.
- **E11.5** 🧠 `splice` modifie le tableau du cache en place : la « photo » `previous` est la même référence, donc aussi modifiée. Le retour arrière ne restaure rien. C'est le principe d'immutabilité (module 1) : ne jamais muter un état.
- **E11.6** 🧠 Deux `PATCH` partent. Le second reçoit un 409 `already_borrowed` : le message « Quelqu'un vient d'emprunter ce livre. » s'affiche alors que l'emprunt a réussi (c'était le premier clic).

**Q11.1** Le nombre d'emprunts est une donnée serveur (elle peut changer, être partagée, périmée) : sa place est dans le cache TanStack Query. Dans Zustand, il faudrait le synchroniser à la main et il deviendrait faux.

**Q11.2** Toutes les entrées dont la clé commence par `["books"]` (listes, fiches, emprunts) sont marquées périmées. Seules celles qui sont **actives** (utilisées par un composant monté) sont rechargées tout de suite ; les autres sont rechargées à leur prochaine utilisation.

**Q11.3** Rendre : succès quasi certain et sans conflit possible, l'utilisateur veut un retour immédiat. Emprunter : peut échouer (déjà emprunté, limite de 3), et le montrer comme réussi puis l'annuler serait trompeur.

**Q11.4** `cancelQueries` annule les requêtes de la liste en cours : sinon une réponse (ancienne) pourrait arriver après le retrait optimiste et **écraser** le cache : le livre réapparaîtrait puis disparaîtrait (clignotement), ou la photo `previous` serait incohérente.

**Q11.5** Le serveur reste indépendant de la langue et de l'interface ; le client peut traduire, changer le message, et plusieurs clients (web, mobile) affichent leur propre texte. Le code est stable et testable.

---

## Étape 12 : Le formulaire d'administration

**Fait** : `createBook`, `useCreateBook`, `BookForm` (React Hook Form + `zodResolver`, `Field`, `noValidate`, `valueAsNumber`, `setError` pour `isbn_taken` et `root`), `AdminPage` (export par défaut, chargée par `lazy(loadAdminPage)` sous `RequireAuth role="admin"`).

- **E12.1** 🧠 « Année obligatoire » : sans `valueAsNumber`, RHF fournit la chaîne `"1991"`, et `z.number()` refuse une chaîne (même cause qu'en E1.4).
- **E12.2** ✅/🧠 ISBN existant (ex. `9782625276015`) : « Cet ISBN est déjà au catalogue », produit par le **serveur** (`409 isbn_taken`, vérifié avec `curl`, testé dans `AdminPage.test.tsx`). `9782253063338` : « Clé de contrôle invalide », produit par le **client** (Zod), sans requête.
- **E12.3** 🧠 Avec `mutate`, la fonction `onSubmit` se termine tout de suite, donc `isSubmitting` repasse à faux : le bouton se réactive pendant l'envoi. Risque : double envoi (doublons, 409 trompeur) et les erreurs ne sont plus capturées par le `try`/`catch`.
- **E12.4** 🧠 Dans « Titre » du formulaire : presque rien ne se re-rend (RHF utilise des champs non contrôlés avec `register`, il lit le DOM). Dans la recherche du catalogue : `CatalogPage`, les filtres, la grille et ses cartes se re-rendent à chaque frappe (l'URL est l'état, donc la page se re-rend).
- **E12.5** ✅ Au premier accès de l'admin à `/admin`, `AdminPage-*.js` (≈ 83 ko, vu au build) est téléchargé. Pour Léa, elle est redirigée avant le rendu de la route, et le chunk n'est pas téléchargé.
- **E12.6** 🧠 Le clic sur « Titre » met le focus dans le champ (label relié par `htmlFor`/`id` via `useId`). Après une erreur, le champ porte `aria-invalid="true"` et `aria-describedby="<id>-error"` : un lecteur d'écran annonce l'erreur.

**Q12.1** Un seul fichier : `features/books/api/schemas.ts` (`.min(1500)`). Le type, la validation du formulaire et la validation de la réponse en découlent. Les tests qui utilisent une année limite seraient à ajuster s'il y en a.

**Q12.2** Le client est contournable : un appel direct à l'API n'est pas validé. Le serveur doit revérifier toute donnée. L'unicité dépend de l'état de toute la base, que le client ne connaît pas en entier (paginée, concurrente) : seul le serveur peut garantir qu'un ISBN n'existe pas déjà.

**Q12.3** Connexion : 2 champs, pas de validation riche, besoin d'un état « en cours » : les Actions React 19 suffisent, sans dépendance. Ajout de livre : 5 champs, validation Zod par champ, erreurs serveur reportées sur les champs (`setError`), peu de re-rendus : React Hook Form est adapté.

---

## Étape 13 : Style et composants, Tailwind et shadcn/ui

**Fait** : `shadcn init -t vite -b radix -p nova --no-monorepo`, alias de `components.json` redirigés vers `@/shared/*`, `button.tsx`, `utils.ts`, `dialog.tsx` dans `shared/`, `Button` partout (variantes `outline` pour « Réessayer » et la pagination, `ghost` pour le thème et la déconnexion), `Dialog` contrôlé dans `AdminPage`, `cn` dans `GenreBadge`, `RootLayout` et `LoanRow`.

- **E13.1** 🧠 Le contenu de la modale est rendu dans un portail, directement sous `<body>` (hors de `#root`). Le contexte (`QueryClient`, etc.) arrive quand même : React Context suit l'arbre des composants, pas l'arbre du DOM, et un portail conserve le contexte de son parent React.
- **E13.2** 🧠 Le focus est piégé dans la modale (Tab boucle entre ses éléments). À la fermeture avec Échap, il revient sur l'élément qui l'avait ouverte (bouton « Nouveau livre »). C'est Radix qui gère cela (accessibilité).
- **E13.3** 🧠 Un élément `fixed` à l'intérieur d'un parent avec `transform` se positionne par rapport à ce parent (le transform crée un bloc conteneur) et est rogné par `overflow-hidden` : la fausse modale reste dans la boîte de 5 rem. Avec `createPortal(…, document.body)`, elle est hors du parent et couvre bien la fenêtre.
- **E13.4** ✅ `cn("px-2 text-sm", "px-4")` renvoie `"text-sm px-4"` : la classe en conflit `px-2` est retirée, `px-4` gagne. Avec la concaténation `"px-2 text-sm px-4"`, les deux classes restent dans l'attribut `class` : c'est l'ordre de déclaration dans la feuille CSS générée par Tailwind (et non l'ordre dans `className`) qui décide laquelle s'applique, ce qui est imprévisible pour qui lit le composant.
- **E13.5** 🧠 Audit Lighthouse **non exécuté** ici (nécessite Chrome). Points déjà vérifiés dans le code : `lang="fr"` dans `index.html`, labels reliés aux champs (`Field`, `<label>` enveloppant dans les filtres), `role="alert"`/`role="status"`, `aria-expanded`, titres hiérarchisés. À lancer dans Chrome avant le rendu si une capture ou une correction supplémentaire est attendue.

**Q13.1** Avantage : on possède le code, on peut le modifier librement (pas de contournement de style, pas de dépendance opaque). Inconvénient : on le maintient (mises à jour de corrections ou d'accessibilité à reporter à la main).

**Q13.2** Headless (Radix) : comportement et accessibilité sans style, on fournit l'apparence. Kit complet (MUI) : composants stylés avec un langage visuel imposé, plus rapides à poser mais plus durs à personnaliser.

**Q13.3** Le CSS-in-JS au runtime génère et injecte des styles pendant le rendu : coût CPU, lourd avec les Server Components et le rendu concurrent. Tailwind génère le CSS **au build** : zéro coût à l'exécution.

---

## Étape 14 : Les tests

**Fait** : `vitest` + `jsdom` + Testing Library + MSW. `src/test/{handlers,server,setup,render-app}`, tests à côté du code : `format.test.ts`, `schemas.test.ts`, `search.test.ts`, `CatalogPage.test.tsx`, `LoginPage.test.tsx`, `AdminPage.test.tsx`, `LoansPage.test.tsx`. **27 tests passent en ≈ 3 s sans API lancée** ✅.

- **E14.1** ✅ Le test `CatalogPage.test.tsx > erreur 500` échoue (timeout à `1013 ms`) : TanStack Query relance la requête 3 fois avec backoff (≈ 7 s), le message d'erreur arrive après le délai de `findBy*` (1 s).
- **E14.2** 🧠 `getByRole` est synchrone : il cherche tout de suite, avant la réponse de l'API, et lève « Unable to find an accessible element… ». `findByRole` attend (polling) jusqu'à 1 s.
- **E14.3** ✅ Le test `CatalogPage.test.tsx > filtre par genre et écrit le filtre dans l'URL` échoue (`1049 ms`) : après le choix de « sf », le texte « 2 livres » n'apparaît pas, car le cache est partagé et affiche toujours « 4 livres ». Conclusion : un test d'intégration qui passe par l'UI détecte des bugs que les tests unitaires de `fetchBooks` ne verraient pas.
- **E14.4** ✅ MSW affiche `[MSW] Error: intercepted a request without a matching request handler:` (les 3 tests de `LoginPage.test.tsx` échouent). C'est l'option `onUnhandledFrame: "error"` de `server.listen` qui produit ce comportement.
- **E14.5** ✅ Avec le bug de `toISOString`, deux tests de `format.test.ts` échouent : `toIsoDate à 0 h 30 reste le même jour` (`2025-12-31` au lieu de `2026-01-01`) et `addDays ne modifie pas sa date` (minuit heure locale = 23 h la veille en UTC). Sans `env: { TZ: "Europe/Paris" }` et avec `TZ=UTC`, les 5 tests de `format.test.ts` **passent** alors que le bug existe (en UTC, local = UTC) : un test dépendant du fuseau de la machine donne un faux sentiment de sécurité. D'où le `TZ` fixé dans la config.
- **E14.6** ✅ Sans `resetHandlers()`, le handler 500 posé par `server.use` reste actif pour les tests suivants du même worker. Dans notre fichier `CatalogPage.test.tsx`, `erreur 500` n'est suivi que par `fiche inexistante (404)` (qui appelle `/api/books/:id` et non `/api/books`), donc les 27 tests passent encore par hasard ; mais tout test suivant qui appellerait `GET /api/books` (ou si l'ordre changeait) recevrait une erreur 500.

**Q14.1** MSW intercepte au niveau réseau : `fetch`, `http.ts`, la validation Zod, les URL, les en-têtes, les codes HTTP et le proxy `/api` sont tous exercés. Avec `vi.mock("@/features/books/api/books")`, on ne testerait plus `http.ts`, le schéma de réponse, la construction de la query string ni la gestion des erreurs HTTP.

**Q14.2** L'utilisateur trouve les éléments par rôle et par libellé : c'est ce qu'exploitent aussi les lecteurs d'écran. Le test échoue si l'accessibilité se dégrade (label manquant) et ne casse pas quand on renomme une classe CSS. `data-testid` n'est pas visible par l'utilisateur et n'atteste de rien.

**Q14.3** Le cache doit être vide pour chaque test : sinon la donnée d'un test fuit dans le suivant (test dépendant de l'ordre, état résiduel). Un client neuf garantit l'isolation.

**Q14.4** Unitaires : `format.test.ts`, `schemas.test.ts`, `search.test.ts`. Intégration : `CatalogPage`, `LoginPage`, `AdminPage`, `LoansPage` (plusieurs couches : routeur, requêtes, stores, formulaires, réseau simulé). Reste à couvrir en bout en bout (Playwright) : le vrai navigateur et le vrai serveur (proxy Vite, `server.mjs` et ses règles 409), les parcours complets, le rendu CSS/responsive, le focus et la navigation clavier, le téléchargement du chunk `/admin`, la persistance du `localStorage` entre rechargements.

---

## Étape 15 : Bonus

Non réalisés dans cette version.
