import type { ServiceType } from '../../types/lead.types';
import { solutions } from './solutions.data';
import { faqs } from './faq';

type Language = 'es' | 'en';
type ProjectService = Exclude<ServiceType, 'other'>;
type BilingualText = Record<Language, string>;

export const PROJECT_CHAT_LIMIT = 3;

const serviceRules: Record<ProjectService, {
  solutionId: string;
  keywords: string[];
  question: BilingualText;
}> = {
  'ai': {
    solutionId: 'ai-solutions',
    keywords: ['ia', 'ai', 'inteligencia artificial', 'artificial intelligence', 'chatbot', 'chatbots', 'bot', 'asistente inteligente', 'ai assistant'],
    question: {
      es: '¿Qué tareas o consultas debería atender ese asistente?',
      en: 'What tasks or inquiries should that assistant handle?'
    }
  },
  'automation': {
    solutionId: 'automation-solutions',
    keywords: ['automatizacion', 'automatizar', 'automatico', 'tareas repetitivas', 'procesos manuales', 'automation', 'automate', 'manual tasks', 'workflow', 'workflows'],
    question: {
      es: '¿Qué proceso haces manualmente hoy y qué herramientas utilizas?',
      en: 'Which process do you handle manually today, and which tools do you use?'
    }
  },
  'integrations': {
    solutionId: 'integration-solutions',
    keywords: ['integracion', 'integraciones', 'integrar', 'conectar', 'sincronizar', 'api', 'apis', 'webhook', 'integration', 'integrations', 'integrate', 'connect', 'sync'],
    question: {
      es: '¿Qué sistemas o plataformas necesitas conectar?',
      en: 'Which systems or platforms do you need to connect?'
    }
  },
  'web-development': {
    solutionId: 'web-development-solutions',
    keywords: ['web', 'pagina', 'sitio web', 'tienda online', 'ecommerce', 'e commerce', 'landing', 'website', 'web development', 'online store'],
    question: {
      es: '¿Qué objetivo debe cumplir la web y qué funcionalidades necesitas?',
      en: 'What should the website accomplish, and which features do you need?'
    }
  },
  'business-software': {
    solutionId: 'enterprise-software',
    keywords: ['software empresarial', 'software a medida', 'sistema de gestion', 'facturacion', 'inventario', 'facturas', 'crm', 'erp', 'reservas', 'enterprise software', 'custom software', 'billing', 'inventory', 'invoices', 'bookings'],
    question: {
      es: '¿Qué áreas de tu empresa debería cubrir el sistema?',
      en: 'Which areas of your company should the system cover?'
    }
  },
  'mvp-saas': {
    solutionId: 'mvp-saas',
    keywords: ['mvp', 'mvps', 'saas', 'startup', 'producto digital', 'app movil', 'aplicacion movil', 'digital product', 'mobile app', 'prototype', 'prototipo'],
    question: {
      es: '¿Quién usaría tu producto y cuál sería su funcionalidad principal?',
      en: 'Who would use your product, and what would its main feature be?'
    }
  }
};

export const projectTopics = solutions.map(solution => solution.title);

function normalize(text: string) {
  return ` ${text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;
}

function matches(text: string, keywords: string[]) {
  return keywords.some(keyword => text.includes(` ${keyword} `));
}

function detectService(text: string): ProjectService | undefined {
  let bestService: ProjectService | undefined;
  let bestScore = 0;

  for (const [service, rule] of Object.entries(serviceRules)) {
    const score = rule.keywords.reduce((total, keyword) => (
      total + (text.includes(` ${keyword} `) ? keyword.split(' ').length : 0)
    ), 0);

    if (score > bestScore) {
      bestService = service as ProjectService;
      bestScore = score;
    }
  }

  return bestService;
}

const generalQuestions = [
  {
    keywords: ['precio', 'precios', 'costo', 'costos', 'cuanto cuesta', 'cotizacion', 'cotizar', 'presupuesto', 'price', 'pricing', 'cost', 'quote', 'budget', 'how much', 'cuanto demora', 'cuanto tarda', 'tiempo de entrega', 'how long', 'timeline'],
    answer: {
      es: 'El costo y el plazo dependen de las funcionalidades y el alcance. Ofrecemos una consulta inicial gratuita de 30 minutos para conocer el proyecto y preparar una propuesta.',
      en: 'The cost and timeline depend on the required features and scope. We offer a free 30-minute initial consultation to understand your project and prepare a proposal.'
    }
  },
  {
    keywords: ['agendar una cita', 'agendar cita', 'agendar una consulta', 'agendar una reunion', 'consultoria', 'contacto', 'contactarlos', 'numero de whatsapp', 'hablar con alguien', 'hablar con una persona', 'schedule a meeting', 'book a meeting', 'schedule a consultation', 'consultation', 'contact', 'speak to someone'],
    answer: {
      es: 'Puedes hablar directamente con nuestro equipo por WhatsApp y coordinar una consulta gratuita si lo deseas.',
      en: 'You can speak directly with our team on WhatsApp and arrange a free consultation if you wish.'
    }
  }
];

const faqRules = [
  { id: 'project-types', keywords: ['servicios', 'que hacen', 'que ofrecen', 'services', 'what do you do'] },
  { id: 'work-process', keywords: ['como trabajan', 'proceso de trabajo', 'metodologia', 'work process', 'how do you work'] },
  { id: 'after-delivery', keywords: ['mantenimiento', 'soporte', 'despues de la entrega', 'maintenance', 'support', 'after delivery'] },
  { id: 'existing-systems', keywords: ['sistema existente', 'software existente', 'existing system', 'existing software'] },
  { id: 'technologies', keywords: ['tecnologias', 'lenguajes', 'stack', 'technologies', 'frameworks'] },
  { id: 'international-clients', keywords: ['internacional', 'otro pais', 'international', 'other countries'] }
];

function getGeneralAnswer(text: string, language: Language) {
  const question = generalQuestions.find(item => matches(text, item.keywords));
  if (question) return question.answer[language];

  const faqRule = faqRules.find(item => matches(text, item.keywords));
  return faqs.find(faq => faq.id === faqRule?.id)?.answer[language];
}

export function getProjectReply(
  message: string,
  language: Language,
  messageCount: number,
  previousService?: ServiceType
) {
  const normalized = normalize(message);
  const service = previousService && previousService !== 'other'
    ? previousService
    : detectService(normalized) ?? previousService;
  const rule = service && service !== 'other' ? serviceRules[service] : undefined;
  const solution = solutions.find(item => item.id === rule?.solutionId);
  const introducedService = service && service !== previousService;
  const answer = getGeneralAnswer(normalized, language) ??
    (introducedService ? solution?.fullDescription[language] : undefined);

  let nextStep: string;
  if (messageCount >= PROJECT_CHAT_LIMIT) {
    nextStep = language === 'es'
      ? 'Gracias por compartir estos detalles. Nuestro equipo puede revisar tu proyecto contigo. Pulsa «Continuar por WhatsApp» para enviar lo que nos has contado.'
      : 'Thank you for sharing these details. Our team can review your project with you. Select “Continue on WhatsApp” to share what you have told us.';
  } else if (messageCount === 1 || introducedService) {
    nextStep = rule?.question[language] ?? (language === 'es'
      ? '¿Qué te gustaría crear o mejorar y para qué tipo de negocio o usuarios?'
      : 'What would you like to build or improve, and for which business or users?');
  } else {
    nextStep = language === 'es'
      ? 'Entendido. ¿Tienes un plazo aproximado o alguna otra necesidad que debamos tener en cuenta?'
      : 'Got it. Do you have a target timeline or any other requirements we should consider?';
  }

  return {
    service,
    content: answer ? `${answer}\n\n${nextStep}` : nextStep
  };
}
