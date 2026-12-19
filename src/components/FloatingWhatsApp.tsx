import React from 'react';
import { MessageCircle } from 'lucide-react';
import { sanitizeWhatsAppNumber } from '../utils/shopLogic';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
}

/**
 * High-contrast labelled floating WhatsApp button with >=48px target.
 */
export function FloatingWhatsApp({ whatsappNumber }: FloatingWhatsAppProps) {
  const cleanNumber = sanitizeWhatsAppNumber(whatsappNumber);
  if (!cleanNumber) return null;

  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    'Hello PreciousCrafts! I would like to ask about your handmade gifts.',
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with PreciousCrafts on WhatsApp"
      className="fixed bottom-4 right-4 z-30 min-h-[52px] px-5 py-3 rounded-full bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold text-base shadow-lg inline-flex items-center gap-2.5 transition-colors"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}
