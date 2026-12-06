import { tools, type Tool } from "../tools/catalog";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Active tools only — a "coming soon" tool must never be featured. */
const activeTools = tools.filter((tool) => tool.status === "active" && tool.href);

/**
 * Picks the most-used active tool. With no history, rotates deterministically
 * by day so the home screen still changes without motion or random flicker.
 */
export function selectFeaturedTool(
  counts: Record<string, number>,
  lastUsedAt: Record<string, number> = {},
  now = Date.now()
): Tool {
  if (activeTools.length === 0) return tools[0];

  const ranked = [...activeTools].sort((a, b) => {
    const countDifference = (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0);
    if (countDifference !== 0) return countDifference;
    return (lastUsedAt[b.slug] ?? 0) - (lastUsedAt[a.slug] ?? 0);
  });

  if ((counts[ranked[0].slug] ?? 0) > 0) return ranked[0];
  const dayIndex = Math.floor(now / DAY_MS) % activeTools.length;
  return activeTools[dayIndex];
}

export function isPersonalPick(tool: Tool, counts: Record<string, number>): boolean {
  return (counts[tool.slug] ?? 0) > 0;
}
