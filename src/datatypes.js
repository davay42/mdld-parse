/**
 * mdld-datatypes.js — XSD datatype registry.
 *
 * One table of the built-in datatypes the engine understands, each with a
 * lexical-space test (is this string a valid lexical form?), an optional
 * cast (lexical → native JS value for POJO extraction), and optional
 * numeric coercion. `checkLiterals()` runs the standalone ill-typed-literal
 * sweep; `castLiteral()`/`toNumber()` in evaluate.js consume the same table,
 * so validation, extraction, and comparison share one source of truth.
 *
 * Datatypes not in the table are skipped — we can only assert ill-typedness
 * where we know the lexical grammar. Coverage is deliberately the types the
 * engine already casts/compares, plus trivially-checkable binary forms.
 */

const XSD = 'http://www.w3.org/2001/XMLSchema#'

// ─── lexical grammars ─────────────────────────────────────────────────────────

const INT_LEX = /^[+-]?\d+$/
const DEC_LEX = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/
// float/double: decimal mantissa with optional exponent, or the specials
const FLOAT_LEX = /^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[+-]?INF|NaN)$/
const BOOL_LEX = /^(?:true|false|1|0)$/
const HEX_LEX = /^(?:[0-9a-fA-F]{2})*$/
const B64_LEX = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

const TZ_PART = String.raw`(?:Z|[+-]\d{2}:\d{2})`
const DATE_RE = /^(-?\d{4,})-(\d{2})-(\d{2})$/
const TIME_RE = /^(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/
const DATETIME_RE = /^(-?\d{4,})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/
const GYEAR_RE = /^(-?\d{4,})(Z|[+-]\d{2}:\d{2})?$/
const GYEARMON_RE = /^(-?\d{4,})-(\d{2})(Z|[+-]\d{2}:\d{2})?$/
const GMON_RE = /^--(\d{2})(Z|[+-]\d{2}:\d{2})?$/
const GMONTHDAY_RE = /^--(\d{2})-(\d{2})(Z|[+-]\d{2}:\d{2})?$/
const GDAY_RE = /^---(\d{2})(Z|[+-]\d{2}:\d{2})?$/

// ─── component validators ─────────────────────────────────────────────────────

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0

function validDateParts(y, m, d) {
  if (y === 0 || m < 1 || m > 12 || d < 1) return false
  const dim = m === 2 && isLeap(y) ? 29 : DAYS_IN_MONTH[m - 1]
  return d <= dim
}

function validMonthDay(m, d) {
  if (m < 1 || m > 12 || d < 1) return false
  const dim = m === 2 ? 29 : DAYS_IN_MONTH[m - 1] // gMonthDay has no year — Feb 29 is in the value space
  return d <= dim
}

function validTimeParts(h, m, s, tz) {
  if (h > 23 || m > 59 || s > 59) return false
  if (tz === undefined) return true
  if (tz === 'Z') return true
  const t = /^([+-])(\d{2}):(\d{2})$/.exec(tz)
  if (!t) return false
  const th = +t[2], tm = +t[3]
  return th <= 14 && tm <= 59 && (th < 14 || tm === 0)
}

// ─── casts ────────────────────────────────────────────────────────────────────

const numericCast = v => {
  const n = Number(v)
  return Number.isNaN(n) ? v : n
}

const floatCast = v => {
  if (v === 'INF' || v === '+INF') return Infinity
  if (v === '-INF') return -Infinity
  if (v === 'NaN') return NaN
  return numericCast(v)
}

const boolCast = v => v === 'true' || v === '1'

const dateCast = v => {
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? v : d
}

// ─── definition helpers ───────────────────────────────────────────────────────

/** Integer family: lexical digits + optional sign, bounded value space via BigInt. */
const intDef = (min, max) => ({
  test: v => {
    if (!INT_LEX.test(v)) return false
    if (min === null) return true
    const n = BigInt(v)
    return n >= min && n <= max
  },
  cast: numericCast,
  reason: v => (INT_LEX.test(v) ? 'out of range' : 'invalid lexical form'),
})

/** date: regex captures feed the component validators. */
const dateDef = re => ({
  test: v => {
    const m = re.exec(v)
    return !!m && validDateParts(+m[1], +m[2], +m[3])
  },
  cast: dateCast,
})

// ─── the registry ─────────────────────────────────────────────────────────────

/** @type {Object<string, {test: Function, cast?: Function, reason?: string}>} */
export const DATATYPES = {}

function def(local, d) { DATATYPES[XSD + local] = d }

// integer family — bounds are BigInt so 64-bit ranges stay exact
def('integer', intDef(null, null))
def('int', intDef(-2147483648n, 2147483647n))
def('long', intDef(-9223372036854775808n, 9223372036854775807n))
def('short', intDef(-32768n, 32767n))
def('byte', intDef(-128n, 127n))
def('nonNegativeInteger', intDef(0n, null))
def('positiveInteger', intDef(1n, null))
def('nonPositiveInteger', intDef(null, 0n))
def('negativeInteger', intDef(null, -1n))
def('unsignedLong', intDef(0n, 18446744073709551615n))
def('unsignedInt', intDef(0n, 4294967295n))
def('unsignedShort', intDef(0n, 65535n))
def('unsignedByte', intDef(0n, 255n))

def('decimal', { test: v => DEC_LEX.test(v), cast: numericCast })
def('float', { test: v => FLOAT_LEX.test(v), cast: floatCast })
def('double', { test: v => FLOAT_LEX.test(v), cast: floatCast })
def('boolean', { test: v => BOOL_LEX.test(v), cast: boolCast })

def('date', dateDef(DATE_RE))
def('time', {
  test: v => {
    const m = TIME_RE.exec(v)
    return !!m && validTimeParts(+m[1], +m[2], +m[3], m[4])
  },
  cast: dateCast,
})
def('dateTime', {
  test: v => {
    const m = DATETIME_RE.exec(v)
    return !!m && validDateParts(+m[1], +m[2], +m[3]) && validTimeParts(+m[4], +m[5], +m[6], m[7])
  },
  cast: dateCast,
})
def('dateTimeStamp', {
  test: v => {
    const m = DATETIME_RE.exec(v)
    return !!m && m[7] !== undefined && validDateParts(+m[1], +m[2], +m[3]) && validTimeParts(+m[4], +m[5], +m[6], m[7])
  },
  cast: dateCast,
})
def('gYear', {
  test: v => { const m = GYEAR_RE.exec(v); return !!m && +m[1] !== 0 },
  cast: dateCast,
})
def('gYearMonth', {
  test: v => {
    const m = GYEARMON_RE.exec(v)
    return !!m && +m[1] !== 0 && +m[2] >= 1 && +m[2] <= 12
  },
  cast: dateCast,
})
def('gMonth', {
  test: v => { const m = GMON_RE.exec(v); return !!m && +m[1] >= 1 && +m[1] <= 12 },
  cast: dateCast,
})
def('gMonthDay', {
  test: v => { const m = GMONTHDAY_RE.exec(v); return !!m && validMonthDay(+m[1], +m[2]) },
  cast: dateCast,
})
def('gDay', {
  test: v => { const m = GDAY_RE.exec(v); return !!m && +m[1] >= 1 && +m[1] <= 31 },
  cast: dateCast,
})
def('duration', {
  test: v => /^-?P(?:(?:\d+(?:\.\d+)?)Y)?(?:(?:\d+(?:\.\d+)?)M)?(?:(?:\d+(?:\.\d+)?)D)?(?:T(?:(?:\d+(?:\.\d+)?)H)?(?:(?:\d+(?:\.\d+)?)M)?(?:(?:\d+(?:\.\d+)?)S)?)?$/.test(v) && /\d/.test(v.slice(v.startsWith('-') ? 2 : 1)),
})
def('dayTimeDuration', {
  test: v => /^-?P(?:(?:\d+(?:\.\d+)?)D)?(?:T(?:(?:\d+(?:\.\d+)?)H)?(?:(?:\d+(?:\.\d+)?)M)?(?:(?:\d+(?:\.\d+)?)S)?)?$/.test(v) && /\d/.test(v.slice(v.startsWith('-') ? 2 : 1)),
})
def('yearMonthDuration', {
  test: v => /^-?P(?:(?:\d+(?:\.\d+)?)Y)?(?:(?:\d+(?:\.\d+)?)M)?$/.test(v) && /\d/.test(v.slice(v.startsWith('-') ? 2 : 1)),
})
def('hexBinary', { test: v => HEX_LEX.test(v) })
def('base64Binary', { test: v => B64_LEX.test(v) })

// ─── the sweep ────────────────────────────────────────────────────────────────

/**
 * Scan quads for ill-typed literals — `^^datatype` values whose lexical form
 * cannot map to the declared datatype's value space (RDF 1.1 Concepts §5.1).
 * Only registry datatypes are checked; everything else passes through.
 *
 * @param {Iterable} quads - quad objects with .subject/.predicate/.object terms
 * @returns {Array<{subject: string, predicate: string, value: string, datatype: string, reason: string}>}
 */
export function checkLiterals(quads) {
  const bad = []
  for (const q of quads) {
    const o = q.object
    if (o?.termType !== 'Literal' || !o.datatype) continue
    const d = DATATYPES[o.datatype.value]
    if (!d || d.test(o.value)) continue
    bad.push({
      subject: q.subject?.value ?? null,
      predicate: q.predicate?.value ?? null,
      value: o.value,
      datatype: o.datatype.value,
      reason: typeof d.reason === 'function' ? d.reason(o.value) : (d.reason || 'invalid lexical form'),
    })
  }
  return bad
}
