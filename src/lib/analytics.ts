import type { MistakeFind } from '../types';

export interface GrowthBarItem {
  name: string;
  count: number;
}

export interface DashboardAnalytics {
  byTopic: GrowthBarItem[];
  byPlatform: GrowthBarItem[];
  totalFinds: number;
  totalReviews: number;
  masteredCount: number;
}

/**
 * Computes "Where you're growing" bar chart breakdowns by topic and by coding platform.
 */
export function computeDashboardAnalytics(finds: MistakeFind[]): DashboardAnalytics {
  const topicCounts = new Map<string, number>();
  const platformCounts = new Map<string, number>();

  for (const item of finds) {
    topicCounts.set(item.topic, (topicCounts.get(item.topic) ?? 0) + 1);
    platformCounts.set(item.platform, (platformCounts.get(item.platform) ?? 0) + 1);
  }

  const byTopic = Array.from(topicCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const byPlatform = Array.from(platformCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return {
    byTopic,
    byPlatform,
    totalFinds: finds.length,
    totalReviews: finds.reduce((sum, f) => sum + (f.reviewsDone || 0), 0),
    masteredCount: finds.filter((f) => f.status === 'mastered').length,
  };
}
