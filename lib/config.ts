export const RELEASE_AT =
  process.env.NEXT_PUBLIC_RELEASE_AT ?? "2026-12-18T00:00:00+01:00";

/** Dev only. Prod sets this to false, which removes ?preview=1 and the Preview button. */
export const PREVIEW_QUERY_ENABLED = true;

export const releaseTime = () => new Date(RELEASE_AT).getTime();
