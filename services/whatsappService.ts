
/**
 * WhatsApp Business API Utility
 * Ensures all numbers have +91 prefix for the Raipur context.
 */

export const formatIndianNumber = (phone: string): string => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If it's 10 digits, add +91
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  
  // If it starts with 91 and is 12 digits, add +
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned}`;
  }
  
  return phone; // Return as is if already formatted or invalid
};

export const sendWhatsAppMessage = async (phone: string, message: string) => {
  const formattedPhone = formatIndianNumber(phone);
  console.log(`[WhatsApp API] Sending to ${formattedPhone}: ${message}`);
  
  // In a real app, this would be an API call to Wati/Interakt
  // await axios.post(WHATSAPP_API_URL, { to: formattedPhone, body: message });
  
  return { success: true, target: formattedPhone };
};

export const generateWhatsAppLink = (phone: string, message: string): string => {
  const formattedPhone = formatIndianNumber(phone).replace('+', '');
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
};
