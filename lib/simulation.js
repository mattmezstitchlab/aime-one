// Simulation transactionnelle en mémoire. Aucun client réseau, droit d'hôte ou stockage de projet.
// Les pistes, leurs auteurs et leurs moments sont référencés par id. Le journal fait office d'historique.
import { fold } from './model.js'

export const statusNames = {
  catalog: 'Répertoire',
  pending: 'En attente',
  approved: 'Validé',
  rejected: 'Refusé',
  prepared: 'Préparé',
  played: 'Diffusé',
  withdrawn: 'Annulé',
}
export const available = (t) => ['approved', 'prepared', 'played'].includes(t.status)
export const actorOf = (d, id) => d.actors.find((a) => a.id === id)
export const momentOf = (d, id) => d.moments.find((m) => m.id === id)
export const can = (d, actor, cap) =>
  !!actor && d.roles[actor.role].permissions.includes(cap) && !actor.disabled.includes(cap)
export const usage = (d, id) =>
  d.music.filter((t) => t.author === id && t.status !== 'withdrawn' && t.status !== 'rejected').length
export const queue = (d, id) =>
  d.music.filter((t) => available(t) && t.moment === id).sort((a, b) => a.rank - b.rank)
export const reviewer = (d) =>
  d.rules.validation === 'auto' ? 'Automatique' : d.roles[d.rules.validation].label
export function visibleMusic(d, a) {
  if (!d.rules.linked || !a || !can(d, a, 'read')) return []
  if (a.role === 'guest') return d.music.filter((t) => t.author === a.id && t.status !== 'catalog')
  if (a.role === 'dj') return d.rules.desk ? d.music.filter(available) : []
  if (can(d, a, 'review') || a.role === 'owner' || a.role === 'organizer')
    return d.music.filter((t) => t.status !== 'catalog')
  return d.music.filter(available)
}
export function rundown(d) {
  return d.moments.flatMap((m) => {
    const [hour, minute] = m.time.split(':').map(Number)
    let start = (hour * 60 + minute) * 60
    return queue(d, m.id).map((track) => {
      const time = new Date(start * 1000).toISOString().slice(11, 19)
      start += track.duration
      return { track, moment: m, time }
    })
  })
}
export function createSimulation(seed, options = {}, wedding = true, populated = true) {
  const { opening, ...data } = structuredClone(seed)
  data.rules.linked = true
  data.ruleLabels.linked = 'Collection musicale liée'
  for (const a of data.actors) a.disabled = []
  if (!wedding) {
    data.roles.owner.label = 'Propriétaire'
    actorOf(data, 'owner').name = 'Équipe du projet'
  }
  for (const t of data.music) Object.assign(t, { status: 'catalog', revision: 0, note: '' })
  let session = { data, log: [], past: [], future: [] }
  for (const step of populated ? opening : []) {
    session = transition(session, step)
    if (session.log.at(-1).result !== 'ok')
      throw Error('Scénario initial invalide : ' + session.log.at(-1).label)
  }
  if (options.quota) session.data.rules.limit = Number(options.quota)
  if (options.validation) {
    session.data.rules.validation = options.validation
    if (options.validation !== 'auto')
      for (const t of session.data.music) if (t.status === 'pending') t.validator = options.validation
  }
  return { ...session, past: [], future: [], initialCount: session.log.length }
}
const opNames = {
  propose: 'Proposition',
  approve: 'Validation',
  reject: 'Refus',
  withdraw: 'Annulation',
  reopen: 'Réexamen',
  move: 'Classement',
  assign: 'Changement de moment',
  prepare: 'Préparation',
  play: 'Diffusion simulée',
  note: 'Note de régie',
  moments: 'Moments musicaux',
  preference: 'Préférences',
  rule: 'Règle',
  actor: 'Acteur',
  permission: 'Permission simulée',
  edit: 'Correction',
  undo: 'Annuler',
  redo: 'Rétablir',
}
const capabilities = {
  propose: 'suggest',
  approve: 'review',
  reject: 'review',
  withdraw: 'withdraw',
  reopen: 'review',
  move: 'sort',
  assign: 'sort',
  prepare: 'prepare',
  play: 'play',
  note: 'prepare',
  moments: 'program',
  preference: 'program',
  rule: 'ai',
  actor: 'me',
  permission: 'me',
  edit: 'me',
}
const fail = (condition, label, result = 'error') => {
  if (!condition) throw Object.assign(new Error(label), { result })
}
function clean(value, max = 80) {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}
function mark(d, t, id) {
  t.moment = id
  t.rank =
    Math.max(
      0,
      ...queue(d, id)
        .filter((x) => x.id !== t.id)
        .map((x) => x.rank),
    ) + 1
}
function moveOne(d, t, dir) {
  const rows = queue(d, t.moment)
  const other = rows[rows.indexOf(t) + dir]
  fail((dir === 1 || dir === -1) && other, 'Cette position est indisponible.')
  ;[t.rank, other.rank] = [other.rank, t.rank]
  other.revision++
  return other.id
}
function change(d, cmd, e) {
  const { op } = cmd
  const a = actorOf(d, cmd.actor)
  const cap = capabilities[op]
  let t = d.music.find((x) => x.id === cmd.track)
  e.rule = d.permissions[cap] || 'Commande de simulation'
  e.permission = cap || 'simulation'
  e.validator = 'Aucune validation supplémentaire'
  if (t) {
    e.subject = t.title
    e.track = t.id
    e.from = statusNames[t.status]
    e.to = e.from
    if (t.status === 'pending') e.validator = d.roles[t.validator].label
  }
  if (cap === 'ai' || cap === 'me') {
    e.who = cap.toUpperCase() + ' · Simulation'
    e.role = 'Opérateur'
    fail(!cmd.actor, 'Réglage réservé au panneau de simulation.', 'denied')
  } else {
    fail(d.rules.linked, 'Collection musicale déconnectée.', 'denied')
    fail(a && cap && can(d, a, cap) && can(d, a, 'read'), 'Action non autorisée pour cet acteur.', 'denied')
    if (a.role === 'dj') fail(d.rules.desk, 'La régie est désactivée.', 'denied')
  }
  if (cmd.track) {
    fail(t, 'Morceau introuvable.')
    if (cmd.version != null && cmd.version !== t.revision)
      e.rule = `Révision attendue : ${cmd.version} · version courante : ${t.revision}. Aucune écriture.`
    fail(
      cmd.version == null || cmd.version === t.revision,
      'Conflit : la version du morceau a changé.',
      'conflict',
    )
  }
  if (op === 'rule') {
    const k = cmd.field
    const v = cmd.value
    fail(Object.hasOwn(d.rules, k), 'Règle inconnue.')
    if (k === 'limit')
      fail(Number.isInteger(v) && v >= 1 && v <= 10, 'La limite doit être comprise entre 1 et 10.')
    else if (k === 'validation')
      fail(['owner', 'organizer', 'auto'].includes(v), 'Circuit de validation invalide.')
    else fail(typeof v === 'boolean', 'Valeur de règle invalide.')
    const pretty = (x) =>
      typeof x === 'boolean'
        ? x
          ? 'Activé'
          : 'Désactivé'
        : k === 'validation'
          ? d.roles[x]?.label || 'Automatique'
          : String(x)
    e.subject = d.ruleLabels[k]
    e.from = pretty(d.rules[k])
    d.rules[k] = v
    e.to = pretty(v)
    e.label = e.subject + ' : ' + e.to
    e.rule =
      k === 'validation'
        ? 'Le nouveau circuit s’applique aux prochaines suggestions. Les décisions en attente restent manuelles.'
        : 'Recalcul immédiat, sans suppression rétroactive.'
    if (k === 'validation') {
      e.validator = reviewer(d)
      for (const item of d.music.filter((x) => x.status === 'pending')) {
        item.validator = v === 'auto' ? item.validator : v
        item.revision++
      }
    }
  } else if (op === 'actor' || op === 'permission') {
    const who = actorOf(d, cmd.target)
    fail(who, 'Acteur inconnu.')
    e.subject = who.name
    if (op === 'permission') {
      fail(d.roles[who.role].permissions.includes(cmd.key), 'Droit incompatible avec le rôle.')
      who.disabled = who.disabled.includes(cmd.key)
        ? who.disabled.filter((x) => x !== cmd.key)
        : [...who.disabled, cmd.key]
      e.label = d.permissions[cmd.key] + ' · ' + (can(d, who, cmd.key) ? 'autorisé' : 'suspendu')
      e.rule = 'Permission limitée à cette simulation.'
    } else {
      fail(clean(cmd.name) && d.organizations.some((x) => x.id === cmd.org), 'Nom ou organisation invalide.')
      who.name = clean(cmd.name, 48)
      who.org = cmd.org
      e.label = 'Profil actualisé · ' + who.name
    }
  } else if (op === 'preference') {
    d.preference = clean(cmd.value, 180)
    e.subject = 'Ambiance musicale'
    e.label = 'Préférences modifiées'
  } else if (op === 'moments') {
    const list = cmd.value
    fail(Array.isArray(list) && list.length > 0 && list.length <= 12, 'Prévoyez entre un et douze moments.')
    fail(
      list.every((m) => clean(m.name, 36) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(m.time)),
      'Indiquez un nom et une heure pour chaque moment.',
    )
    fail(
      new Set(list.map((m) => m.id)).size === list.length &&
        new Set(list.map((m) => fold(m.name))).size === list.length,
      'Deux moments sont identiques.',
      'conflict',
    )
    fail(
      d.music.every((s) => !s.moment || list.some((m) => m.id === s.moment)),
      'Un moment utilisé ne peut pas être supprimé.',
      'conflict',
    )
    d.moments = list.map((m) => ({ id: m.id, name: clean(m.name, 36), time: m.time }))
    e.subject = 'Conducteur'
    e.label = 'Moments actualisés · ' + list.length
    if (cmd.preference !== undefined) d.preference = clean(cmd.preference, 180)
  } else if (op === 'propose') {
    const title = clean(t?.title || cmd.title),
      artist = clean(t?.artist || cmd.artist)
    e.subject = title || 'Titre manquant'
    e.validator = reviewer(d)
    e.rule = `Suggestions ${d.rules.open ? 'ouvertes' : 'fermées'} · ${d.rules.limit} maximum par personne`
    fail(title && artist, 'Saisissez un titre et un artiste.')
    fail(d.rules.open, 'Les suggestions sont fermées.', 'denied')
    fail(usage(d, a.id) < d.rules.limit, 'Quota de suggestions atteint.', 'denied')
    fail(momentOf(d, cmd.moment), 'Choisissez un moment musical.')
    const found = d.music.find((s) => fold(s.title) === fold(title) && fold(s.artist) === fold(artist))
    if (!t && found?.status === 'catalog') t = found
    fail(t || d.rules.free, 'Seuls les titres du répertoire sont autorisés.', 'denied')
    fail(!t || t.status === 'catalog', 'Ce morceau a déjà été proposé.', 'conflict')
    fail(!found || found === t, 'Ce morceau a déjà été proposé.', 'conflict')
    if (!t) {
      fail(!cmd.id || !d.music.some((x) => x.id === cmd.id), 'Identifiant déjà utilisé.', 'conflict')
      t = {
        id: cmd.id || crypto.randomUUID(),
        title,
        artist,
        revision: 0,
        note: '',
        duration: cmd.duration ?? 180,
        cover: 0,
      }
      d.music.unshift(t)
    }
    fail(Number.isInteger(t.duration) && t.duration > 0 && t.duration < 7200, 'Durée non valide.')
    t.author = a.id
    t.submitted = e.at
    t.validator = d.rules.validation
    t.status = t.validator === 'auto' ? 'approved' : 'pending'
    mark(d, t, cmd.moment)
    e.track = t.id
    e.from = 'Nouvelle suggestion'
    e.label = t.status === 'approved' ? 'Proposition validée automatiquement' : 'Morceau proposé'
  } else {
    fail(t && (t.status !== 'catalog' || op === 'edit'), 'Choisissez une proposition.')
    if (op !== 'edit')
      fail(
        visibleMusic(d, a).some((x) => x.id === t.id),
        'Morceau non accessible à cet acteur.',
        'denied',
      )
    if (cap === 'review') {
      const reviewerRole =
        t.status === 'pending' ? t.validator : d.rules.validation === 'auto' ? 'owner' : d.rules.validation
      e.validator = d.roles[reviewerRole].label
      e.rule = 'Décision réservée à la perspective ' + e.validator
      fail(a.role === reviewerRole, 'Cette décision revient à un autre rôle.', 'denied')
    }
    switch (op) {
      case 'approve':
      case 'reject':
        fail(t.status === 'pending', 'Cette proposition a déjà été traitée.', 'conflict')
        t.status = op === 'approve' ? 'approved' : 'rejected'
        t.decidedBy = a.id
        t.reason = op === 'reject' ? clean(cmd.reason, 140) : ''
        if (op === 'approve') mark(d, t, t.moment)
        e.label = op === 'approve' ? 'Proposition validée' : 'Proposition refusée'
        break
      case 'reopen':
        fail(['approved', 'rejected'].includes(t.status), 'Décision non révisable.', 'conflict')
        t.status = 'pending'
        t.validator = a.role
        t.reason = ''
        delete t.decidedBy
        e.label = 'Renvoyé en validation'
        break
      case 'withdraw':
        fail(
          t.author === a.id && t.status === 'pending',
          'Seule votre suggestion en attente peut être annulée.',
          'denied',
        )
        t.status = 'withdrawn'
        e.label = 'Proposition annulée'
        break
      case 'assign':
        fail(momentOf(d, cmd.moment) && t.status !== 'played', 'Moment invalide ou morceau déjà diffusé.')
        mark(d, t, cmd.moment)
        e.label = 'Déplacé · ' + momentOf(d, t.moment).name
        break
      case 'move':
        fail(available(t), 'Classement réservé aux titres validés.')
        e.related = moveOne(d, t, cmd.direction)
        e.label = 'Ordre du conducteur modifié'
        break
      case 'prepare':
        e.rule = 'Une validation doit précéder la préparation.'
        fail(t.status === 'approved', 'Ce titre ne peut pas être préparé.', 'conflict')
        t.status = 'prepared'
        e.label = 'Morceau préparé'
        break
      case 'play':
        e.rule = d.rules.prepare
          ? 'Préparation obligatoire avant marquage.'
          : 'Validation nécessaire avant marquage.'
        fail(
          t.status === 'prepared' || (!d.rules.prepare && t.status === 'approved'),
          'La préparation est obligatoire.',
          'denied',
        )
        t.status = 'played'
        e.label = 'Marqué diffusé · simulation'
        break
      case 'note':
        fail(available(t), 'Une validation est nécessaire.')
        t.note = clean(cmd.value, 160)
        e.label = 'Note de régie modifiée'
        break
      case 'edit':
        fail(clean(cmd.title) && clean(cmd.artist), 'Saisissez un titre et un artiste.')
        fail(
          !d.music.some(
            (s) => s.id !== t.id && fold(s.title) === fold(cmd.title) && fold(s.artist) === fold(cmd.artist),
          ),
          'Un autre titre est identique.',
          'conflict',
        )
        t.title = clean(cmd.title)
        t.artist = clean(cmd.artist)
        e.label = 'Fiche musicale corrigée'
        e.subject = t.title
        break
      default:
        fail(false, 'Action inconnue.')
    }
  }
  if (t) {
    t.revision++
    e.to = statusNames[t.status]
    e.moment = momentOf(d, t.moment)?.name
    e.version = t.revision
  }
}
// Record both arriving and disappearing references (e.g. a review withdrawn from the DJ).
function affected(before, after, e, cmd) {
  const targets = new Set()
  for (const actor of after.actors) {
    const old = actorOf(before, actor.id)
    const relevant = e.track
      ? [before, after].some((d) => visibleMusic(d, actorOf(d, actor.id)).some((s) => s.id === e.track))
      : cmd.op === 'permission'
        ? cmd.target === actor.id
        : cmd.op === 'rule' && ['open', 'limit', 'free'].includes(cmd.field)
          ? actor.role === 'guest'
          : cmd.op === 'rule' && ['prepare', 'desk'].includes(cmd.field)
            ? actor.role === 'dj'
            : can(before, old, 'read') || can(after, actor, 'read')
    if (relevant && (cmd.op !== 'note' || actor.role === 'dj')) targets.add(after.roles[actor.role].label)
  }
  if (cmd.op === 'edit') targets.add('Collection musicale')
  if (!targets.size) targets.add('Journal uniquement')
  return [...targets]
}
export function transition(s, cmd) {
  const current = s.data,
    actor = actorOf(current, cmd.actor)
  const e = {
    id: s.log.length + 1,
    at: cmd.at || new Date().toISOString(),
    who: actor?.name || 'Simulation',
    role: actor ? current.roles[actor.role].label : 'Opérateur',
    actor: actor?.id,
    op: cmd.op,
    subject: 'Simulation',
    label: opNames[cmd.op] || 'Action',
    result: 'ok',
    rule: '',
    permission: '',
    validator: 'Aucune',
    views: [],
  }
  const log = [...s.log, e]
  if (cmd.op === 'undo' || cmd.op === 'redo') {
    const back = cmd.op === 'undo',
      source = back ? 'past' : 'future',
      dest = back ? 'future' : 'past'
    const entry = s[source].at(-1)
    if (!entry) return s
    Object.assign(e, {
      track: entry.event.track,
      related: entry.event.related,
      subject: entry.event.subject,
      label: (back ? 'Annulation' : 'Rétablissement') + ' · ' + entry.event.label,
      rule: 'Restauration de l’état n° ' + entry.event.id,
      permission: 'simulation',
      views: entry.event.views,
      from: back ? entry.event.to : entry.event.from,
      to: back ? entry.event.from : entry.event.to,
    })
    return {
      ...s,
      data: entry.data,
      log,
      [source]: s[source].slice(0, -1),
      [dest]: [...s[dest], { data: current, event: entry.event }],
    }
  }
  const draft = structuredClone(current)
  try {
    change(draft, cmd, e)
    e.views = affected(current, draft, e, cmd)
  } catch (error) {
    e.result = error.result || 'error'
    e.label = error.message
    e.views = ['Journal uniquement']
    return { ...s, log }
  }
  return { ...s, data: draft, log, past: [...s.past, { data: current, event: e }].slice(-60), future: [] }
}
