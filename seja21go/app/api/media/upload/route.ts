import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { isAdmin } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const isSiteAsset = pathname.startsWith("site/");
        const isConsultantAsset = pathname.startsWith("consultants/");
        if (!isSiteAsset && !isConsultantAsset) throw new Error("Caminho de upload inválido.");
        if (isSiteAsset && !await isAdmin(user as any)) throw new Error("Somente administradores podem enviar arquivos do site.");
        return {
          allowedContentTypes: [
            "image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml",
            "video/mp4", "video/webm", "video/quicktime"
          ],
          maximumSizeInBytes: 50 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: user.id,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Falha ao autorizar o envio." },
      { status: 400 }
    );
  }
}
