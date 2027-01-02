// The colours of the two pond creatures redrawn on 02/01/2027, taken from their own sheets (k-means): the shared 24-colour palette
// turned their mint and coral to blue-grey. First colour = the outline of every sprite.
export const CREATURE_PALETTES = {
 'grindylow': ['231F2E', '9DD7AA', 'FBEAB8', '3A8D7D', 'FAB09A', '6CBF96', 'A24C4D', '9AC74E', '7BD4BF', 'F9F8ED', '1B5E54', 'B79E6C', 'FBCA9C', '53342B', 'F9E1A9', 'AFCBA1', 'CE6D69', '307368', '5DD4B9', '77AA42', '76A485', '88CB9C', 'C6CE51', 'ADDCAA', '51A488', 'CDAF7A', '5D7F5D', '35624D', '1B3B37', 'E3CA9A'],
 'kappa': ['231F2E', 'BAC441', '618671', 'F7F9FA', '8FB28A', 'D18C49', 'FAD990', '935937', '86BEE1', '542E22', 'F9A586', '879436', 'D0E6B3', '455A5B', 'EAB979', '4F7CAF', 'A4AD3E', 'FBD761', '557163', 'D9A163', '759778', 'B07244', '727E2E', '37332B', '84A580', '6D3F2A', 'ADB740', 'BDD487', '545B2A', 'F7D181', '6E9DC7']
};
/** The same as [r, g, b] triples; undefined for the creatures on the shared palette. */
export const creaturePalette = id => CREATURE_PALETTES[id]?.map(hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)));
