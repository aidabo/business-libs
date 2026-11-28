/**
 * Shared News broadcast rendition rules.
 *
 * The editor and public reader have different responsibilities, but they must
 * agree on which artifact names are broadcast renditions. Keep the naming and
 * fallback decision here so a new variant cannot be adopted in one surface and
 * silently ignored in the other.
 */

export type NewsBroadcastArtifact = {
  kind?: unknown;
  name?: unknown;
  storageUrl?: unknown;
  metadata?: Record<string, unknown> | null;
  /**
   * Phone-sized 1080x1920 sibling of the resolved landscape rendition — a CANDIDATE only.
   * Core never sets `portraitVideoUrl`: the caller that publishes (apps/host `loadAudio`)
   * decides, and only it sets `portraitVideoUrl` on the entry it serves.
   */
  portraitCandidateUrl?: string;
  /**
   * Where the candidate came from: "artifact" = a published artifact listed in the same
   * news-read job as the selected landscape file; "derived" = built from the selected lipsync
   * URL by name (plan 4.1), not known to exist — the caller must check it before publishing.
   */
  portraitCandidateSource?: PortraitCandidateSource;
};

export type PortraitCandidateSource = "artifact" | "derived";

export type NewsBroadcastSelection = {
  post_id: string;
  item_key?: string | null;
  name?: string | null;
  storage_url?: string | null;
  rendition?: string | null;
};

export type BroadcastRendition =
  | "news-panel-static"
  | "photo-slideshow-static"
  | "photo-slideshow-lipsync";

const text = (value: unknown) => String(value ?? "").trim();

export function broadcastRenditionOf(itemKey: string, name: string): BroadcastRendition | null {
  if (name === `${itemKey}-avatar.mp4`) return "news-panel-static";
  if (name === `${itemKey}-photo-avatar.mp4`) return "photo-slideshow-static";
  const prefix = `${itemKey}-photo-avatar-lipsync-`;
  const suffix = ".mp4";
  const jobId = name.startsWith(prefix) && name.endsWith(suffix)
    ? name.slice(prefix.length, -suffix.length)
    : "";
  return /^[a-f0-9]{24}$/i.test(jobId) ? "photo-slideshow-lipsync" : null;
}

export function isBroadcastArtifact(itemKey: string, artifact: NewsBroadcastArtifact): boolean {
  const name = text(artifact.name);
  if (broadcastRenditionOf(itemKey, name)) return true;
  const assetKind = text(artifact.metadata?.asset_kind).toLowerCase();
  return assetKind === "avatar" || assetKind === "avatar-slideshow";
}

export function broadcastCandidatesOf(
  itemKey: string,
  artifacts: NewsBroadcastArtifact[] | null | undefined,
): NewsBroadcastArtifact[] {
  return (Array.isArray(artifacts) ? artifacts : []).filter((artifact) =>
    artifact && artifact.kind === "video" && isBroadcastArtifact(itemKey, artifact),
  );
}

/**
 * The portrait (1080x1920) sibling name of a landscape photo broadcast:
 * `<key>-photo-avatar.mp4` -> `<key>-photo-avatar-portrait.mp4` and
 * `<key>-photo-avatar-lipsync-<jobId>.mp4` -> `<key>-photo-avatar-portrait-lipsync-<jobId>.mp4`.
 * The news-panel `<key>-avatar.mp4` has no portrait sibling (null). One rule for desk and reader.
 */
export function portraitSiblingName(itemKey: string, name: string): string | null {
  const rendition = broadcastRenditionOf(itemKey, name);
  if (rendition === "photo-slideshow-static") return `${itemKey}-photo-avatar-portrait.mp4`;
  if (rendition === "photo-slideshow-lipsync") {
    return `${itemKey}-photo-avatar-portrait-lipsync-${name.slice(`${itemKey}-photo-avatar-lipsync-`.length)}`;
  }
  return null;
}

/**
 * Same substitution on the selected storage URL: only the last path segment changes (same job
 * folder). The segment must be exactly the selected (validated) name, so nothing is decoded; a
 * query/fragment (e.g. a signature for the landscape file) is cut first and not copied.
 */
function portraitSiblingUrl(itemKey: string, name: string, storageUrl: string): string | null {
  const sibling = portraitSiblingName(itemKey, name);
  if (!sibling) return null;
  const cut = storageUrl.search(/[?#]/);
  const path = cut < 0 ? storageUrl : storageUrl.slice(0, cut);
  const slash = path.lastIndexOf("/");
  if (slash < 0 || path.slice(slash + 1) !== name) return null;
  return `${path.slice(0, slash + 1)}${sibling}`;
}

/** Portrait sibling candidate for an explicit selection (plan 4.1). `artifacts` is ONE job's artifacts. */
function selectedPortraitCandidate(
  itemKey: string,
  selection: NewsBroadcastSelection,
  artifacts: NewsBroadcastArtifact[],
): { url: string; source: PortraitCandidateSource } | null {
  const name = text(selection.name);
  const storageUrl = text(selection.storage_url);
  const rendition = broadcastRenditionOf(itemKey, name);
  // Lipsync outputs live in the apply job, which readers never see: derive the sibling from the
  // selected URL. Core stays synchronous and does no network I/O, so this is "derived": the
  // publishing caller (apps/host loadAudio) checks it exists before it becomes portraitVideoUrl.
  if (rendition === "photo-slideshow-lipsync") {
    const url = portraitSiblingUrl(itemKey, name, storageUrl);
    return url ? { url, source: "derived" } : null;
  }
  if (rendition !== "photo-slideshow-static") return null;
  // Static photo broadcast: only from the same news-read job that holds the selected artifact.
  // The worker always writes the portrait sibling as `adoption: "draft"` (like the landscape one);
  // adopting the landscape file adopts its sibling, so draft is intentionally not filtered here.
  const ownsSelection = artifacts.some((artifact) =>
    artifact && artifact.kind === "video" && text(artifact.name) === name && text(artifact.storageUrl) === storageUrl,
  );
  if (!ownsSelection) return null;
  const sibling = portraitSiblingName(itemKey, name);
  const portrait = artifacts.find((artifact) =>
    artifact && artifact.kind === "video" && text(artifact.name) === sibling && Boolean(text(artifact.storageUrl)),
  );
  return portrait ? { url: text(portrait.storageUrl), source: "artifact" } : null;
}

/** Resolve the public rendition: explicit Post selection first, legacy avatar fallback second. */
export function resolveBroadcastArtifact(
  itemKey: string,
  postId: string | null | undefined,
  artifacts: NewsBroadcastArtifact[] | null | undefined,
  selections: NewsBroadcastSelection[] | null | undefined,
): NewsBroadcastArtifact | null {
  const selected = (Array.isArray(selections) ? selections : []).find((selection) =>
    selection.post_id === postId &&
    selection.rendition !== "legacy-default" &&
    Boolean(text(selection.storage_url)),
  );
  if (selected) {
    const portrait = selectedPortraitCandidate(itemKey, selected, Array.isArray(artifacts) ? artifacts : []);
    return {
      kind: "video",
      name: selected.name || selected.item_key || itemKey,
      storageUrl: selected.storage_url,
      metadata: {selected: true, adoption: "selected", rendition: selected.rendition || null},
      ...(portrait ? {portraitCandidateUrl: portrait.url, portraitCandidateSource: portrait.source} : {}),
    };
  }

  return broadcastCandidatesOf(itemKey, artifacts).find((artifact) =>
    text(artifact.name) === `${itemKey}-avatar.mp4` &&
    text(artifact.metadata?.adoption).toLowerCase() !== "draft" &&
    Boolean(text(artifact.storageUrl)),
  ) || null;
}
