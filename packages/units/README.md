# @offgrid/units

Purpose: unit rules shared by the server and the UI. Stored units (g, ml, piece) are the only units the database keeps. Display units (kg, mg, l, cup, tablespoon, teaspoon, oz, lb, fluid oz) and their factors live only here, so every quantity is converted with one copy of each factor.
Public API: only what `src/index.ts` exports.
Owner: module team (food)

Rules:

- Pure functions, no I/O, no database. Conversions are never stored.
- Conversion works only within one kind (mass with mass, volume with volume). Mass never becomes volume, because that needs a density the database does not store.
- Cups, tablespoons, teaspoons and fluid ounces use US customary sizes.
- `roundForDisplay` rounds half away from zero. Round only when showing a value, never before storing or converting.
