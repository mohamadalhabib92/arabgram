# Kaizen

Petites améliorations, sans retirer de fonction et sans toucher au profil `arabgram@v1`.

## 2026-11-23

La course du guide mesure déjà une allure sur des passages fixes. Il manquait une mesure courte, attachée à l’unité que l’on vient de lire. Les formes de lettres étaient affichées, pas exercées. En français, le titre arabe d’une unité était aligné à gauche.

### 1. Lecture chronométrée en fin d’unité

**Avant.** Aucun écran ne chronométrait les mots de l’unité ni n’en gardait la précision.

**Après.** Depuis une unité ouverte, « Lecture chronométrée » propose au plus huit mots ou phrases déjà présents. À la fin : mots par minute et précision. L’historique est sous la clé neuve `arabgram:fluency@v1` (40 dernières mesures). Les leçons, l’XP et les boîtes ne bougent pas.

**Fichiers.** `src/lib/fluency.ts`, `src/lib/fluencyStore.ts`, `src/app/read-check/[id].tsx`, `src/app/unit/[id].tsx`, `src/kit/focusApp.tsx` (la route reste accessible en Mode Focus).

**Tests.** `src/kaizen.test.ts` : liste de mots, vitesse, précision, plafond, clé dédiée, profil `arabgram@v1` inchangé, JSON illisible ignoré.

### 2. Exercice des quatre formes

**Avant.** Isolée, début, milieu et fin étaient montrées dans la leçon et le livre. Aucun exercice ne demandait la place d’une forme. Les lettres non liantes confondent deux places : elles ne servent pas de question.

**Après.** Outil « Formes » : six lettres liantes déjà dans le parcours, une forme chacune, quatre réponses. Rien n’est ajouté au curriculum, rien n’est stocké.

**Fichiers.** `src/lib/formsDrill.ts`, `src/app/forms.tsx`, `src/app/(tabs)/learn.tsx`.

**Tests.** `src/kaizen.test.ts` : `ا` écartée, `ب` retenue, six questions, glyphes distincts.

### 3. Arabe aligné à droite, isolé du latin

**Avant.** Le composant arabe acceptait un `textAlign: 'left'` par-dessus. Sur Apprendre, le titre arabe de l’unité passait à gauche dès que l’interface n’était pas en arabe. Un mot arabe collé à du latin pouvait être réordonné.

**Après.** L’alignement droite (ou centré) et `writingDirection: 'rtl'` s’appliquent en dernier. Le texte est entouré des isolats U+2067 et U+2069. Le titre d’unité sur Apprendre n’impose plus la gauche.

**Fichiers.** `src/lib/arabicRun.ts`, `src/components/common.tsx`, `src/app/(tabs)/learn.tsx`.

**Tests.** `src/kaizen.test.ts` : isolat, pas de double isolat, alignement droite et rtl.

## 2026-12-04

### 1. Tendance hebdomadaire de lecture

**Avant.** Chaque lecture chronométrée gardait mots/min et précision dans `arabgram:fluency@v1`, sans les rapprocher d’une semaine à l’autre.

**Après.** L’onglet Progrès montre jusqu’à huit semaines. Le score d’une semaine est la moyenne de (mots/min × précision). L’écart avec la semaine précédente est indiqué. Une date illisible est ignorée. Une nouvelle mesure réécrit la clé en laissant les champs inconnus du fichier.

**Fichiers.** `src/lib/fluency.ts`, `src/app/(tabs)/progress.tsx`.

**Tests.** `src/kaizen.test.ts` : deux semaines, moyenne 25 puis 15, écart −10, champ `note` conservé.

### 2. Révision espacée des formes

**Avant.** L’exercice proposait toujours les six premières lettres liantes, sans mémoire.

**Après.** Chaque couple lettre + place a une boîte (1 à 5) et une échéance, sur la clé neuve `arabgram:forms@v1`. Intervalles : 0, 1, 3, 7, 16 jours, comme les leçons, sans ouvrir `arabgram@v1` ni `arabgram:fluency@v1`. La séance prend d’abord les cartes échues, puis les lettres jamais vues (six au plus). S’il n’y a rien aujourd’hui, la prochaine date s’affiche. Une réponse fausse ramène la carte en boîte 1, due le jour même.

**Fichiers.** `src/lib/formsSrs.ts`, `src/app/forms.tsx`.

**Tests.** `src/kaizen.test.ts` : montée de boîte, erreur, cartes futures écartées, champ inconnu gardé, les deux autres clés intactes.

## 2026-12-19

### Quarantaine des clés secondaires

**Avant.** `arabgram@v1` refusait déjà d’écraser un JSON illisible. Les clés `arabgram:forms@v1`, `arabgram:fluency@v1` et `arabgram:focus@v1` lisaient un fichier cassé comme un objet vide, puis une écriture suivante pouvait remplacer les octets d’origine.

**Après.** Un JSON illisible ou non objet est recopié sous `${clé}:quarantine:<horodatage>` avant tout repli en mémoire. Si cette copie échoue, la clé d’origine n’est pas réécrite. Les fichiers valides, y compris leurs champs inconnus, se relisent comme avant. L’export des Réglages reste celui de `arabgram@v1` ; les copies de quarantaine secondaires restent locales.

**Fichiers.** `src/lib/safeJson.ts`, `src/lib/formsSrs.ts`, `src/lib/fluency.ts`, `src/lib/fluencyStore.ts`, `src/kit/focus.ts`, `src/app/forms.tsx`.

**Tests.** `src/secondary-persist.test.ts` : relecture inchangée des trois clés, quarantaine d’un JSON cassé ou non objet, refus d’écraser si la copie échoue.
