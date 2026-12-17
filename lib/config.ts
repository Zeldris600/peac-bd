export const RELEASE_AT =
  process.env.NEXT_PUBLIC_RELEASE_AT ?? "2026-12-18T00:00:00+01:00";

/** Prod keeps this false so the countdown cannot be skipped. */
export const PREVIEW_QUERY_ENABLED = false;

export const releaseTime = () => new Date(RELEASE_AT).getTime();
