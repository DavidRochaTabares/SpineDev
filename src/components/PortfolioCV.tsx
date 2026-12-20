import { motion, AnimatePresence, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Smartphone, Play, Github, X, Image as ImageIcon, Globe, ChevronLeft, ChevronRight, Car, Plane } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

// ============================================================
// CONFIGURACIÓN DE PROYECTOS
// ============================================================

interface Project {
  id: string;
  name: string;
  subtitle: {
    es: string;
    en: string;
  };
  description: {
    es: string;
    en: string;
  };
  icon: typeof Smartphone | typeof Globe;
  screenshots: (string | null)[];
  screenshotLayout?: 'landscape';
  screenshotLabels?: { es: string; en: string }[];
  screenshotNote?: { es: string; en: string };
  videoUrl: string | null;
  githubUrl?: string;
  liveUrl?: string;
  technologies: string[];
  features: string[] | { es: string[]; en: string[] };
}

const PROJECTS: Project[] = [
  {
    id: 'georeport',
    name: 'GeoReport',
    subtitle: {
      es: 'Android Mobile Application',
      en: 'Android Mobile Application'
    },
    description: {
      es: 'Aplicación Android para reportar incidencias urbanas con geolocalización, evidencia fotográfica, CRUD y funcionamiento offline-first con sincronización con servicios remotos.',
      en: 'Android application for reporting urban incidents with geolocation, photographic evidence, CRUD and offline-first functionality with remote services synchronization.'
    },
    icon: Smartphone,
    screenshots: [
      '/SS%201.jpeg',
      '/SS%202.jpeg',
      '/SS%203.jpeg',
      '/SS%204.jpeg',
    ],
    videoUrl: '/VIDEO%20DEMO.mp4',
    githubUrl: 'https://github.com/DavidRochaTabares/GeoReport-Mobile',
    technologies: [
      'Kotlin',
      'Jetpack Compose',
      'Firebase Auth',
      'Firestore',
      'Room',
      'CameraX',
      'OpenStreetMap',
      'Supabase Storage',
      'WorkManager',
      'MVVM',
    ],
    features: [
      'Authentication',
      'CRUD',
      'Offline-first',
      'Camera',
      'Maps',
      'Sync',
    ],
  },
  {
    id: 'central-automotriz',
    name: 'IA Central Automotriz',
    subtitle: {
      es: 'Portal web y sistema de gestión de taller',
      en: 'Website & Workshop Management System',
    },
    description: {
      es: 'Solución integral para un taller automotriz que conecta un portal público de repuestos, servicios y agendamiento de citas con un sistema administrativo para gestionar la operación, desde la recepción de vehículos y las órdenes de trabajo hasta inventario, cotizaciones, ventas y reportes.',
      en: 'An integrated solution for an automotive workshop that connects a public parts, services and appointment portal with an administration system for vehicle intake, work orders, inventory, quotes, sales and reporting.',
    },
    icon: Car,
    screenshots: [
      '/projects/central-portal.webp',
      '/projects/central-booking.webp',
      '/projects/central-dashboard.webp',
      '/projects/central-work-orders.webp',
    ],
    screenshotLayout: 'landscape',
    screenshotLabels: [
      { es: 'Portal web', en: 'Public website' },
      { es: 'Agendamiento de citas', en: 'Appointment booking' },
      { es: 'Panel administrativo', en: 'Administration dashboard' },
      { es: 'Órdenes de trabajo', en: 'Work orders' },
    ],
    screenshotNote: {
      es: 'Capturas y video de la aplicación en un entorno de demostración con datos de ejemplo.',
      en: 'Application screenshots and video from a demonstration environment with sample data.',
    },
    videoUrl: '/projects/central-demo.mp4',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Framer Motion'],
    features: {
      es: ['Catálogo de repuestos', 'Agenda de citas', 'Órdenes de trabajo', 'CRM de clientes y vehículos', 'Inventario', 'Gestión financiera', 'PWA', 'Control de acceso por roles'],
      en: ['Parts catalogue', 'Appointment booking', 'Work orders', 'Customer and vehicle CRM', 'Inventory', 'Financial management', 'PWA', 'Role-based access'],
    },
  },
  {
    id: 'facturacion-aires',
    name: 'Facturación Aires',
    subtitle: {
      es: 'Plataforma de gestión para una agencia de viajes',
      en: 'Travel Agency Management Platform',
    },
    description: {
      es: 'Plataforma para Aires y Destinos que centraliza la gestión de vuelos, hoteles, transporte, préstamos y otros servicios. Incluye administración de empresas y proveedores, control de costos y valores a cobrar, movimientos bancarios, reportes y un portal de solicitudes para clientes.',
      en: 'A platform for Aires y Destinos that centralizes flights, hotels, transportation, loans and other services. It includes company and supplier management, cost and billing tracking, bank movements, reporting and a client request portal.',
    },
    icon: Plane,
    screenshots: [
      '/projects/aires-dashboard.webp',
      '/projects/aires-reports.webp',
    ],
    screenshotLayout: 'landscape',
    screenshotLabels: [
      { es: 'Dashboard de operaciones', en: 'Operations dashboard' },
      { es: 'Reportes de servicios', en: 'Service reports' },
    ],
    screenshotNote: {
      es: 'Capturas y video de la aplicación en un entorno de demostración con datos de ejemplo.',
      en: 'Application screenshots and video from a demonstration environment with sample data.',
    },
    videoUrl: '/projects/aires-demo.mp4',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Recharts'],
    features: {
      es: ['Gestión de servicios', 'Facturación y costos', 'Reportes PDF y Excel', 'Movimientos bancarios', 'Portal de clientes', 'Gestión documental', 'PWA'],
      en: ['Service management', 'Billing and costs', 'PDF and Excel reports', 'Bank movements', 'Client portal', 'Document management', 'PWA'],
    },
  },
];

// ============================================================

export function ProjectPortfolio({ variant = 'personal' }: { variant?: 'personal' | 'company' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const { t, language } = useTranslation();
  const heading = variant === 'company' ? t.spinedev.portfolio : t.cvPortfolio;
  const [currentProjectIndex, setCurrentProjectIndex] = useState(0);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [selectedScreenshotIndex, setSelectedScreenshotIndex] = useState<number | null>(null);
  const screenshotDialogRef = useRef<HTMLDialogElement>(null);
  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const screenshotTouchStart = useRef<{ x: number; y: number } | null>(null);

  const currentProject = PROJECTS[currentProjectIndex];
  const landscapeScreenshots = currentProject.screenshotLayout === 'landscape';
  const hasVideoDemo = Boolean(currentProject.videoUrl && currentProject.screenshots.length > 0);
  const currentFeatures = Array.isArray(currentProject.features)
    ? currentProject.features
    : currentProject.features[language];
  const gallery = currentProject.screenshots.flatMap((src, index) => src ? [{
    src,
    index,
    label: currentProject.screenshotLabels?.[index]?.[language] ?? `${currentProject.name} — ${index + 1}`,
  }] : []);
  const screenshotPosition = gallery.findIndex((image) => image.index === selectedScreenshotIndex);
  const selectedScreenshot = gallery[screenshotPosition];
  const isScreenshotModalOpen = screenshotPosition !== -1;
  const isVideoModalOpen = selectedVideoUrl !== null;

  useEffect(() => {
    const dialog = isScreenshotModalOpen ? screenshotDialogRef.current : isVideoModalOpen ? videoDialogRef.current : null;
    if (!dialog) return;

    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isScreenshotModalOpen, isVideoModalOpen]);

  const navigateScreenshot = (direction: number) => {
    const nextPosition = (screenshotPosition + direction + gallery.length) % gallery.length;
    setSelectedScreenshotIndex(gallery[nextPosition].index);
  };

  const nextProject = () => {
    setCurrentProjectIndex((prev) => (prev + 1) % PROJECTS.length);
  };

  const prevProject = () => {
    setCurrentProjectIndex((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length);
  };

  const openVideoModal = (videoUrl: string | null) => {
    if (videoUrl) {
      setSelectedVideoUrl(videoUrl);
    }
  };

  const isYouTubeUrl = (url: string) =>
    url.includes('youtube.com') || url.includes('youtu.be');

  return (
    <section id="portafolio" className="py-10 sm:py-24 bg-white dark:bg-gray-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-16"
        >
          <h2 className="text-3xl sm:text-5xl font-display font-bold mb-4">
            {heading.title}{' '}
            <span className="text-secondary-600 dark:text-secondary-400">
              {heading.titleHighlight}
            </span>
          </h2>
          <p className="text-base sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {heading.subtitle}
          </p>
        </motion.div>

        {/* Carousel Container */}
        <div className="max-w-4xl mx-auto relative">
          {/* Navigation Buttons - Desktop (a los lados) */}
          {PROJECTS.length > 1 && (
            <>
              <button
                onClick={prevProject}
                className="hidden lg:block absolute -left-16 top-1/3 z-10 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg border border-gray-300 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 group"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
              </button>
              <button
                onClick={nextProject}
                className="hidden lg:block absolute -right-16 top-1/3 z-10 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg border border-gray-300 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 group"
                aria-label="Next project"
              >
                <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
              </button>
            </>
          )}

          {/* Project Card with AnimatePresence */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentProject.id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="p-4 sm:p-8">
                {/* Project Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 bg-primary-600 dark:bg-primary-500 rounded-lg flex-shrink-0">
                    <currentProject.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-gray-900 dark:text-white mb-1">
                      {currentProject.name}
                    </h3>
                    <p className="text-primary-600 dark:text-primary-400 font-semibold">
                      {currentProject.subtitle[language]}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4 sm:mb-6">
                  {currentProject.description[language]}
                </p>

                {/* Technologies */}
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-6">
                  {currentProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Screenshots (solo para proyectos con screenshots) */}
                {currentProject.screenshots.length > 0 && (
                  <div className="mb-4 sm:mb-6">
                    <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-6 h-0.5 bg-gradient-to-r from-primary-500 to-secondary-500"></span>
                      {t.cvPortfolio.screenshots}
                    </h4>
                    <div className={`grid gap-2 sm:gap-3 ${landscapeScreenshots ? 'grid-cols-2' : 'grid-cols-4'}`}>
                      {currentProject.screenshots.map((src, i) => (
                        <figure key={i} className="min-w-0">
                          <div className={`${landscapeScreenshots ? 'aspect-video' : 'aspect-[9/16]'} rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 flex flex-col items-center justify-center gap-2 overflow-hidden`}>
                            {src ? (
                              <button
                                type="button"
                                onClick={() => setSelectedScreenshotIndex(i)}
                                aria-haspopup="dialog"
                                aria-label={`${language === 'es' ? 'Ampliar captura' : 'Enlarge screenshot'}: ${currentProject.screenshotLabels?.[i]?.[language] ?? `${currentProject.name} ${i + 1}`}`}
                                className="block w-full h-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500"
                              >
                                <img
                                  src={src}
                                  alt={currentProject.screenshotLabels?.[i]?.[language] ?? `${currentProject.name} screenshot ${i + 1}`}
                                  className="w-full h-full object-contain"
                                  loading="lazy"
                                />
                              </button>
                            ) : (
                              <>
                                <ImageIcon className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                                <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                                  Screenshot {i + 1}
                                </span>
                              </>
                            )}
                          </div>
                          {currentProject.screenshotLabels?.[i] && (
                            <figcaption className="mt-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                              {currentProject.screenshotLabels[i][language]}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                    {currentProject.screenshotNote && (
                      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{currentProject.screenshotNote[language]}</p>
                    )}
                  </div>
                )}

                {/* Video Preview (solo para proyectos sin screenshots) */}
                {currentProject.screenshots.length === 0 && currentProject.videoUrl && (
                  <div className="mb-4 sm:mb-6">
                    <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-6 h-0.5 bg-gradient-to-r from-primary-500 to-secondary-500"></span>
                      {language === 'es' ? 'Vista Previa' : 'Preview'}
                    </h4>
                    <div className="rounded-lg overflow-hidden border-2 border-gray-300 dark:border-gray-600 bg-black">
                      <video
                        src={currentProject.videoUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-auto min-h-[300px] sm:min-h-[400px]"
                      />
                    </div>
                  </div>
                )}

                {/* What it demonstrates */}
                <div className="mb-4 sm:mb-6">
                  <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-6 h-0.5 bg-gradient-to-r from-primary-500 to-secondary-500"></span>
                    {variant === 'company' ? t.spinedev.portfolio.features : t.cvPortfolio.demonstrates}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {currentFeatures.map((feature) => (
                      <span
                        key={feature}
                        className="px-3 py-1 bg-secondary-50 dark:bg-secondary-900/20 text-secondary-700 dark:text-secondary-300 rounded-full text-sm font-medium border border-secondary-200 dark:border-secondary-800"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                {(hasVideoDemo || currentProject.githubUrl || currentProject.liveUrl) && (
                <div className="flex flex-row flex-wrap items-stretch sm:justify-center gap-3 sm:gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  {hasVideoDemo && (
                    <button
                      onClick={() => openVideoModal(currentProject.videoUrl)}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary-600 hover:bg-secondary-700 dark:bg-secondary-500 dark:hover:bg-secondary-600 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex-1 sm:flex-none sm:w-auto"
                      aria-label={t.cvPortfolio.watchDemo}
                    >
                      <Play className="w-5 h-5" />
                      {t.cvPortfolio.watchDemo}
                    </button>
                  )}
                  {currentProject.githubUrl && (
                    <a
                      href={currentProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:border-primary-500 dark:hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-300 flex-1 sm:flex-none sm:w-auto"
                    >
                      <Github className="w-5 h-5" />
                      {t.cvPortfolio.viewCode}
                    </a>
                  )}
                  {currentProject.liveUrl && (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 w-full ${
                        currentProject.screenshots.length === 0
                          ? 'bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white sm:w-auto sm:min-w-[200px]'
                          : 'border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-500 dark:hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 sm:w-auto'
                      }`}
                    >
                      <Globe className="w-5 h-5" />
                      {language === 'es' ? 'Ver sitio' : 'View site'}
                    </a>
                  )}
                </div>
                )}

                {/* Project Indicators */}
                {PROJECTS.length > 1 && (
                  <div className="flex justify-center gap-2 mt-4 pt-4 sm:mt-6 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
                    {PROJECTS.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentProjectIndex(index)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          index === currentProjectIndex
                            ? 'w-8 bg-primary-600 dark:bg-primary-400'
                            : 'w-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
                        }`}
                        aria-label={`Go to project ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons - Mobile (abajo) */}
          {PROJECTS.length > 1 && (
            <div className="flex lg:hidden justify-center gap-4 mt-6">
              <button
                onClick={prevProject}
                className="p-3 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg border border-gray-300 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 group"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
              </button>
              <button
                onClick={nextProject}
                className="p-3 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg border border-gray-300 dark:border-gray-600 hover:border-primary-500 dark:hover:border-primary-400 transition-all duration-300 group"
                aria-label="Next project"
              >
                <ChevronRight className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" />
              </button>
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={screenshotDialogRef}
        aria-labelledby="portfolio-screenshot-title"
        onClose={() => setSelectedScreenshotIndex(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (gallery.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            navigateScreenshot(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
        className={`fixed inset-0 m-auto w-[calc(100%-2rem)] ${landscapeScreenshots ? 'max-w-7xl' : 'max-w-md'} max-h-[calc(100dvh-2rem)] overflow-hidden rounded-xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm dark:bg-gray-800`}
      >
        {selectedScreenshot && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
              <h3 id="portfolio-screenshot-title" className="font-semibold text-gray-900 dark:text-white">
                {selectedScreenshot.label}
              </h3>
              <button
                type="button"
                onClick={() => screenshotDialogRef.current?.close()}
                aria-label={t.cvPortfolio.closeModal}
                className="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div
              className="flex touch-pan-y items-center justify-center bg-black"
              onTouchStart={(event) => {
                const touch = event.touches[0];
                screenshotTouchStart.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchEnd={(event) => {
                const start = screenshotTouchStart.current;
                screenshotTouchStart.current = null;
                if (!start || gallery.length < 2) return;

                const touch = event.changedTouches[0];
                const dx = touch.clientX - start.x;
                const dy = touch.clientY - start.y;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                  navigateScreenshot(dx < 0 ? 1 : -1);
                }
              }}
              onTouchCancel={() => { screenshotTouchStart.current = null; }}
            >
              <img
                src={selectedScreenshot.src}
                alt={selectedScreenshot.label}
                className={`h-auto w-auto ${gallery.length > 1 ? 'max-h-[calc(100dvh-11rem)]' : 'max-h-[calc(100dvh-7rem)]'} max-w-full object-contain`}
              />
            </div>
            {gallery.length > 1 && (
              <div className="flex items-center justify-between gap-4 border-t border-gray-200 px-4 py-2 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => navigateScreenshot(-1)}
                  aria-label={language === 'es' ? 'Imagen anterior' : 'Previous image'}
                  className="inline-flex items-center gap-2 rounded-lg p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="h-5 w-5" />
                  <span className="hidden text-sm sm:inline">{language === 'es' ? 'Anterior' : 'Previous'}</span>
                </button>
                <span className="text-sm font-medium tabular-nums text-gray-600 dark:text-gray-300" aria-live="polite">
                  {screenshotPosition + 1} / {gallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => navigateScreenshot(1)}
                  aria-label={language === 'es' ? 'Imagen siguiente' : 'Next image'}
                  className="inline-flex items-center gap-2 rounded-lg p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <span className="hidden text-sm sm:inline">{language === 'es' ? 'Siguiente' : 'Next'}</span>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        )}
      </dialog>

      {/* Video Modal */}
      <dialog
        ref={videoDialogRef}
        aria-labelledby="portfolio-video-title"
        onClose={() => setSelectedVideoUrl(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className={`fixed inset-0 m-auto w-[calc(100%-2rem)] ${landscapeScreenshots ? 'max-w-6xl' : 'max-w-md'} max-h-[calc(100dvh-2rem)] overflow-hidden rounded-xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm dark:bg-gray-800`}
      >
        {selectedVideoUrl && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
              <h3 id="portfolio-video-title" className="font-semibold text-gray-900 dark:text-white">
                {currentProject.name} — {t.cvPortfolio.watchDemo}
              </h3>
              <button
                type="button"
                onClick={() => videoDialogRef.current?.close()}
                className="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                aria-label={t.cvPortfolio.closeModal}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex items-center justify-center bg-black">
              {isYouTubeUrl(selectedVideoUrl) ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={selectedVideoUrl}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={t.cvPortfolio.watchDemo}
                  />
                </div>
              ) : (
                <video
                  src={selectedVideoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="max-h-[calc(100dvh-7rem)] w-full object-contain"
                />
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}

export default function PortfolioCV() {
  return <ProjectPortfolio />;
}
