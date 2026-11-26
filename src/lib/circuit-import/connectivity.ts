/** Shared ideal-conductor connectivity; resistors/capacitors never merge nodes. */
export function conductorConnectivity(nodes: readonly string[], edges: readonly (readonly [string, string])[]) {
  const parent = new Map(nodes.map(n => [n, n]));
  const find = (n: string): string => {
    if (!parent.has(n)) throw new Error("UNKNOWN_NODE");
    let root = n;
    while (parent.get(root) !== root) root = parent.get(root)!;
    let current = n;
    while (parent.get(current) !== current) {
      const next = parent.get(current)!;
      parent.set(current, root);
      current = next;
    }
    return root;
  };
  for (const [a, b] of edges) parent.set(find(a), find(b));
  return find;
}
