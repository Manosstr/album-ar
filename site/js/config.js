// ─────────────────────────────────────────────────────────────
//  Ρυθμίσεις άλμπουμ. Εδώ αλλάζεις τίτλους, λεζάντες και εφέ.
//  Η σειρά του PAGES ΠΡΕΠΕΙ να είναι ίδια με τη σειρά των
//  στόχων στο targets.mind (source/pages/index.json).
//
//  Διαθέσιμα θέματα (theme):
//    balloons, confetti, hearts, sparkle, golden, candles,
//    doves, bubbles, butterflies, fireworks, stars
// ─────────────────────────────────────────────────────────────

export const ALBUM = {
  title: 'Η βάφτιση του Λευτέρη',
  subtitle: 'Το άλμπουμ που ζωντανεύει',
  targetSrc: 'assets/targets/targets.mind',
};

const P = (id, theme, caption) => ({ id, theme, caption, tex: `assets/pages/${id}.jpg` });

export const PAGES = [
  P('p01L', 'sparkle',     'Όλα έτοιμα για τη μεγάλη μέρα'),
  P('p01R', 'sparkle',     'Μικρές λεπτομέρειες, μεγάλη χαρά'),
  P('p02L', 'confetti',    'Η γιορτή ξεκινά'),
  P('p02R', 'balloons',    'Μπαλόνια παντού!'),
  P('p03L', 'hearts',      'Η οικογένεια'),
  P('p03R', 'balloons',    'Χαμόγελα & μπαλόνια'),
  P('p04L', 'confetti',    'Αγαπημένα πρόσωπα'),
  P('p04R', 'balloons',    'Όλοι μαζί'),
  P('p05L', 'hearts',      'Στην αγκαλιά της αγάπης'),
  P('p05R', 'balloons',    'Μικρός εξερευνητής'),
  P('p06L', 'golden',      'Τα ιερά σύμβολα'),
  P('p06R', 'candles',     'Στην εκκλησία'),
  P('p07L', 'golden',      'Η ακολουθία ξεκινά'),
  P('p07R', 'golden',      'Ευχές και προσευχές'),
  P('p08L', 'golden',      'Στιγμές κατάνυξης'),
  P('p08R', 'doves',       'Η ευλογία'),
  P('p09L', 'candles',     'Όλοι δίπλα του'),
  P('p09R', 'candles',     'Φως και συγκίνηση'),
  P('p10L', 'hearts',      'Βλέμματα αγάπης'),
  P('p10R', 'hearts',      'Μαμά & γιος'),
  P('p11L', 'candles',     'Η κολυμπήθρα περιμένει'),
  P('p11R', 'bubbles',     'Το πρώτο νερό'),
  P('p12L', 'bubbles',     'Πλουφ!'),
  P('p12R', 'bubbles',     'Το μυστήριο του βαπτίσματος'),
  P('p13L', 'bubbles',     'Μικρός κολυμβητής'),
  P('p13R', 'bubbles',     'Νερό και χαρά'),
  P('p14L', 'sparkle',     'Η κουρά'),
  P('p14R', 'hearts',      'Ζεστός και ασφαλής'),
  P('p15L', 'golden',      'Τα καινούρια ρούχα'),
  P('p15R', 'golden',      'Λαμπάδα και φως'),
  P('p16L', 'doves',       'Μπροστά στις εικόνες'),
  P('p16R', 'doves',       'Μια οικογένεια, μια ευχή'),
  P('p17L', 'candles',     'Ο χορός γύρω από την κολυμπήθρα'),
  P('p17R', 'doves',       'Να σου ζήσει!'),
  P('p18L', 'bubbles',     'Δροσιά για όλους'),
  P('p18R', 'bubbles',     'Γλυκά κεράσματα'),
  P('p19L', 'butterflies', 'Μαμά, η αγκαλιά μου'),
  P('p19R', 'butterflies', 'Φιλάκια'),
  P('p20L', 'hearts',      'Οι τρεις μας'),
  P('p20R', 'stars',       'Ψηλά στον ουρανό!'),
  P('p21L', 'hearts',      'Ο μπαμπάς μου'),
  P('p21R', 'confetti',    'Νονοί και συγγενείς'),
  P('p22L', 'confetti',    'Όλοι μαζί'),
  P('p22R', 'fireworks',   'Να ζήσει ο Λευτέρης!'),
];
