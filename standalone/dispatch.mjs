import catalogue from '../api/catalogue.js'
import projects from '../api/projects.js'
import universes from '../api/universes.js'
import health from '../api/health.js'
import union from '../api/union.js'
const handlers = { catalogue, projects, universes, health, union }
// Keep status codes, Set-Cookie and JSON handling identical across the two HTTP hosts.
export async function dispatch(url, method, headers, body) {
  const u = new URL(url),
    name = u.pathname.slice('/api/'.length)
  if (!Object.hasOwn(handlers, name)) return Response.json({ error: 'Ressource inconnue.' }, { status: 404 })
  const output = new Headers()
  const res = {
    code: 200,
    status(code) {
      this.code = code
      return this
    },
    setHeader(k, v) {
      output.set(k, v)
    },
    end() {
      return new Response(null, { status: this.code, headers: output })
    },
    json(v) {
      return Response.json(v, { status: this.code, headers: output })
    },
  }
  return handlers[name]({ method, body, headers, query: Object.fromEntries(u.searchParams) }, res)
}
