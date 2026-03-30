import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const twilioStatusCallbackToken = Deno.env.get("TWILIO_STATUS_CALLBACK_TOKEN") ?? "";

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error("Supabase environment variables are not configured.");
}

function mapTwilioStatus(status: string | null | undefined) {
  switch ((status ?? "").toLowerCase()) {
    case "sent":
      return "sent";
    case "delivered":
      return "delivered";
    case "read":
      return "read";
    case "failed":
    case "undelivered":
    case "canceled":
      return "failed";
    case "accepted":
    case "scheduled":
    case "queued":
    default:
      return "queued";
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const url = new URL(request.url);
  if (
    twilioStatusCallbackToken &&
    url.searchParams.get("token") !== twilioStatusCallbackToken
  ) {
    return new Response("forbidden", { status: 403, headers: corsHeaders });
  }

  const bodyText = await request.text();
  const formData = new URLSearchParams(bodyText);
  const messageSid = formData.get("MessageSid");
  const messageStatus = formData.get("MessageStatus");
  const errorCode = formData.get("ErrorCode");
  const errorMessage = formData.get("ErrorMessage");

  if (!messageSid || !messageStatus) {
    return new Response("ignored", { status: 200, headers: corsHeaders });
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);
  const payload = {
    provider: "twilio_whatsapp",
    callback_status: messageStatus,
    error_code: errorCode,
    error_message: errorMessage,
  };

  const { error } = await adminClient.rpc("record_notification_status", {
    p_provider_message_id: messageSid,
    p_status: mapTwilioStatus(messageStatus),
    p_payload: payload,
  });

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response("ok", { status: 200, headers: corsHeaders });
});
