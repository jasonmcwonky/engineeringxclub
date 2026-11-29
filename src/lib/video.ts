import { parseYouTubeId } from "./links";

export type VideoEmbed =
  | { kind: "iframe"; src: string; frameClass: string }
  | { kind: "file"; src: string };

export type VideoInfo = { label: string; embed: VideoEmbed | null };

const WIDE = "aspect-video w-full";
const FILE_RE = /\.(mp4|webm|ogv|mov|m4v)$/i;

function iframe(src: string, frameClass: string): VideoEmbed {
  return { kind: "iframe", src, frameClass };
}

/** Works out how to show a pasted video link. Unknown links still get a "Watch" button. */
export function getVideoInfo(raw: string): VideoInfo {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { label: "video", embed: null };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { label: "video", embed: null };

  const host = url.hostname.replace(/^(www|m|web|mobile)\./i, "").toLowerCase();

  const youtubeId = parseYouTubeId(raw);
  if (youtubeId) {
    return { label: "YouTube", embed: iframe(`https://www.youtube-nocookie.com/embed/${youtubeId}`, WIDE) };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = url.pathname.match(/\/(\d{5,})/);
    return { label: "Vimeo", embed: m ? iframe(`https://player.vimeo.com/video/${m[1]}`, WIDE) : null };
  }

  if (host === "tiktok.com") {
    const m = url.pathname.match(/\/video\/(\d+)/);
    return {
      label: "TikTok",
      embed: m ? iframe(`https://www.tiktok.com/embed/v2/${m[1]}`, "mx-auto h-[740px] w-full max-w-[325px]") : null,
    };
  }

  if (host === "instagram.com") {
    const m = url.pathname.match(/\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    const type = m?.[1] === "reels" ? "reel" : m?.[1];
    return {
      label: "Instagram",
      embed: m ? iframe(`https://www.instagram.com/${type}/${m[2]}/embed`, "mx-auto h-[720px] w-full max-w-[540px]") : null,
    };
  }

  if (host === "facebook.com") {
    const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false`;
    return { label: "Facebook", embed: url.pathname.length > 1 ? iframe(src, WIDE) : null };
  }

  if (host === "fb.watch") return { label: "Facebook", embed: null };

  if (FILE_RE.test(url.pathname)) return { label: host, embed: { kind: "file", src: url.href } };

  return { label: host, embed: null };
}