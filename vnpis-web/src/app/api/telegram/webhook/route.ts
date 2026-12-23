import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const GAS_WEBHOOK_URL =
  process.env.VNPIS_GAS_WEBHOOK_URL ||
  'https://script.google.com/macros/s/AKfycbxyVhsburqiAcGzr85SlKGuytY9vhAX0SnORxXxJouTwcPVzy824hEVPkvgeoOkZZ-i/exec';

/**
 * Telegram Webhook Relay -> Google Apps Script
 * Telegram rejects GAS's HTTP 302 Found redirect on doPost; this endpoint
 * forwards the exact payload to GAS (following redirects) and returns HTTP 200 OK.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    if (!rawBody) {
      return NextResponse.json({ ok: true });
    }

    await fetch(GAS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: rawBody,
      redirect: 'follow',
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[Telegram Webhook Relay] Error:', err);
    // Always return 200 to Telegram so it doesn't stall the update queue
    return NextResponse.json({ ok: true });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'vnpis-telegram-webhook-relay' });
}
