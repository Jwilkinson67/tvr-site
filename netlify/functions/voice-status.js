/**
 * TVR Voice Status — Netlify Function
 * <Dial> action callback from voice-screen.js, fired after the forwarded
 * call ends. Sends the caller an SMS — thank-you if answered, missed-call
 * if not. Also notifies the owner on missed calls.
 *
 * Env vars: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER,
 *           OWNER_CELL_NUMBER
 */

const twilio = require("twilio");
const { rawBody, verifyTwilioRequest } = require("./lib/twilio-webhook");

const MISSED = new Set(["no-answer", "busy", "failed", "canceled"]);

exports.handler = async (event) => {
  const body = rawBody(event);
  if (!verifyTwilioRequest(event, body)) {
    return { statusCode: 403, body: "Forbidden" };
  }

  const params = new URLSearchParams(body);
  const dialStatus = params.get("DialCallStatus");
  const caller = params.get("From");
  const missed = MISSED.has(dialStatus);

  const callerName = params.get("CallerName") || "";
  const city  = params.get("FromCity")  || params.get("CallerCity")  || "";
  const state = params.get("FromState") || params.get("CallerState") || "";
  const location = [city, state].filter(Boolean).join(", ");
  const identity = [callerName, location].filter(Boolean).join(" — ");
  const ownerNotice = identity
    ? `TVR missed call from ${caller} (${identity})`
    : `TVR missed call from ${caller}`;

  if (caller) {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    const message = missed
      ? "Sorry we missed your call! This is Tennessee Valley Rentals. Feel free to text us here with any questions, or reserve your trailer online in under 2 minutes at rentwithTVR.com!"
      : "Thanks for calling Tennessee Valley Rentals! Let us know if you have any questions or book online anytime at rentwithtvr.com.";
    const tasks = [
      client.messages.create({
        from: process.env.TWILIO_PHONE_NUMBER,
        to: caller,
        body: message,
      }).catch(e => console.error("Post-call SMS failed:", e)),
    ];
    if (missed && process.env.OWNER_CELL_NUMBER) {
      tasks.push(
        client.messages.create({
          from: process.env.TWILIO_PHONE_NUMBER,
          to: process.env.OWNER_CELL_NUMBER,
          body: ownerNotice,
        }).catch(e => console.error("Owner missed-call notify failed:", e))
      );
    }
    await Promise.all(tasks);
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "text/xml" },
    body: `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`,
  };
};
