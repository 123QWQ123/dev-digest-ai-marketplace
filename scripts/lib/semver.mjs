// The small semver subset this repository allows: X.Y.Z versions and ^, ~, = ranges.
export function parse(version) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version ?? '');
  return m ? m.slice(1).map(Number) : null;
}

export function compare(a, b) {
  const [x, y] = [parse(a), parse(b)];
  if (!x || !y) throw new Error(`Not a release version: ${x ? b : a}`);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

export function satisfies(version, range) {
  const m = /^([\^~=]?)(\d+\.\d+\.\d+)$/.exec(range ?? '');
  const v = parse(version);
  if (!m || !v) return false;
  const min = parse(m[2]);
  if (compare(version, m[2]) < 0) return false;
  if (m[1] === '^') {
    // For 0.x the leftmost non-zero part is the breaking one.
    const pivot = min.findIndex((n) => n > 0);
    return min.slice(0, (pivot === -1 ? 2 : pivot) + 1).every((n, i) => n === v[i]);
  }
  if (m[1] === '~') return v[0] === min[0] && v[1] === min[1];
  return compare(version, m[2]) === 0;
}
