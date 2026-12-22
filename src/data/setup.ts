/**
 * Comment se placer avant de commencer chaque exercice : 3 étapes courtes,
 * dans l'ordre où on les fait. Le geste lui-même est dans le conseil (tip).
 */
export const EXERCISE_SETUP: Record<string, string[]> = {
  // Dos
  'tirage-vertical': [
    'Règle le boudin pour qu’il bloque le haut de tes cuisses, pieds à plat.',
    'Attrape la barre un peu plus large que tes épaules, paumes vers l’avant.',
    'Assieds-toi le buste droit, légèrement penché en arrière, poitrine sortie.',
  ],
  'rowing-un-bras': [
    'Pose le genou et la main du même côté sur le banc, main sous l’épaule.',
    'L’autre pied au sol, un peu écarté, dos plat comme une table.',
    'L’haltère pend sous l’épaule, bras tendu, regard vers le sol.',
  ],
  'rowing-penche': [
    'Debout, pieds largeur de hanches, un haltère dans chaque main.',
    'Genoux un peu fléchis, penche le buste vers l’avant à environ 45°, dos bien plat.',
    'Les bras pendent sous les épaules, paumes face à face.',
  ],
  'rowing-assis-poulie': [
    'Assieds-toi, pieds calés sur les appuis, genoux un peu fléchis.',
    'Attrape la poignée en triangle, bras tendus.',
    'Redresse le buste bien droit, épaules basses, sans te pencher en arrière.',
  ],
  'tirage-vertical-serre': [
    'Mets la poignée en triangle ou une barre étroite, puis règle le boudin sur tes cuisses.',
    'Mains rapprochées, paumes face à face ou vers toi.',
    'Buste droit, légèrement penché en arrière, poitrine sortie.',
  ],
  'rowing-machine': [
    'Règle le siège pour que les poignées arrivent à hauteur du bas de la poitrine.',
    'Poitrine collée contre l’appui, pieds à plat au sol.',
    'Attrape les poignées, bras tendus, épaules basses.',
  ],
  // Épaules
  'developpe-epaules': [
    'Règle le dossier du banc à la verticale (ou presque) et assieds-toi au fond.',
    'Pose les haltères sur tes cuisses, puis monte-les à hauteur des épaules.',
    'Coudes un peu vers l’avant, paumes vers l’avant, dos collé au dossier.',
  ],
  'developpe-epaules-machine': [
    'Règle le siège pour que les poignées soient à hauteur des épaules.',
    'Dos bien calé contre le dossier, pieds à plat.',
    'Attrape les poignées, coudes sous les mains.',
  ],
  'elevations-laterales': [
    'Debout, pieds largeur de hanches, genoux souples.',
    'Un haltère dans chaque main, le long du corps, paumes vers toi.',
    'Penche-toi très légèrement vers l’avant, épaules basses, coudes à peine fléchis.',
  ],
  'elevations-laterales-poulie': [
    'Règle la poulie tout en bas et mets la poignée simple.',
    'Mets-toi de profil, la poulie à côté de toi, et attrape la poignée avec la main la plus éloignée.',
    'Le câble passe devant ton corps, l’autre main tient la machine pour la stabilité.',
  ],
  oiseau: [
    'Assieds-toi au bout d’un banc, pieds joints au sol.',
    'Penche le buste sur tes cuisses, dos plat.',
    'Les haltères pendent sous tes jambes, paumes face à face, coudes légèrement fléchis.',
  ],
  'oiseau-machine': [
    'Règle les poignées vers l’arrière et le siège pour qu’elles arrivent à hauteur d’épaules.',
    'Assieds-toi face au dossier, poitrine collée contre lui.',
    'Attrape les poignées bras presque tendus.',
  ],
  // Poitrine
  'developpe-couche': [
    'Assieds-toi au bout du banc plat, les haltères posés sur tes cuisses.',
    'Allonge-toi en ramenant les haltères contre ta poitrine, pieds à plat au sol.',
    'Serre les omoplates et garde-les collées au banc, haltères au-dessus de la poitrine.',
  ],
  'developpe-incline': [
    'Règle le dossier à 30° environ (2 ou 3 crans), pas plus.',
    'Allonge-toi avec les haltères sur les cuisses, puis amène-les contre le haut de la poitrine.',
    'Pieds à plat, omoplates serrées, bas du dos légèrement creusé.',
  ],
  'chest-press-machine': [
    'Règle le siège pour que les poignées soient à hauteur du milieu de la poitrine.',
    'Dos et tête collés au dossier, pieds à plat.',
    'Attrape les poignées, omoplates serrées, coudes un peu sous les épaules.',
  ],
  ecarte: [
    'Allonge-toi sur le banc plat, pieds à plat au sol.',
    'Haltères au-dessus de la poitrine, paumes face à face.',
    'Fléchis un peu les coudes et garde cet angle pendant toute la série.',
  ],
  'pec-deck': [
    'Règle le siège pour que les poignées arrivent à hauteur de poitrine.',
    'Dos collé au dossier, pieds à plat.',
    'Attrape les poignées, coudes légèrement fléchis, épaules basses.',
  ],
  'pompes-banc': [
    'Pose les mains sur le bord d’un banc stable, un peu plus large que les épaules.',
    'Recule les pieds jusqu’à ce que ton corps forme une ligne droite.',
    'Serre les abdos et les fesses, regard vers le banc.',
  ],
  'pompes-mur': [
    'Face à un mur, pose les mains à hauteur d’épaules, un peu plus large qu’elles.',
    'Recule les pieds d’environ un grand pas.',
    'Corps bien droit de la tête aux talons, abdos serrés.',
  ],
  // Bras
  'curl-biceps': [
    'Debout, pieds largeur de hanches, genoux souples.',
    'Un haltère dans chaque main, bras le long du corps, paumes vers l’avant.',
    'Colle les coudes contre tes côtes, épaules basses.',
  ],
  'curl-poulie': [
    'Règle la poulie tout en bas et mets la barre droite ou la corde.',
    'Debout face à la machine, à un petit pas, pieds largeur de hanches.',
    'Bras tendus, coudes collés au corps, paumes vers le haut.',
  ],
  'kickback-triceps': [
    'Pose un genou et une main sur le banc, comme pour le rowing.',
    'Monte le coude le long du corps, bras parallèle au sol.',
    'L’avant-bras pend vers le sol, l’haltère dans la main.',
  ],
  'extension-triceps': [
    'Allonge-toi sur le banc plat, pieds à plat.',
    'Tiens un haltère dans chaque main, bras tendus au-dessus de la poitrine, paumes face à face.',
    'Garde les coudes pointés vers le plafond.',
  ],
  'extension-triceps-poulie': [
    'Règle la poulie tout en haut et mets la corde ou la barre.',
    'Debout face à la machine, buste légèrement penché vers l’avant.',
    'Coudes collés au corps, avant-bras à l’horizontale au départ.',
  ],
  // Fessiers
  'hip-thrust': [
    'Assieds-toi au sol, le haut du dos (sous les omoplates) contre le bord du banc.',
    'Pose la barre ou le poids sur le pli des hanches, avec un coussin.',
    'Pieds à plat, écartés largeur de hanches, assez loin pour avoir les tibias verticaux en haut.',
  ],
  'hip-thrust-smith': [
    'Place le banc derrière la Smith, perpendiculaire à la barre.',
    'Haut du dos contre le banc, barre sur le pli des hanches avec un coussin.',
    'Pieds à plat largeur de hanches, puis déverrouille la barre en tournant les poignets.',
  ],
  'pont-fessier-machine': [
    'Règle l’appui pour qu’il tombe sur le pli des hanches.',
    'Haut du dos contre le dossier, pieds à plat sur la plateforme.',
    'Pieds largeur de hanches, tibias verticaux quand tu es en haut.',
  ],
  'leg-press-pieds-hauts': [
    'Dos et fesses bien collés au dossier.',
    'Pieds en haut de la plateforme, plus écartés que les hanches, pointes un peu ouvertes.',
    'Déverrouille les sécurités, jambes presque tendues sans bloquer les genoux.',
  ],
  'kickback-fessier': [
    'Mets la sangle de cheville sur la poulie basse et attache-la à une cheville.',
    'Face à la machine, tiens-la à deux mains, buste légèrement penché.',
    'Jambe d’appui un peu fléchie, abdos serrés.',
  ],
  'kickback-machine': [
    'Règle l’appui pour qu’il soit sous le pied ou derrière la cheville.',
    'Avant-bras ou mains sur les poignées, dos plat.',
    'Jambe d’appui légèrement fléchie, abdos serrés.',
  ],
  abducteur: [
    'Règle l’écartement de départ pour que les jambes soient presque serrées.',
    'Assieds-toi au fond, dos collé au dossier.',
    'Pose l’extérieur des genoux contre les coussins, attrape les poignées.',
  ],
  'abduction-poulie': [
    'Mets la sangle de cheville sur la poulie basse et attache-la à la cheville la plus éloignée.',
    'Mets-toi de profil, la machine à côté de toi, une main dessus.',
    'Debout bien droite, jambe d’appui légèrement fléchie.',
  ],
  'squat-sumo-haltere': [
    'Pieds bien plus larges que les hanches, pointes ouvertes vers l’extérieur.',
    'Tiens un haltère par une extrémité, à deux mains, bras tendus entre les jambes.',
    'Poitrine sortie, regard devant, genoux dans l’axe des pieds.',
  ],
  // Quadriceps
  'hack-squat': [
    'Dos et épaules bien collés contre le dossier et sous les appuis.',
    'Pieds au milieu de la plateforme, largeur de hanches, pointes un peu ouvertes.',
    'Déverrouille les sécurités, jambes presque tendues sans bloquer les genoux.',
  ],
  'squat-smith': [
    'Règle la barre à hauteur des épaules et passe dessous.',
    'Barre posée sur le haut du dos, pas sur la nuque, mains un peu plus larges que les épaules.',
    'Pieds légèrement devant toi, largeur de hanches, puis déverrouille en tournant les poignets.',
  ],
  'squat-goblet': [
    'Tiens un haltère à la verticale, contre ta poitrine, à deux mains.',
    'Pieds un peu plus larges que les hanches, pointes légèrement ouvertes.',
    'Coudes vers le bas, poitrine sortie, regard devant.',
  ],
  'leg-press': [
    'Dos et fesses bien collés au dossier.',
    'Pieds au milieu de la plateforme, largeur de hanches.',
    'Déverrouille les sécurités, jambes presque tendues sans bloquer les genoux.',
  ],
  'leg-press-pieds-bas': [
    'Dos et fesses bien collés au dossier.',
    'Pieds un peu plus bas sur la plateforme, largeur de hanches, talons bien à plat.',
    'Déverrouille les sécurités. Si tes genoux tirent, remonte un peu les pieds.',
  ],
  'leg-extension': [
    'Règle le dossier pour que le pli de tes genoux soit au bord du siège.',
    'Aligne tes genoux avec l’axe de rotation de la machine (souvent un point rouge).',
    'Le boudin se place juste au-dessus des chevilles. Tiens les poignées.',
  ],
  // Ischios
  'souleve-jambes-tendues': [
    'Debout, pieds largeur de hanches, un haltère dans chaque main devant les cuisses.',
    'Genoux légèrement fléchis, et ils restent comme ça toute la série.',
    'Épaules en arrière, dos droit, abdos serrés.',
  ],
  'souleve-roumain-barre': [
    'Prends une barre légère, mains largeur d’épaules, paumes vers toi.',
    'Debout, pieds largeur de hanches, barre contre le haut des cuisses.',
    'Genoux légèrement fléchis, épaules en arrière, dos droit.',
  ],
  'leg-curl': [
    'Règle le dossier pour que tes genoux soient alignés avec l’axe de la machine.',
    'Le boudin du bas se place juste au-dessus des talons.',
    'Baisse le boudin du haut sur tes cuisses, puis tiens les poignées.',
  ],
  'leg-curl-allonge': [
    'Allonge-toi sur le ventre, genoux juste après le bord du banc.',
    'Le boudin se place juste au-dessus des talons.',
    'Hanches collées au banc, mains sur les poignées.',
  ],
  // Intérieur des cuisses
  'hip-adductor': [
    'Règle l’écartement de départ pour sentir un étirement léger, sans douleur.',
    'Assieds-toi au fond, dos collé au dossier.',
    'Pose l’intérieur des genoux contre les coussins, attrape les poignées.',
  ],
  'adduction-poulie': [
    'Mets la sangle de cheville sur la poulie basse et attache-la à la cheville la plus proche.',
    'Mets-toi de profil, la machine à côté de toi, et écarte-toi d’un pas.',
    'Debout bien droite, une main sur la machine, jambe d’appui légèrement fléchie.',
  ],
  // Abdos
  'crunch-machine': [
    'Règle le siège pour que les poignées arrivent à hauteur des épaules.',
    'Cale tes pieds sous les boudins, dos contre le dossier.',
    'Attrape les poignées, coudes vers l’avant.',
  ],
  'crunch-poulie': [
    'Mets la corde sur la poulie haute.',
    'À genoux face à la machine, sur un tapis, à un petit pas.',
    'Tiens la corde de chaque côté de la tête, hanches au-dessus des genoux.',
  ],
  planche: [
    'Avant-bras au sol, coudes sous les épaules, sur un tapis.',
    'Tends les jambes derrière toi, appui sur la pointe des pieds.',
    'Corps en ligne droite de la tête aux talons, fesses ni trop hautes ni trop basses.',
  ],
  'dead-bug': [
    'Allongée sur le dos, sur un tapis.',
    'Bras tendus vers le plafond, genoux pliés à 90° au-dessus des hanches.',
    'Plaque le bas du dos contre le sol et garde-le collé.',
  ],
  'gainage-lateral': [
    'Allongée sur le côté, avant-bras au sol, coude sous l’épaule.',
    'Jambes tendues, pieds posés l’un sur l’autre ou l’un devant l’autre.',
    'Soulève les hanches pour faire une ligne droite de la tête aux pieds.',
  ],
  'gainage-lateral-genou': [
    'Allongée sur le côté, avant-bras au sol, coude sous l’épaule.',
    'Genoux pliés à 90°, l’un sur l’autre.',
    'Soulève les hanches pour faire une ligne droite de la tête aux genoux.',
  ],
}

export function setupOf(exerciseId: string): string[] {
  return EXERCISE_SETUP[exerciseId] ?? []
}
