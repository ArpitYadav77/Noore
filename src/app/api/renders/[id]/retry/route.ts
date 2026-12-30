import { retryRender } from "@/lib/render/service";
import { getOwner, handle } from "@/lib/server/http";

export const POST = (_: Request, { params }: { params: Promise<{ id: string }> }) => handle(async () => Response.json(await retryRender(await getOwner(), (await params).id), { status: 202 }));
