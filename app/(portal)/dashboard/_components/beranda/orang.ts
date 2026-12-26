export const inisial = (n: string) => n.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');

export function warnaOrang(n: string) {
  const h = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return { background: `hsl(${h} 70% 92%)`, color: `hsl(${h} 55% 32%)` };
}
