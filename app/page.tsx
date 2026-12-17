import { Suspense } from "react";
import { Gate } from "@/components/Gate";
import { PREVIEW_QUERY_ENABLED } from "@/lib/config";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<div className="stage" />}>
      <PreviewGate searchParams={searchParams} />
    </Suspense>
  );
}

async function PreviewGate({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string | string[] }>;
}) {
  const params = await searchParams;
  const value = Array.isArray(params.preview) ? params.preview[0] : params.preview;
  const preview = PREVIEW_QUERY_ENABLED && value === "1";
  return <Gate preview={preview} />;
}
