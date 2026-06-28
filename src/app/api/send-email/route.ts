import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend('re_inJgcZoC_oGrvgDwPf894iJCWzirvovHc');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, subject, html, from } = body;

    if (!to || !subject) {
      return NextResponse.json({ error: 'Missing required fields: to, subject' }, { status: 400 });
    }

    const { data, error } = await resend.emails.send({
      from: from || 'Earnest Insurance <onboarding@resend.dev>',
      to,
      subject,
      html: html || `<p>${subject}</p>`,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: (data as any)?.id }, { status: 200 });
  } catch (error: any) {
    console.error('Resend email error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to send email' }, { status: 500 });
  }
}