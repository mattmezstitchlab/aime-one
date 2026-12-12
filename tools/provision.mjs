// Server CLI only. Never expose a provisioning route or accept a client-selected digest.
import db from '../api/db-client.js'
import { provisionCatalogue } from '../lib/one-catalog.js'
const catalogue = await provisionCatalogue(db)
console.log('AIME ONE · catalogue approuvé :', catalogue.universes.length, 'univers natifs.')
