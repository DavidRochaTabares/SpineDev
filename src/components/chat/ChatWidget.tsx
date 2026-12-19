import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';
import type { ChatMessage, ConversationContext } from '../../types/lead.types';
import { demoTracking } from '../../services/demoTracking';
import { getProjectReply, projectTopics, PROJECT_CHAT_LIMIT } from '../../data/spinedev/projectAdvisor';
import LeadCaptureForm from './LeadCaptureForm';
import { getProjectWhatsAppUrl } from '../../utils/booking';

interface ChatWidgetProps {
  language?: 'es' | 'en';
}

export default function ChatWidget({ language: initialLanguage = 'es' }: ChatWidgetProps) {
  const [language, setLanguage] = useState<'es' | 'en'>(initialLanguage);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [context, setContext] = useState<ConversationContext>({
    visitedDemos: [],
    language,
    messageCount: 0
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const projectMessages = messages.filter(message => message.role === 'user').map(message => message.content);
  const hasReachedLimit = context.messageCount >= PROJECT_CHAT_LIMIT;

  // Leer idioma de localStorage y escuchar cambios
  useEffect(() => {
    const savedLang = localStorage.getItem('language') as 'es' | 'en' | null;
    if (savedLang === 'es' || savedLang === 'en') {
      setLanguage(savedLang);
      setContext(prev => ({ ...prev, language: savedLang }));
    }

    const handleLanguageChange = (e: CustomEvent<'es' | 'en'>) => {
      setLanguage(e.detail);
      setContext(prev => ({ ...prev, language: e.detail }));
    };

    window.addEventListener('languageChange', handleLanguageChange as EventListener);
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange as EventListener);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      const greeting: ChatMessage = {
        role: 'assistant',
        content: language === 'es' 
          ? '¡Hola! Soy el asistente de SpineDev. Cuéntame qué te gustaría construir o mejorar, o elige uno de nuestros servicios. Después de tres mensajes podrás continuar con el equipo por WhatsApp.'
          : 'Hi! I am SpineDev’s project assistant. Tell me what you would like to build or improve, or choose one of our services. After three messages, you can continue with our team on WhatsApp.',
        timestamp: Date.now()
      };
      setMessages(prev => prev.length <= 1 ? [greeting] : prev);

      // Load visited demos
      const visited = demoTracking.getVisited();
      setContext(prev => ({ ...prev, visitedDemos: visited }));
    }
  }, [isOpen, language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showLeadCapture, leadSubmitted]);

  const handleSend = (text = input) => {
    if (!text.trim() || hasReachedLimit) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: Date.now()
    };

    const newMessageCount = context.messageCount + 1;
    const reply = getProjectReply(userMessage.content, language, newMessageCount, context.detectedService);

    setMessages(prev => [
      ...prev,
      userMessage,
      { role: 'assistant', content: reply.content, timestamp: Date.now() }
    ]);
    setInput('');
    setContext(prev => ({
      ...prev,
      messageCount: newMessageCount,
      detectedService: reply.service,
      userRequest: prev.userRequest ?? userMessage.content,
      projectSummary: [...projectMessages, userMessage.content].join(' | ')
    }));
  };

  const handleLeadSubmit = () => {
    // El guardado lo hace LeadCaptureForm directamente
    setLeadSubmitted(true);
    setShowLeadCapture(false);
  };

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center gap-3"
          >
            <div className="relative">
              {/* Pulse animation ring */}
              <motion.div
                className="absolute inset-0 bg-primary-500 rounded-full"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.6, 0, 0.6]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              {/* Badge de notificación */}
              {!leadSubmitted && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center z-10 shadow-lg"
                >
                  1
                </motion.div>
              )}
              
              <button
                onClick={() => setIsOpen(true)}
                aria-label={language === 'es' ? 'Abrir asistente de proyectos' : 'Open project assistant'}
                className="relative w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-full shadow-lg hover:shadow-2xl transition-all flex items-center justify-center hover:scale-110"
              >
                <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-2 right-2 left-2 sm:bottom-6 sm:right-6 sm:left-auto sm:w-96 h-[calc(100vh-100px)] sm:h-[600px] max-h-[600px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600 to-blue-600 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold">SpineDev</h3>
                  <p className="text-white/80 text-xs">
                    {language === 'es' ? 'Asesor de Proyectos' : 'Project Advisor'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label={language === 'es' ? 'Cerrar asistente' : 'Close assistant'}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                </div>
              ))}

              {context.messageCount === 0 && (
                <div className="flex flex-wrap gap-2">
                  {projectTopics.map(topic => (
                    <button
                      key={topic.es}
                      type="button"
                      onClick={() => handleSend(topic[language])}
                      className="rounded-full border border-primary-200 dark:border-primary-700 px-3 py-1.5 text-xs font-medium text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/40 transition-colors"
                    >
                      {topic[language]}
                    </button>
                  ))}
                </div>
              )}

              {hasReachedLimit && !showLeadCapture && !leadSubmitted && (
                <button
                  type="button"
                  onClick={() => setShowLeadCapture(true)}
                  className="text-sm text-primary-700 dark:text-primary-300 hover:underline"
                >
                  {language === 'es' ? 'Prefiero dejar mis datos de contacto' : 'I prefer to share my contact details'}
                </button>
              )}

              {/* Lead Capture Form */}
              {showLeadCapture && !leadSubmitted && (
                <LeadCaptureForm
                  language={language}
                  context={context}
                  onSubmit={handleLeadSubmit}
                  onCancel={() => setShowLeadCapture(false)}
                />
              )}

              {/* Success Message */}
              {leadSubmitted && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                    {language === 'es' 
                      ? 'Perfecto. Hemos recibido tu información. Un especialista de SpineDev se pondrá en contacto contigo.'
                      : 'Perfect. We\'ve received your information. A SpineDev specialist will contact you.'}
                  </p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
              <a
                href={getProjectWhatsAppUrl(language, projectMessages)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-green-700 hover:bg-green-800 text-white rounded-lg transition-colors text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                {language === 'es' ? 'Continuar por WhatsApp' : 'Continue on WhatsApp'}
              </a>
            </div>

            {/* Input */}
            {!hasReachedLimit && (
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && handleSend()}
                    placeholder={language === 'es' ? 'Escribe tu mensaje...' : 'Type your message...'}
                    className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-base text-gray-900 dark:text-white"
                    maxLength={500}
                    aria-label={language === 'es' ? 'Mensaje' : 'Message'}
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim()}
                    aria-label={language === 'es' ? 'Enviar mensaje' : 'Send message'}
                    className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white p-2 rounded-lg transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}
