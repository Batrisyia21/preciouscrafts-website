const EMAILJS_SERVICE_ID = 'service_9m5s79f';
const EMAILJS_TEMPLATE_ID = 'template_kdpzlia';
const EMAILJS_PUBLIC_KEY = 'AOqSe9zzDOjzW14CK';

export async function sendOrderEmail(params: Record<string, string>) {
  try {
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: params,
      }),
    });
  } catch (err) {
    console.warn('Order email could not be sent:', err);
  }
}
