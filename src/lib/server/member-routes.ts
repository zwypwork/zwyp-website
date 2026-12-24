import "server-only";

type Handler = (request: Request) => Promise<Response>;

/** Several member routes under one folder: POST /api/shop/{action}. */
export function routes(actions: Record<string, Handler>) {
  return async (request: Request, { params }: { params: Promise<{ action: string }> }) => {
    const { action } = await params;
    if (!Object.hasOwn(actions, action)) return Response.json({ error: "Not found." }, { status: 404 });
    return actions[action](request);
  };
}
