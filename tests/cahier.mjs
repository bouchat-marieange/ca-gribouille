// Écrit PROMPTS.md, le cahier des consignes prêtes à copier : node tests/cahier.mjs
import { writeFileSync } from 'node:fs';
import { prompt, MODELES, titreModele } from '../js/prompts.js';
import '../js/langue.js';

export const cahier = () => `# Prompts pour créer des paquets de cartes

Huit textes prêts à copier dans une IA (Claude, ChatGPT, Copilot…). La réponse arrive au bon format, avec trois indices par mot.

1. Choisis le texte qui convient à ton public.
2. Remplace \`[écris ton thème ici]\` par ton thème. Change aussi le nombre de mots, la langue ou le niveau si besoin.
3. Copie la réponse de l'IA.
4. Dans Krobar, ouvre **Mes cartes**, puis **Importer**, et colle-la. Tu peux aussi l'enregistrer dans un fichier \`.txt\`.
5. Relis la liste avant de jouer : une IA peut se tromper.

Le jeu fabrique les mêmes textes, déjà remplis avec ton thème, dans **Mes cartes** puis **Demander à une IA**. N'écris pas de noms ni d'informations personnelles dans le thème.

${MODELES.map((m) => `## ${titreModele(m)}\n\n\`\`\`text\n${prompt({ ...m, ...(m.apprise && { cible: 'nl' }) })}\n\`\`\`\n`).join('\n')}`;
if (process.argv[1]?.endsWith('cahier.mjs')) { writeFileSync(new URL('../PROMPTS.md', import.meta.url), cahier()); console.log('PROMPTS.md est à jour.'); }
