export const SPINEDEV_WHATSAPP_NUMBER = '573232649788';

function getWhatsAppUrl(message: string, language: 'es' | 'en', projectMessages: string[]) {
  if (projectMessages.length > 0) {
    const introduction = language === 'en'
      ? 'Here are the details I shared with the project assistant:'
      : 'Estos son los detalles que compartí con el asistente de proyectos:';
    message += `\n\n${introduction}\n${projectMessages.map(detail => `• ${detail}`).join('\n')}`;
  }

  return `https://wa.me/${SPINEDEV_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getBookingWhatsAppUrl(language: 'es' | 'en' = 'es', projectMessages: string[] = []) {
  const message = language === 'en'
    ? "Hi SpineDev! I'd like to schedule a free 30-minute consultation to discuss my project."
    : '¡Hola, SpineDev! Me gustaría agendar una consulta gratuita de 30 minutos para conversar sobre mi proyecto.';

  return getWhatsAppUrl(message, language, projectMessages);
}

export function getProjectWhatsAppUrl(language: 'es' | 'en', projectMessages: string[] = []) {
  const message = language === 'en'
    ? "Hi SpineDev! I'd like to talk to your team about my project."
    : '¡Hola, SpineDev! Me gustaría conversar con su equipo sobre mi proyecto.';

  return getWhatsAppUrl(message, language, projectMessages);
}
