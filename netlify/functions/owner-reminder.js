/**
 * TVR Owner Reminder — Netlify Scheduled Function
 * Runs at 7pm ET daily. Texts the owner with tomorrow's pickups and returns
 * so the trailer can be staged and ready.
 *
 * Schedule set in netlify.toml:
 *   [functions."owner-reminder"]
 *     schedule = "0 0 * * *"   (midnight UTC = 7pm ET)
 */

const twilio = require("twilio");
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

function fmt(dateStr) {
  if (!dateStr) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

exports.handler = async () => {
  const sid   = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from  = process.env.TWILIO_PHONE_NUMBER;
  const to    = process.env.OWNER_CELL_NUMBER;

  if (!sid || !token || !from || !to) {
    console.error("Missing Twilio env vars — owner reminder skipped");
    return { statusCode: 200 };
  }

  // Tomorrow in ET
  const tomorrowET = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );
  tomorrowET.setDate(tomorrowET.getDate() + 1);
  const tomorrow = tomorrowET.toLocaleDateString("en-CA"); // YYYY-MM-DD

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, trailer_name, trailer_id, customer_name, customer_phone, pickup, dropoff, pickup_time, dropoff_time")
    .eq("status", "approved")
    .or(`pickup.eq.${tomorrow},dropoff.eq.${tomorrow}`);

  if (error) {
    console.error("Supabase query failed:", error);
    return { statusCode: 500 };
  }

  const pickups = (bookings || []).filter(b => b.pickup === tomorrow);
  const returns = (bookings || []).filter(b => b.dropoff === tomorrow && b.pickup !== tomorrow);

  if (!pickups.length && !returns.length) {
    console.log("No activity tomorrow:", tomorrow);
    return { statusCode: 200 };
  }

  const lines = [`TVR — Schedule for ${fmt(tomorrow)}`, ``];

  if (pickups.length) {
    lines.push(`PICKUP${pickups.length > 1 ? "S" : ""}:`);
    for (const b of pickups) {
      const time = b.pickup_time ? ` at ${fmtTime(b.pickup_time)}` : "";
      const trailer = b.trailer_name || b.trailer_id || "trailer";
      lines.push(`  ${b.customer_name} — ${trailer}${time}`);
      if (b.customer_phone) lines.push(`  ${b.customer_phone}`);
    }
    lines.push(``);
  }

  if (returns.length) {
    lines.push(`RETURN${returns.length > 1 ? "S" : ""}:`);
    for (const b of returns) {
      const time = b.dropoff_time ? ` by ${fmtTime(b.dropoff_time)}` : "";
      const trailer = b.trailer_name || b.trailer_id || "trailer";
      lines.push(`  ${b.customer_name} — ${trailer}${time}`);
    }
    lines.push(``);
  }

  lines.push(`Reply STOP to unsubscribe.`);

  try {
    await twilio(sid, token).messages.create({
      from,
      to,
      body: lines.join("\n"),
    });
    console.log(`Owner reminder sent for ${tomorrow}: ${pickups.length} pickup(s), ${returns.length} return(s)`);
  } catch (e) {
    console.error("Owner reminder SMS failed:", e.message);
  }

  return { statusCode: 200 };
};

function fmtTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
