import { api } from './api';

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const EMAILJS_TIMEOUT_MS = 10000;

function getEmailJsConfig() {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  return {
    serviceId: String(env.VITE_EMAILJS_SERVICE_ID || '').trim(),
    templateId: String(env.VITE_EMAILJS_TEMPLATE_ID || '').trim(),
    publicKey: String(env.VITE_EMAILJS_PUBLIC_KEY || '').trim(),
  };
}

/**
 * Sends a newly registered member's login credentials via EmailJS.
 * Expects EmailJS template variables: {{to_name}}, {{to_email}}, {{password}}.
 */
export async function sendMemberCredentialsEmail({ toName, toEmail, password }) {
  const { serviceId, templateId, publicKey } = getEmailJsConfig();
  if (!serviceId || !templateId || !publicKey) {
    return { success: false, error: 'EmailJS environment variables are not configured.' };
  }

  const trimmedName = String(toName || '').trim();
  const trimmedEmail = String(toEmail || '').trim();
  if (!trimmedName || !trimmedEmail || !password) {
    return { success: false, error: 'Missing member name, email, or password.' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), EMAILJS_TIMEOUT_MS);

  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_name: trimmedName,
          to_email: trimmedEmail,
          password,
        },
      }),
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = (await response.text().catch(() => '')).trim();
      return {
        success: false,
        error: errorText || `Email service returned status ${response.status}.`,
      };
    }

    return { success: true };
  } catch (err) {
    clearTimeout(timeoutId);
    return {
      success: false,
      error:
        err?.name === 'AbortError'
          ? 'Email service timed out.'
          : 'Unable to reach the email service.',
    };
  }
}

/**
 * Creates a member through the existing API and, only on success, sends login credentials via EmailJS.
 */
export async function registerMemberWithCredentialEmail(formData, { onStageChange } = {}) {
  onStageChange?.('Registering...');
  const memberRes = await api.createMember(formData);

  if (!memberRes.success) {
    return {
      memberCreated: false,
      emailSent: false,
      error: memberRes.error || 'Could not register the member.',
    };
  }

  onStageChange?.('Sending Email...');
  const member = memberRes.data || {};
  const toName = member.fullName || member.name || formData.fullName.trim();
  const toEmail = member.email || formData.email.trim();

  const emailRes = await sendMemberCredentialsEmail({
    toName,
    toEmail,
    password: formData.password,
  });

  return {
    memberCreated: true,
    member,
    emailSent: emailRes.success,
    emailError: emailRes.error || '',
  };
}
