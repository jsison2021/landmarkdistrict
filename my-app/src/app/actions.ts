'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { sendLeasingInquiry, sendResidencesSignup } from '@/lib/email';
import { messageLooksRandom, nameLooksRandom, sentTooFast } from '@/lib/bot-signals';
import { checkTurnstile, type TurnstileResult } from '@/lib/turnstile';

type FormValues = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

// values hands back what the visitor typed, because React clears a form once its action finishes.
export type FormState = { status: 'idle' | 'success' | 'error'; message?: string; values?: FormValues };

const optional = (max: number, label: string) =>
  z.string().trim().max(max, `Please shorten your ${label} to ${max} characters or fewer.`).optional().transform((v) => v || undefined);

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Please add your name.').max(120, 'Please shorten your name to 120 characters or fewer.'),
  email: z.email('Please enter a valid email address.').max(200),
  phone: optional(40, 'phone number'),
  message: optional(5000, 'message'),
});

const residencesSchema = z.object({
  email: z.email('Please enter a valid email address.').max(200),
});

const field = (formData: FormData, key: string) => {
  const v = formData.get(key);
  return typeof v === 'string' ? v : undefined;
};

// Bots are told the form went through, so they have no reason to adapt. Nothing is emailed.
const SILENT_SUCCESS: FormState = { status: 'success' };
const CHECK_FAILED: FormState = {
  status: 'error',
  message: 'We couldn’t confirm you’re not a bot. Please try again, or give us a call.',
};

type BotCheck = { blocked: FormState } | { blocked: null; turnstile: TurnstileResult };

const fail = (message: string, values: FormValues): FormState => ({ status: 'error', message, values });

async function checkForBots(formData: FormData, form: string, values: FormValues): Promise<BotCheck> {
  if (field(formData, 'company_website')) {
    console.info(`Blocked ${form} submission: honeypot filled`);
    return { blocked: SILENT_SUCCESS };
  }
  if (sentTooFast(field(formData, 'form_elapsed_ms'))) {
    console.info(`Blocked ${form} submission: sent too fast or without the page's timer`);
    return { blocked: SILENT_SUCCESS };
  }
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim();
  const turnstile = await checkTurnstile(field(formData, 'cf-turnstile-response'), ip);
  if (turnstile === 'failed') {
    console.info(`Blocked ${form} submission: Turnstile check failed`);
    return { blocked: { ...CHECK_FAILED, values } };
  }
  return { blocked: null, turnstile };
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const values: FormValues = {
    name: field(formData, 'name'),
    email: field(formData, 'email'),
    phone: field(formData, 'phone'),
    message: field(formData, 'message'),
  };
  const bot = await checkForBots(formData, 'contact', values);
  if (bot.blocked) return bot.blocked;

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? 'Please check the form and try again.', values);
  }

  const { name, email, phone, message } = parsed.data;
  if (nameLooksRandom(name) || messageLooksRandom(message)) {
    console.info('Blocked contact submission: randomly generated name or message');
    return SILENT_SUCCESS;
  }

  try {
    await sendLeasingInquiry({ name, email, phone, message }, { confirmVisitor: bot.turnstile === 'passed' });
    return { status: 'success' };
  } catch (err) {
    console.error('Contact form failed', err);
    return fail('Something went wrong. Please try again, or give us a call.', values);
  }
}

export async function joinResidencesList(_prev: FormState, formData: FormData): Promise<FormState> {
  const values: FormValues = { email: field(formData, 'email') };
  const bot = await checkForBots(formData, 'residences', values);
  if (bot.blocked) return bot.blocked;

  const parsed = residencesSchema.safeParse(values);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? 'Please enter a valid email address.', values);
  }

  try {
    await sendResidencesSignup(parsed.data.email, { confirmVisitor: bot.turnstile === 'passed' });
    return { status: 'success' };
  } catch (err) {
    console.error('Residences form failed', err);
    return fail('Something went wrong. Please try again.', values);
  }
}
