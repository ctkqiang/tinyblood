import { useEffect, useState } from "react";

export const REPO_OWNER = "ctkqiang";
export const REPO_NAME = "tinyblood";
export const FALLBACK_VERSION = "v0.1.0";
export const RELEASES_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`;
export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`;

export interface ReleaseInfo {
  tag: string;
  url: string;
  publishedAt: string | null;
  live: boolean;
}

interface GithubReleasePayload {
  tag_name?: string;
  html_url?: string;
  published_at?: string;
}

export function useLatestRelease(): ReleaseInfo {
  const [info, setInfo] = useState<ReleaseInfo>({
    tag: FALLBACK_VERSION,
    url: LATEST_RELEASE_URL,
    publishedAt: null,
    live: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`,
          {
            headers: { Accept: "application/vnd.github+json" },
            signal: controller.signal,
          }
        );
        if (!res.ok) return;
        const data = (await res.json()) as GithubReleasePayload;
        if (typeof data.tag_name === "string" && data.tag_name.trim().length > 0) {
          setInfo({
            tag: data.tag_name.trim(),
            url: typeof data.html_url === "string" ? data.html_url : LATEST_RELEASE_URL,
            publishedAt: typeof data.published_at === "string" ? data.published_at : null,
            live: true,
          });
        }
      } catch {
        return;
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  return info;
}
