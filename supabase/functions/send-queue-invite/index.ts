import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

type QueueInvitePayload = {
  bookingId?: string;
};

type TemplateVariables = Record<string, string>;

const ELIGIBLE_STATUSES = ["confirmed", "invite_ready"] as const;
const TWILIO_API_BASE = "https://api.twilio.com/2010-04-01";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const twilioAccountSid = Deno.env.get("TWILIO_ACCOUNT_SID") ?? "";
const twilioAuthToken = Deno.env.get("TWILIO_AUTH_TOKEN") ?? "";
const twilioWhatsappFrom = Deno.env.get("TWILIO_WHATSAPP_FROM") ?? "";
const twilioStatusCallbackUrl = Deno.env.get("TWILIO_STATUS_CALLBACK_URL") ?? "";

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  throw new Error("Supabase environment variables are not configured.");
}

if (!twilioAccountSid || !twilioAuthToken || !twilioWhatsappFrom) {
  throw new Error("Twilio environment variables are not configured.");
}

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeWhatsappAddress(value: string) {
  return value.startsWith("whatsapp:") ? value : `whatsapp:${value}`;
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

function formatSlotTime(slotStart: string, timezone: string | null | undefined) {
  const formatter = new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone ?? "UTC",
  });

  return formatter.format(new Date(slotStart));
}

function renderTemplate(template: string, variables: TemplateVariables) {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, rawKey) => {
    const key = String(rawKey);
    return variables[key] ?? "";
  }).replace(/\s{2,}/g, " ").trim();
}

function buildFallbackMessage(variables: TemplateVariables) {
  return `Здравствуйте, ${variables.customer_name}! В Ocean Carwash скоро подходит ваша очередь на ${variables.service_name}. ${variables.fasttrack_note}Мы будем готовы принять вас примерно в ${variables.slot_time}. Если вы уже выезжаете, просто ответьте на это сообщение.`
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function readProviderBody(response: Response) {
  const rawBody = await response.text();

  try {
    return JSON.parse(rawBody);
  } catch {
    return { raw: rawBody };
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = request.headers.get("Authorization") ?? "";
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse(401, { error: "Unauthorized" });
    }

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || !["operator", "admin"].includes(profile.role)) {
      return jsonResponse(403, { error: "Only operator or admin can send invites" });
    }

    const body = (await request.json()) as QueueInvitePayload;
    if (!body.bookingId) {
      return jsonResponse(400, { error: "bookingId is required" });
    }

    const { data: booking, error: bookingError } = await adminClient
      .from("bookings")
      .select(`
        id,
        customer_id,
        status,
        slot_start,
        fasttrack_enabled,
        fasttrack_surcharge,
        locations:location_id ( id, name, timezone ),
        services:service_id ( id, name ),
        vehicles:vehicle_id ( id, brand, model, plate_number ),
        profiles:customer_id ( id, full_name, phone, whatsapp_service_consent )
      `)
      .eq("id", body.bookingId)
      .single();

    if (bookingError || !booking) {
      return jsonResponse(404, { error: "Booking not found" });
    }

    if (!ELIGIBLE_STATUSES.includes(booking.status as (typeof ELIGIBLE_STATUSES)[number])) {
      return jsonResponse(409, {
        error: "Booking is not eligible for queue invite",
        status: booking.status,
      });
    }

    const customer = Array.isArray(booking.profiles)
      ? booking.profiles[0]
      : booking.profiles;

    const location = Array.isArray(booking.locations)
      ? booking.locations[0]
      : booking.locations;

    const service = Array.isArray(booking.services)
      ? booking.services[0]
      : booking.services;

    const vehicle = Array.isArray(booking.vehicles)
      ? booking.vehicles[0]
      : booking.vehicles;

    if (!customer?.phone) {
      return jsonResponse(409, { error: "Customer phone is missing" });
    }

    if (!customer?.whatsapp_service_consent) {
      return jsonResponse(409, {
        error: "Customer did not consent to WhatsApp service messages",
      });
    }

    const { data: templateRecord } = await adminClient
      .from("notification_templates")
      .select("body")
      .eq("template_key", "queue_invite_whatsapp")
      .eq("is_active", true)
      .maybeSingle();

    const variables: TemplateVariables = {
      customer_name: customer.full_name || "клиент",
      location_name: location?.name || "Ocean Carwash",
      service_name: service?.name || "мойку",
      slot_time: formatSlotTime(booking.slot_start, location?.timezone),
      vehicle_label: [vehicle?.brand, vehicle?.model, vehicle?.plate_number].filter(Boolean).join(" ").trim(),
      fasttrack_note: booking.fasttrack_enabled
        ? "По записи FastTrack у вас приоритетное обслуживание. "
        : "",
    };

    const messageBody = renderTemplate(
      templateRecord?.body || buildFallbackMessage(variables),
      variables,
    );

    const formData = new URLSearchParams({
      To: normalizeWhatsappAddress(customer.phone),
      From: normalizeWhatsappAddress(twilioWhatsappFrom),
      Body: messageBody,
    });

    if (twilioStatusCallbackUrl) {
      formData.set("StatusCallback", twilioStatusCallbackUrl);
    }

    const twilioResponse = await fetch(
      `${TWILIO_API_BASE}/Accounts/${twilioAccountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${twilioAccountSid}:${twilioAuthToken}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      },
    );

    const twilioBody = await readProviderBody(twilioResponse);

    const notificationStatus = mapTwilioStatus(
      typeof twilioBody?.status === "string" ? twilioBody.status : null,
    );

    const notificationPayload = {
      provider: "twilio_whatsapp",
      booking_id: booking.id,
      location_name: variables.location_name,
      service_name: variables.service_name,
      slot_time: variables.slot_time,
      fasttrack_enabled: booking.fasttrack_enabled,
      fasttrack_surcharge: booking.fasttrack_surcharge,
      message_body: messageBody,
      provider_response: twilioBody,
    };

    await adminClient.rpc("log_notification", {
      p_booking_id: booking.id,
      p_customer_id: booking.customer_id,
      p_template_key: "queue_invite_whatsapp",
      p_channel: "whatsapp",
      p_status: twilioResponse.ok ? notificationStatus : "failed",
      p_provider_message_id: typeof twilioBody?.sid === "string" ? twilioBody.sid : null,
      p_payload: notificationPayload,
      p_error_text: twilioResponse.ok
        ? null
        : typeof twilioBody?.message === "string"
        ? twilioBody.message
        : "Twilio request failed",
    });

    if (!twilioResponse.ok) {
      return jsonResponse(502, {
        error: "Failed to send WhatsApp invite",
        provider: twilioBody,
      });
    }

    const { error: statusUpdateError } = await adminClient.rpc("update_booking_status", {
      p_booking_id: booking.id,
      p_new_status: "invited",
      p_note: booking.fasttrack_enabled
        ? "FastTrack invite sent via direct Twilio WhatsApp"
        : "Queue invite sent via direct Twilio WhatsApp",
    });

    if (statusUpdateError) {
      return jsonResponse(500, {
        error: "Invite sent, but booking status update failed",
        provider_message_id: twilioBody?.sid ?? null,
      });
    }

    return jsonResponse(200, {
      ok: true,
      provider: "twilio_whatsapp",
      bookingId: booking.id,
      messageSid: twilioBody?.sid ?? null,
      messageStatus: twilioBody?.status ?? "queued",
      fasttrackEnabled: booking.fasttrack_enabled,
    });
  } catch (error) {
    return jsonResponse(500, {
      error: error instanceof Error ? error.message : "Unexpected error",
    });
  }
});
