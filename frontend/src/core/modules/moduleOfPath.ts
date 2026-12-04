/** Module that owns the address (the longest matching path wins). */
export function moduleOfPath<T extends { path: string }>(modules: T[], pathname: string): T | undefined {
  return modules.filter((m) => pathname === m.path || pathname.startsWith(`${m.path}/`)).sort((a, b) => b.path.length - a.path.length)[0];
}
