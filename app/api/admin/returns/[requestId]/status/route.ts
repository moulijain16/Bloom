import { getOwnProfile } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import type { ReturnStatus } from "@/lib/supabase/database.types";

interface RouteContext {
  params: Promise<{ requestId: string }>;
}

const RETURN_STATUSES: readonly ReturnStatus[] = [
  "requested",
  "approved",
  "picked_up",
  "received",
  "refunded",
  "new_item_shipped",
  "completed",
];

export async function PATCH(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify admin return update.", authError);
    return Response.json(
      { error: "Unable to verify your sign-in." },
      { status: 500 }
    );
  }
  if (!user) {
    return Response.json({ error: "Please sign in." }, { status: 401 });
  }

  try {
    const profile = await getOwnProfile(user, supabase);
    if (profile?.role !== "admin") {
      return Response.json({ error: "Admin access is required." }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "The request is not valid JSON." },
        { status: 400 }
      );
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        { error: "Choose the next request status." },
        { status: 400 }
      );
    }

    const status = "status" in body ? body.status : undefined;
    if (
      typeof status !== "string" ||
      !RETURN_STATUSES.some((candidate) => candidate === status)
    ) {
      return Response.json(
        { error: "Choose the next request status." },
        { status: 400 }
      );
    }

    const { requestId } = await params;
    const { data, error } = await createServiceClient().rpc(
      "advance_return_request",
      {
        p_request_id: requestId,
        p_next_status: status,
        p_actor: user.id,
      }
    );
    if (error) {
      console.error("Unable to advance return request.", error);
      return Response.json(
        { error: "Unable to update the request status." },
        { status: 409 }
      );
    }

    return Response.json({ status: data });
  } catch (error) {
    console.error("Admin return update failed.", error);
    return Response.json(
      { error: "Unable to update the request status." },
      { status: 500 }
    );
  }
}
