/** Builds a WhatsApp link, or null while no number has been added in the dashboard. */
export function whatsappLink(number: string, message: string) {
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

/** Turns "+234 803 123 4567" or "0803 123 4567" into the digits WhatsApp needs. */
export function whatsappDigits(typed: string) {
  const digits = typed.replace(/\D/g, "");
  return /^0\d{10}$/.test(digits) ? `234${digits.slice(1)}` : digits.replace(/^00/, "");
}
