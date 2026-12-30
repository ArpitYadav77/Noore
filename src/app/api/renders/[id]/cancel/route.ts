import { cancelRender } from "@/lib/render/service";
import { getOwner, handle } from "@/lib/server/http";

export const POST = (_: Request, { params }: { params: Promise<{ id: string }> }) => handle(async () => Response.json(await cancelRender(await getOwner(), (await params).id)));
