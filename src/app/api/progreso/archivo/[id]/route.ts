import { currentUser } from "@/server/auth";
import { db } from "@/server/db";
import { historicalCode } from "@/lib/historical-code";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401, headers });
  const { id } = await params;
  const type = new URL(request.url).searchParams.get("tipo");
  if (!id || id.length > 100 || id.includes("\0") || (type !== "intento" && type !== "borrador")) {
    return new Response(null, { status: 400, headers });
  }
  const owner = { id, userId: user.id };
  const missing = () => new Response(null, { status: 404, headers });
  if (type === "intento") {
    const attempt = await db.submission.findFirst({
      where: { ...owner, diagnosticItemId: null, variant: { language: "python", version: { exercise: { published: false } } } },
      select: { code: true, files: true },
    });
    return attempt ? Response.json(historicalCode("python", attempt.code, attempt.files), { headers }) : missing();
  }

  // El archivo incluye ejercicios retirados y versiones anteriores, nunca el borrador actual.
  const currentVersion = {
    where: { published: true, variants: { some: { language: "python" } } },
    orderBy: { number: "desc" }, take: 1, select: { id: true },
  } as const;
  const draft = await db.draft.findFirst({
    where: { ...owner, variant: { language: "python" } },
    select: {
      code: true, files: true,
      variant: { select: {
        versionId: true,
        version: { select: { exercise: { select: { published: true, versions: currentVersion } } } },
      } },
    },
  });
  if (!draft) return missing();
  const { exercise } = draft.variant.version;
  if (exercise.published && exercise.versions[0]?.id === draft.variant.versionId) return missing();
  return Response.json(historicalCode("python", draft.code, draft.files), { headers });
}
