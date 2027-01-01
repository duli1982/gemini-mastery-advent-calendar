import { useLayoutEffect, useState } from 'react';
import { allActivities } from '../content';
import { starts } from '../content/starts';
import { workflows } from '../content/workflows';
import { automationRecipes } from '../content/automation';
import { advent2027 } from '../content/advent2027';
import { tasks } from '../content/work';
import { adventAvailable } from './advent';
import { isUnlocked, parseRoute, routeUrl, type Route } from './core';

export function usable(route: Route, now: Date, review: boolean) {
  if (route.door) return adventAvailable(route.door, now, review);
  if (route.day) return isUnlocked(route.day, now, review);
  return Boolean(route.start || route.task || route.workflow || route.recipe);
}

export function taskName(route: Route) {
  if (route.start) return starts.find((s) => s.id === route.start)?.title;
  if (route.task) return tasks.find((t) => t.id === route.task)?.title;
  if (route.workflow) return workflows.find((w) => w.id === route.workflow)?.title;
  if (route.recipe) return automationRecipes.find((r) => r.id === route.recipe)?.title;
  if (route.door) return advent2027.find((a) => a.day === route.door)?.title;
  return allActivities.find((a) => a.track === route.track && a.day === route.day)?.title;
}

const recentKey = 'smarter-work:recent:v1';
export function readRecent(now: Date, review: boolean) {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(recentKey) || '[]');
    if (!Array.isArray(values)) return [];
    return values
      .filter((v) => typeof v === 'string')
      .map(parseRoute)
      .filter((r) => usable(r, now, review))
      .slice(0, 6);
  } catch {
    return [];
  }
}

export function rememberRecent(route: Route, previous: Route[]) {
  const links = [route, ...previous.filter((r) => routeUrl(r) !== routeUrl(route))].slice(0, 6);
  localStorage.setItem(recentKey, JSON.stringify(links.map((r) => routeUrl(r).split('?')[1])));
}

export function clearRecent() {
  localStorage.removeItem(recentKey);
}

// Filter values belong to the current history entry. They never enter a workspace backup.
export function useListState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => history.state?.[key] ?? initial);
  useLayoutEffect(() => {
    if (history.state?.[key] !== value) history.replaceState({ ...history.state, [key]: value }, '');
  }, [key, value]);
  return [value, setValue] as const;
}

export function returnToList(route: Route, navigate: (r: Route, replace?: boolean) => void) {
  if (history.state?.fromList) history.back();
  else navigate(route, true);
}
