import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const EMAIL_PATTERN = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]{2,}$/;
const LIMITS = { name: 100, email: 254, message: 5000 } as const;

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('Request body must be valid JSON.', 400);
  }

  if (typeof body !== 'object' || body === null) {
    return fail('Request body must be a JSON object.', 400);
  }

  const data = body as Record<string, unknown>;
  // Collapse line breaks so the name is safe to use in the subject line.
  const name = clean(data.name).replace(/[\r\n]+/g, ' ');
  const email = clean(data.email);
  const message = clean(data.message);

  if (!name || !email || !message) {
    return fail('Name, email, and message are required.', 400);
  }
  if (
    name.length > LIMITS.name ||
    email.length > LIMITS.email ||
    message.length > LIMITS.message
  ) {
    return fail('One or more fields are too long.', 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return fail('Please enter a valid email address.', 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set.');
    return fail('The contact service is not configured.', 500);
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: 'Portfolio Dispatch <onboarding@resend.dev>',
      to: 'bhuvaneshd48@gmail.com',
      replyTo: email,
      subject: `Portfolio Inquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    // The SDK reports API failures in the result instead of throwing.
    if (error) {
      console.error('[contact] Resend error:', error);
      return fail('Your message could not be sent. Please try again later.', 500);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[contact] Unexpected error:', error);
    return fail('Your message could not be sent. Please try again later.', 500);
  }
}