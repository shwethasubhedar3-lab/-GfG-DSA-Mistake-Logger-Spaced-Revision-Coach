import type { Platform, SyncedSubmission } from '../types';

export interface PlatformSyncResponse {
  ok: boolean;
  submissions: SyncedSubmission[];
  note?: string;
  error?: string;
}

export interface PlatformDirectoryInfo {
  platform: Platform;
  supportsDirectApiSync: boolean;
  handlePlaceholder: string;
  profileUrlTemplate: (handle: string) => string;
  syncNote: string;
}

export const PLATFORM_DIRECTORY: PlatformDirectoryInfo[] = [
  {
    platform: 'Codeforces',
    supportsDirectApiSync: true,
    handlePlaceholder: 'e.g., tourist',
    profileUrlTemplate: (h) => `https://codeforces.com/profile/${encodeURIComponent(h)}`,
    syncNote: 'Direct live sync of recent non-AC submissions via Codeforces API.',
  },
  {
    platform: 'LeetCode',
    supportsDirectApiSync: true,
    handlePlaceholder: 'e.g., leetcoder_handle',
    profileUrlTemplate: (h) => `https://leetcode.com/u/${encodeURIComponent(h)}/`,
    syncNote: 'Direct live sync of recent non-AC public submissions via LeetCode.',
  },
  {
    platform: 'GfG',
    supportsDirectApiSync: false,
    handlePlaceholder: 'e.g., gfg_username',
    profileUrlTemplate: (h) => `https://www.geeksforgeeks.org/user/${encodeURIComponent(h)}/`,
    syncNote: 'Use the 1-Click Bookmarklet or paste any GfG problem URL to auto-save.',
  },
  {
    platform: 'HackerRank',
    supportsDirectApiSync: false,
    handlePlaceholder: 'e.g., hr_handle',
    profileUrlTemplate: (h) => `https://www.hackerrank.com/profile/${encodeURIComponent(h)}`,
    syncNote: 'Use the 1-Click Bookmarklet or paste any HackerRank problem URL to auto-save.',
  },
  {
    platform: 'CodeChef',
    supportsDirectApiSync: false,
    handlePlaceholder: 'e.g., chef_handle',
    profileUrlTemplate: (h) => `https://www.codechef.com/users/${encodeURIComponent(h)}`,
    syncNote: 'Use the 1-Click Bookmarklet or paste any CodeChef problem URL to auto-save.',
  },
  {
    platform: 'CodeStudio',
    supportsDirectApiSync: false,
    handlePlaceholder: 'e.g., ninjas_handle',
    profileUrlTemplate: (h) => `https://www.naukri.com/code360/profile/${encodeURIComponent(h)}`,
    syncNote: 'Use the 1-Click Bookmarklet or paste any Code360 URL to auto-save.',
  },
];

/** Fetches recent non-AC submissions for Codeforces or LeetCode via backend proxy. */
export async function syncPlatformSubmissions(
  platform: 'Codeforces' | 'LeetCode',
  handle: string
): Promise<PlatformSyncResponse> {
  try {
    const res = await fetch('/api/platform/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, handle: handle.trim() }),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      submissions?: SyncedSubmission[];
      note?: string;
      error?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        submissions: [],
        error: data.error || `Could not sync ${platform} submissions right now.`,
      };
    }

    return {
      ok: true,
      submissions: Array.isArray(data.submissions) ? data.submissions : [],
      note: data.note,
    };
  } catch {
    return {
      ok: false,
      submissions: [],
      error: `Network error while contacting ${platform}.`,
    };
  }
}

/** Auto-detects coding platform and clean problem title from a pasted URL. */
export function detectPlatformFromUrl(rawUrl: string): {
  platform: Platform | null;
  problemName: string | null;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { platform: null, problemName: null };

  let url: URL;
  try {
    url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { platform: null, problemName: null };
  }

  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);

  const humanizeSlug = (slug: string) =>
    slug
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();

  if (host.includes('leetcode.com')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 ? segments[idx + 1] : '';
    return {
      platform: 'LeetCode',
      problemName: slug ? humanizeSlug(slug) : null,
    };
  }

  if (host.includes('geeksforgeeks.org')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 ? segments[idx + 1] : segments[segments.length - 1] || '';
    const cleaned = slug.replace(/-\d+$/, '');
    return {
      platform: 'GfG',
      problemName: cleaned ? humanizeSlug(cleaned) : null,
    };
  }

  if (host.includes('codeforces.com')) {
    const problemIdx = segments.findIndex((s) => s === 'problem');
    if (problemIdx >= 0 && segments[problemIdx + 1]) {
      const code = segments.slice(problemIdx + 1, problemIdx + 3).join('');
      return {
        platform: 'Codeforces',
        problemName: code ? `Codeforces ${code.toUpperCase()}` : null,
      };
    }
    return { platform: 'Codeforces', problemName: null };
  }

  if (host.includes('hackerrank.com')) {
    const idx = segments.indexOf('challenges');
    const slug = idx >= 0 ? segments[idx + 1] : '';
    return {
      platform: 'HackerRank',
      problemName: slug ? humanizeSlug(slug) : null,
    };
  }

  if (host.includes('codechef.com')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 ? segments[idx + 1] : segments[segments.length - 1] || '';
    return {
      platform: 'CodeChef',
      problemName: slug ? slug.toUpperCase() : null,
    };
  }

  if (host.includes('naukri.com') || host.includes('codingninjas.com')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 ? segments[idx + 1] : '';
    const cleaned = slug.replace(/_\d+$/, '');
    return {
      platform: 'CodeStudio',
      problemName: cleaned ? humanizeSlug(cleaned) : null,
    };
  }

  return { platform: null, problemName: null };
}

/**
 * Generates a compact one-click bookmarklet that students can drag/paste into their browser
 * to capture the current problem title, URL, and selected code straight into MistakeQuest.
 */
export function buildBookmarkletCode(appOrigin: string): string {
  const safeOrigin = appOrigin.replace(/'/g, '');
  return `javascript:(function(){var h=location.hostname,p='Other';if(h.includes('leetcode'))p='LeetCode';else if(h.includes('geeksforgeeks'))p='GfG';else if(h.includes('codeforces'))p='Codeforces';else if(h.includes('hackerrank'))p='HackerRank';else if(h.includes('codechef'))p='CodeChef';else if(h.includes('naukri')||h.includes('codingninjas'))p='CodeStudio';var t=document.title.split('|')[0].split(' - ')[0].trim();var c=(window.getSelection?window.getSelection().toString():'').slice(0,1800);var q='?importPlatform='+encodeURIComponent(p)+'&importProblem='+encodeURIComponent(t)+'&importLink='+encodeURIComponent(location.href)+(c?'&importCode='+encodeURIComponent(c):'');location.href='${safeOrigin}/'+q;})();`;
}
