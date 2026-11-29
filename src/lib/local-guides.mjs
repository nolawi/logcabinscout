// Local guides published as Log Cabin Scout side projects, and which listing locations they cover.
// Listings carry "Town, State" only, so coverage is a town list per county (Madison County, Virginia and its neighbours).

export const MADISON_GUIDE = { label: 'Local guide: Madison County, VA', href: 'https://madisoncova.logcabinscout.com/' };

const TOWNS_BY_COUNTY = {
  Madison: ['Madison', 'Wolftown', 'Etlan', 'Brightwood', 'Rochelle', 'Radiant', 'Haywood', 'Aroda', 'Banco', 'Graves Mill', 'Syria', 'Uno', 'Pratts', 'Hood', 'Leon', 'Criglersville', 'Twymans Mill'],
  Greene: ['Stanardsville', 'Ruckersville', 'Dyke', 'Quinque'],
  Orange: ['Orange', 'Gordonsville', 'Barboursville', 'Locust Grove', 'Rhoadesville', 'Unionville', 'Somerset', 'Rapidan', 'Mine Run'],
  Culpeper: ['Culpeper', 'Brandy Station', 'Mitchells', 'Rixeyville', 'Jeffersonton', 'Reva', 'Boston', 'Richardsville', 'Elkwood', 'Stevensburg'],
  Rappahannock: ['Washington', 'Sperryville', 'Flint Hill', 'Amissville', 'Castleton', 'Woodville', 'Huntly', 'Chester Gap'],
  Page: ['Luray', 'Shenandoah', 'Stanley', 'Rileyville', 'Alma'],
};
const TOWNS = new Set(Object.values(TOWNS_BY_COUNTY).flat().map(town => town.toLowerCase()));

/** The local guide for a listing location such as "Luray, Virginia", or null. */
export function localGuideFor(location) {
  const match = /^\s*(.+?),\s*(Virginia|VA)\s*$/i.exec(location ?? '');
  if (!match) return null;
  return TOWNS.has(match[1].toLowerCase()) ? MADISON_GUIDE : null;
}
