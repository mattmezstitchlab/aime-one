// Read one declarative member in memory; never extract paths or import a script.
const max = 65536
export async function readManifest(file: File) {
  if (file.size > 24 * 1024 * 1024) throw Error('Archive limitée à 24 Mo.')
  let entry = file.name,
    bytes = new Uint8Array(await file.arrayBuffer())
  if (/\.zip$/i.test(entry)) {
    const { Unzip, UnzipInflate } = await import('fflate')
    let count = 0
    const candidates: string[] = []
    const parts: Uint8Array[] = []
    let size = 0
    let ended = false
    const zip = new Unzip((member) => {
      if (++count > 2000) throw Error('Trop de fichiers dans cette archive.')
      if (
        !/(?:^|\/)aime-one\/(?:manifest|universe|universe\.manifest|manifest\.universe)\.json$/i.test(
          member.name,
        )
      )
        return
      if (
        member.name.includes('..') ||
        member.name.includes('\\') ||
        member.name.startsWith('/') ||
        candidates.length
      )
        throw Error('Chemin ambigu ou plusieurs manifestes.')
      candidates.push(member.name)
      if ((member.originalSize || 0) > max) throw Error('Manifeste trop volumineux.')
      member.ondata = (e, data, last) => {
        if (e) throw Error('Lecture du manifeste impossible.')
        size += data.length
        if (size > max) throw Error('Manifeste limité à 64 Ko.')
        parts.push(data)
        ended = last
      }
      member.start()
    })
    zip.register(UnzipInflate)
    for (let p = 0; p < bytes.length; p += 1024) zip.push(bytes.subarray(p, p + 1024), p + 1024 >= bytes.length)
    if (!candidates.length || !ended) throw Error('Aucun manifeste JSON complet dans le dossier aime-one/.')
    entry = candidates[0]
    bytes = new Uint8Array(size)
    let p = 0
    for (const part of parts) {
      bytes.set(part, p)
      p += part.length
    }
  } else if (!/\.json$/i.test(entry)) throw Error('Choisissez un fichier JSON ou ZIP.')
  if (bytes.length > max) throw Error('Manifeste limité à 64 Ko.')
  let value
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw Error('Le fichier ne contient pas de JSON UTF-8 valide.')
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Objet JSON attendu.')
  return { entry, value }
}
