/**
 * Réglage de la machine (ou du banc, de la poulie) avant de commencer,
 * et respiration pendant le mouvement. Le placement du corps est dans setup.ts.
 */
export const MACHINE_ADJUST: Record<string, string[]> = {
  // Dos
  'tirage-vertical': [
    'Boudin des cuisses : assez bas pour bloquer le haut des cuisses, sans les écraser.',
    'Siège : bras tendus, tu dois attraper la barre en restant assise.',
  ],
  'rowing-un-bras': [
    'Banc plat, à hauteur de genou. Prends un haltère à côté avant de t’installer.',
  ],
  'rowing-penche': [
    'Pas de machine : prends deux haltères au râtelier, et place-toi devant un miroir pour vérifier ton dos.',
  ],
  'rowing-assis-poulie': [
    'Poulie basse, avec la poignée en triangle (prise serrée).',
    'Pieds sur les cales, genoux légèrement fléchis quand tu tiens la poignée bras tendus.',
  ],
  'tirage-vertical-serre': [
    'Remplace la barre par la poignée en triangle (mousqueton du câble).',
    'Boudin des cuisses et siège comme pour le tirage vertical.',
  ],
  'rowing-machine': [
    'Siège : les poignées arrivent à hauteur du bas de la poitrine.',
    'Appui poitrine : bras tendus, tu attrapes les poignées sans te pencher.',
  ],
  // Épaules
  'developpe-epaules': ['Banc réglable : dossier à la verticale, ou un cran en dessous.'],
  'developpe-epaules-machine': [
    'Siège : les poignées sont à hauteur des épaules, ou juste au-dessus.',
  ],
  'elevations-laterales': ['Pas de machine : prends deux haltères légers au râtelier.'],
  'elevations-laterales-poulie': ['Poulie tout en bas, avec la poignée simple.'],
  oiseau: ['Banc plat, ou un banc réglable à plat. Haltères légers posés au sol devant tes pieds.'],
  'oiseau-machine': [
    'Poignées tournées vers l’arrière (souvent un levier en haut de la machine).',
    'Siège : les poignées arrivent à hauteur d’épaules.',
  ],
  // Poitrine
  'developpe-couche': ['Banc plat. Pose les haltères debout au pied du banc avant de t’allonger.'],
  'developpe-incline': [
    'Banc réglable : dossier à 30° environ, soit 2 ou 3 crans au-dessus du plat.',
  ],
  'chest-press-machine': ['Siège : les poignées sont à hauteur du milieu de la poitrine.'],
  ecarte: ['Banc plat. Prends des haltères plus légers que pour le développé couché.'],
  'pec-deck': [
    'Siège : les poignées arrivent à hauteur de poitrine.',
    'Écartement de départ : tu sens un léger étirement dans la poitrine, sans douleur à l’épaule.',
  ],
  'pompes-banc': ['Banc plat stable, collé contre un mur ou une machine pour qu’il ne glisse pas.'],
  'pompes-mur': ['Pas de matériel : trouve un mur libre, sans miroir.'],
  // Bras
  'curl-biceps': ['Pas de machine : prends deux haltères légers au râtelier.'],
  'curl-poulie': ['Poulie tout en bas, avec la barre droite ou la corde.'],
  'kickback-triceps': ['Banc plat, et un haltère léger.'],
  'extension-triceps': ['Banc plat, et deux haltères légers.'],
  'extension-triceps-poulie': ['Poulie tout en haut, avec la corde ou la barre droite.'],
  // Fessiers
  'hip-thrust': [
    'Machine à hip thrust : règle l’appui pour qu’il tombe sur le pli des hanches.',
    'Au banc : bord du banc sous les omoplates, et un coussin sous la barre.',
  ],
  'hip-thrust-smith': [
    'Barre de la Smith à hauteur des hanches quand tu es assise au sol, avec un coussin.',
    'Banc placé en travers derrière toi, bord sous les omoplates.',
  ],
  'pont-fessier-machine': [
    'Appui : il tombe sur le pli des hanches. Plateforme : tibias verticaux en haut.',
  ],
  'leg-press-pieds-hauts': [
    'Dossier : incliné pour que tes genoux ne dépassent pas ta poitrine en bas du mouvement.',
    'Sécurités : repère les deux poignées sur les côtés avant de commencer.',
  ],
  'kickback-fessier': ['Poulie tout en bas, avec la sangle de cheville.'],
  'kickback-machine': [
    'Appui de la jambe : sous le pied ou derrière la cheville, selon la machine.',
  ],
  abducteur: [
    'Écartement de départ : jambes presque serrées (levier sous le siège).',
    'Coussins sur l’extérieur des genoux.',
  ],
  'abduction-poulie': ['Poulie tout en bas, avec la sangle de cheville.'],
  'squat-sumo-haltere': ['Pas de machine : un haltère, que tu tiens par une extrémité.'],
  // Quadriceps
  'hack-squat': [
    'Appuis d’épaules : bien calés sur les épaules, sans toucher la nuque.',
    'Sécurités : repère la poignée qui débloque la machine avant de charger.',
  ],
  'squat-smith': [
    'Barre à hauteur du haut de la poitrine, pour passer dessous en fléchissant juste un peu.',
    'Butées de sécurité : un peu en dessous du point le plus bas de ton squat.',
  ],
  'squat-goblet': ['Pas de machine : un haltère, que tu tiens à la verticale contre ta poitrine.'],
  'leg-press': [
    'Dossier : incliné pour que tes genoux ne dépassent pas ta poitrine en bas du mouvement.',
    'Sécurités : repère les deux poignées sur les côtés avant de commencer.',
  ],
  'leg-press-pieds-bas': [
    'Dossier : comme pour la leg press classique.',
    'Sécurités : repère les deux poignées sur les côtés avant de commencer.',
  ],
  'leg-extension': [
    'Dossier : le pli des genoux arrive au bord du siège.',
    'Boudin : sa hauteur se règle pour arriver juste au-dessus des chevilles.',
  ],
  // Ischios
  'souleve-jambes-tendues': ['Pas de machine : deux haltères au râtelier.'],
  'souleve-roumain-barre': [
    'Barre légère (souvent déjà chargée sur le râtelier), ou barre olympique sans disques.',
  ],
  'leg-curl': [
    'Dossier : tes genoux sont alignés avec l’axe de rotation de la machine.',
    'Boudin du bas : sa hauteur se règle pour arriver juste au-dessus des talons.',
  ],
  'leg-curl-allonge': [
    'Boudin : règle la longueur du bras pour qu’il arrive juste au-dessus des talons.',
  ],
  // Intérieur des cuisses
  'hip-adductor': [
    'Écartement de départ : un étirement léger, sans douleur (levier sous le siège).',
    'Coussins sur l’intérieur des genoux.',
  ],
  'adduction-poulie': ['Poulie tout en bas, avec la sangle de cheville.'],
  // Abdos
  'crunch-machine': [
    'Siège : les poignées arrivent à hauteur des épaules, pieds calés sous les boudins.',
  ],
  'crunch-poulie': ['Poulie tout en haut, avec la corde. Un tapis sous les genoux.'],
  planche: ['Un tapis de sol.'],
  'dead-bug': ['Un tapis de sol.'],
  'gainage-lateral': ['Un tapis de sol.'],
  'gainage-lateral-genou': ['Un tapis de sol.'],
}

export const BREATHING: Record<string, string> = {
  'tirage-vertical':
    'Souffle en tirant la barre vers ta poitrine, inspire en la laissant remonter.',
  'rowing-un-bras': 'Souffle en tirant l’haltère vers ta hanche, inspire en le redescendant.',
  'rowing-penche': 'Souffle en tirant les haltères vers toi, inspire en les redescendant.',
  'rowing-assis-poulie':
    'Souffle en tirant la poignée vers ton ventre, inspire en tendant les bras.',
  'tirage-vertical-serre': 'Souffle en tirant vers ta poitrine, inspire en remontant.',
  'rowing-machine': 'Souffle en tirant les poignées, inspire en tendant les bras.',
  'developpe-epaules':
    'Souffle en poussant les haltères vers le haut, inspire en les redescendant.',
  'developpe-epaules-machine': 'Souffle en poussant vers le haut, inspire en redescendant.',
  'elevations-laterales': 'Souffle en montant les bras, inspire en les redescendant doucement.',
  'elevations-laterales-poulie': 'Souffle en montant le bras, inspire en redescendant.',
  oiseau: 'Souffle en ouvrant les bras, inspire en les redescendant.',
  'oiseau-machine': 'Souffle en ouvrant les bras vers l’arrière, inspire en revenant.',
  'developpe-couche': 'Inspire en descendant les haltères, souffle en poussant vers le haut.',
  'developpe-incline': 'Inspire en descendant les haltères, souffle en poussant vers le haut.',
  'chest-press-machine': 'Souffle en poussant les poignées, inspire en revenant.',
  ecarte: 'Inspire en ouvrant les bras, souffle en les refermant au-dessus de ta poitrine.',
  'pec-deck': 'Souffle en refermant les bras, inspire en les ouvrant.',
  'pompes-banc': 'Inspire en descendant vers le banc, souffle en repoussant.',
  'pompes-mur': 'Inspire en t’approchant du mur, souffle en repoussant.',
  'curl-biceps': 'Souffle en montant les haltères, inspire en les redescendant.',
  'curl-poulie': 'Souffle en montant, inspire en redescendant.',
  'kickback-triceps': 'Souffle en tendant le bras vers l’arrière, inspire en revenant.',
  'extension-triceps': 'Inspire en descendant les haltères, souffle en tendant les bras.',
  'extension-triceps-poulie': 'Souffle en poussant vers le bas, inspire en remontant.',
  'hip-thrust': 'Souffle en montant les hanches, inspire en redescendant.',
  'hip-thrust-smith': 'Souffle en montant les hanches, inspire en redescendant.',
  'pont-fessier-machine': 'Souffle en montant les hanches, inspire en redescendant.',
  'leg-press-pieds-hauts': 'Inspire en pliant les jambes, souffle en poussant la plateforme.',
  'kickback-fessier': 'Souffle en poussant la jambe vers l’arrière, inspire en revenant.',
  'kickback-machine': 'Souffle en poussant la jambe vers l’arrière, inspire en revenant.',
  abducteur: 'Souffle en écartant les jambes, inspire en les refermant doucement.',
  'abduction-poulie': 'Souffle en écartant la jambe, inspire en revenant.',
  'squat-sumo-haltere': 'Inspire en descendant, souffle en remontant.',
  'hack-squat': 'Inspire en descendant, souffle en poussant pour remonter.',
  'squat-smith': 'Inspire en descendant, souffle en remontant.',
  'squat-goblet': 'Inspire en descendant, souffle en remontant.',
  'leg-press': 'Inspire en pliant les jambes, souffle en poussant la plateforme.',
  'leg-press-pieds-bas': 'Inspire en pliant les jambes, souffle en poussant la plateforme.',
  'leg-extension': 'Souffle en tendant les jambes, inspire en redescendant.',
  'souleve-jambes-tendues': 'Inspire en descendant le buste, souffle en te redressant.',
  'souleve-roumain-barre': 'Inspire en descendant le buste, souffle en te redressant.',
  'leg-curl': 'Souffle en pliant les jambes, inspire en revenant.',
  'leg-curl-allonge': 'Souffle en ramenant les talons vers tes fesses, inspire en revenant.',
  'hip-adductor': 'Souffle en serrant les jambes, inspire en les ouvrant doucement.',
  'adduction-poulie': 'Souffle en ramenant la jambe, inspire en revenant.',
  'crunch-machine': 'Souffle en enroulant le buste, inspire en revenant.',
  'crunch-poulie': 'Souffle en enroulant le buste vers le sol, inspire en remontant.',
  planche: 'Respire normalement, par petites respirations, sans bloquer ton souffle.',
  'dead-bug': 'Souffle en tendant le bras et la jambe opposés, inspire en revenant.',
  'gainage-lateral': 'Respire normalement, sans bloquer ton souffle.',
  'gainage-lateral-genou': 'Respire normalement, sans bloquer ton souffle.',
}

export function machineAdjustOf(exerciseId: string): string[] {
  return MACHINE_ADJUST[exerciseId] ?? []
}

export function breathingOf(exerciseId: string): string | undefined {
  return BREATHING[exerciseId]
}
