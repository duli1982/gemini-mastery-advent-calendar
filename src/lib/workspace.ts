import { adventIds } from '../content/adventIds';
import { workflows } from '../content/workflows';
import { starts } from '../content/starts';
export const workspaceKey = 'smarter-work:workspace:organisation:v1';
export interface Collection {
  id: string;
  name: string;
  items: string[];
}
export interface Workspace {
  pinnedWorkflows: string[];
  usedWorkflows: string[];
  usedStarts: string[];
  recentWorkflows: string[];
  collections: Collection[];
}
export const emptyWorkspace = (): Workspace => ({
  pinnedWorkflows: [],
  usedWorkflows: [],
  usedStarts: [],
  recentWorkflows: [],
  collections: [],
});
const workflowIds = new Set(workflows.map((w) => w.id));
export function validItem(id: unknown): id is string {
  return (
    typeof id === 'string' &&
    ((id.startsWith('workflow:') && workflowIds.has(id.slice(9))) ||
      /^activity:(business|guided)-(0[1-9]|1[0-9]|2[0-4])$/.test(id) ||
      (id.startsWith('advent:') && adventIds.includes(id.slice(7))) ||
      /^template:template-[a-zA-Z0-9-]+$/.test(id))
  );
}
export function validateWorkspace(data: unknown): Workspace {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw Error('Invalid workspace organisation data.');
  const d = data as Record<string, unknown>;
  const ids = (key: string) => {
    const a = d[key];
    if (
      !Array.isArray(a) ||
      a.length > 50 ||
      a.some((x) => typeof x !== 'string' || !workflowIds.has(x)) ||
      new Set(a).size !== a.length
    )
      throw Error('Invalid workflow references in workspace.');
    return [...a] as string[];
  };
  if (!Array.isArray(d.collections) || d.collections.length > 30)
    throw Error('Invalid collections in workspace.');
  // Older saves and backups have no quick-template marks.
  const usedStarts = d.usedStarts === undefined ? [] : d.usedStarts;
  if (
    !Array.isArray(usedStarts) ||
    usedStarts.some((id) => !starts.some((s) => s.id === id)) ||
    new Set(usedStarts).size !== usedStarts.length
  )
    throw Error('Invalid quick templates in workspace.');
  const names = new Set<string>(),
    keys = new Set<string>();
  const collections = d.collections.map((c) => {
    if (
      !c ||
      typeof c !== 'object' ||
      !/^collection-[a-zA-Z0-9-]+$/.test(c.id) ||
      keys.has(c.id) ||
      typeof c.name !== 'string' ||
      !c.name.trim() ||
      c.name.length > 80 ||
      names.has(c.name.trim().toLowerCase()) ||
      !Array.isArray(c.items) ||
      c.items.length > 200 ||
      c.items.some((x: unknown) => !validItem(x)) ||
      new Set(c.items).size !== c.items.length
    )
      throw Error('Invalid or duplicate collection.');
    keys.add(c.id);
    names.add(c.name.trim().toLowerCase());
    return { id: c.id, name: c.name.trim(), items: [...c.items] } as Collection;
  });
  return {
    pinnedWorkflows: ids('pinnedWorkflows'),
    usedWorkflows: ids('usedWorkflows'),
    usedStarts: [...usedStarts],
    recentWorkflows: ids('recentWorkflows').slice(0, 10),
    collections,
  };
}
export function readWorkspace(storage: Pick<Storage, 'getItem'>) {
  const raw = storage.getItem(workspaceKey);
  return raw ? validateWorkspace(JSON.parse(raw)) : emptyWorkspace();
}
export function writeWorkspace(storage: Pick<Storage, 'setItem'>, data: Workspace) {
  storage.setItem(workspaceKey, JSON.stringify(validateWorkspace(data)));
}
export function mergeWorkspace(a: Workspace, b: Workspace): Workspace {
  const collections = a.collections.map((c) => ({ ...c, items: [...c.items] }));
  for (const c of b.collections) {
    const old = collections.find((x) => x.id === c.id || x.name.toLowerCase() === c.name.toLowerCase());
    if (old) old.items = [...new Set([...old.items, ...c.items])];
    else collections.push({ ...c, items: [...c.items] });
  }
  return validateWorkspace({
    pinnedWorkflows: [...new Set([...a.pinnedWorkflows, ...b.pinnedWorkflows])],
    usedWorkflows: [...new Set([...a.usedWorkflows, ...b.usedWorkflows])],
    usedStarts: [...new Set([...a.usedStarts, ...b.usedStarts])],
    recentWorkflows: [...new Set([...a.recentWorkflows, ...b.recentWorkflows])].slice(0, 10),
    collections,
  });
}
