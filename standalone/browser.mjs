import { dispatch } from './dispatch.mjs'
export async function call(path, method = 'GET', data) {
  const u = new URL(path, location.origin)
  if (u.origin !== location.origin || !u.pathname.startsWith('/api/')) throw Error('Chemin non local.')
  const response = await dispatch(u.href, method, {}, structuredClone(data))
  const result = await response.json()
  if (!response.ok) throw Error(result.error || 'Échec de la démonstration locale.')
  return result
}
