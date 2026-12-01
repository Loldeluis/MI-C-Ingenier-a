insert into public.site_settings (
  id, site_title, site_description, brand, navigation, theme, hero, about,
  services_section, projects_section, call_to_action, contact, footer,
  section_visibility, section_order
) values (
  'main',
  'MI&C Ingeniería | Proyectos que construyen confianza',
  'MI&C Ingeniería. Conoce nuestros servicios y proyectos.',
  '{"mark":"MI&C","subtitle":"INGENIERÍA"}'::jsonb,
  '[{"label":"Servicios","href":"#servicios","isButton":false},{"label":"Proyectos","href":"#proyectos","isButton":false},{"label":"Nosotros","href":"#nosotros","isButton":false},{"label":"Hablemos","href":"#contacto","isButton":true}]'::jsonb,
  '{"navy":"#102b4e","navyDeep":"#0a1e36","blue":"#2878c7","blueLight":"#eaf4fd","bluePale":"#f5f9fd","white":"#ffffff","inkSoft":"#506782","line":"#d7e6f3","fontStyle":"sans"}'::jsonb,
  '{"eyebrow":"MI&C INGENIERÍA · SOLUCIONES Y PROYECTOS","titleFirst":"Ideas sólidas.","titleSecond":"Proyectos que avanzan.","description":"Ingeniería pensada para convertir cada desafío en un espacio construido con propósito.","primaryLabel":"Explorar proyectos","primaryHref":"#proyectos","secondaryLabel":"Conoce nuestros servicios","secondaryHref":"#servicios","noteFirst":"Planeación cuidadosa.","noteSecond":"Ingeniería para avanzar.","artLabel":"DISEÑO · DETALLE · EJECUCIÓN","imageUrl":"images/hero-engineering.svg","imageAlt":"Ilustración conceptual de una estructura arquitectónica en planos","caption":"Construimos con visión de futuro"}'::jsonb,
  '{"eyebrow":"INGENIERÍA CON VISIÓN","title":"Un buen proyecto empieza con","accent":"las preguntas correctas.","description":"Cada obra tiene sus propios retos. Acompañamos el proceso con una mirada integral, atención al detalle y soluciones pensadas para las necesidades de cada cliente."}'::jsonb,
  '{"eyebrow":"LO QUE HACEMOS","title":"Soluciones para cada","accent":"etapa del proyecto.","description":"Un enfoque coordinado desde la idea inicial hasta los detalles que hacen posible su ejecución.","disclaimer":"Confirma y ajusta los servicios ofrecidos antes de publicar la versión final."}'::jsonb,
  '{"eyebrow":"UNA MIRADA A NUESTRO TRABAJO","title":"Proyectos con","accent":"intención y detalle.","description":"Cada proyecto responde a una necesidad diferente. Aquí puedes descubrir nuestra manera de abordar cada reto.","disclaimer":"Sustituye las muestras por trabajos reales y autorizados de MI&C Ingeniería.","allFilterLabel":"Todos"}'::jsonb,
  '{"eyebrow":"EL SIGUIENTE PASO EMPIEZA AQUÍ","title":"¿Tienes un proyecto","accent":"en mente?","buttonLabel":"Conversemos","buttonHref":"#contacto"}'::jsonb,
  '{"eyebrow":"HABLEMOS","title":"Cuéntanos qué","accent":"quieres construir.","description":"Comparte los detalles de tu idea y demos juntos el primer paso.","nameLabel":"Nombre","namePlaceholder":"Tu nombre","emailLabel":"Correo electrónico","emailPlaceholder":"nombre@empresa.com","messageLabel":"¿Cómo podemos ayudarte?","messagePlaceholder":"Cuéntanos brevemente sobre tu proyecto","submitLabel":"Enviar mensaje","formNotice":"Formulario de muestra: aún no envía datos. Se conectará a un correo o CRM cuando se defina el destino.","submissionNotice":"Este formulario aún no está conectado a un servicio de envío."}'::jsonb,
  '{"taglineFirst":"Ideas sólidas.","taglineSecond":"Proyectos que avanzan.","slogan":"Ingeniería con visión de futuro."}'::jsonb,
  '{"hero":true,"about":true,"services":true,"projects":true,"cta":true,"contact":true}'::jsonb,
  '["hero","about","services","projects","cta","contact"]'::jsonb
) on conflict (id) do update set
  site_title = excluded.site_title,
  site_description = excluded.site_description,
  brand = excluded.brand,
  navigation = excluded.navigation,
  theme = excluded.theme,
  hero = excluded.hero,
  about = excluded.about,
  services_section = excluded.services_section,
  projects_section = excluded.projects_section,
  call_to_action = excluded.call_to_action,
  contact = excluded.contact,
  footer = excluded.footer,
  section_visibility = excluded.section_visibility,
  section_order = excluded.section_order,
  updated_at = now();

insert into public.services (name, slug, description, icon, category, phase, cta_label, cta_href, display_order, published)
values
  ('Diseño y planificación', 'diseno-planificacion', 'Una base clara para definir alcances, prioridades y el camino de cada proyecto.', 'building', 'Planear', 'PLANEAR', 'Consultar', '#contacto', 1, true),
  ('Ejecución de proyectos', 'ejecucion-proyectos', 'Coordinación y seguimiento para llevar las soluciones del plano a la realidad.', 'construction', 'Construir', 'CONSTRUIR', 'Consultar', '#contacto', 2, true),
  ('Supervisión y asesoría', 'supervision-asesoria', 'Acompañamiento técnico y atención continua para tomar decisiones con confianza.', 'clock', 'Acompañar', 'ACOMPAÑAR', 'Consultar', '#contacto', 3, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  category = excluded.category,
  phase = excluded.phase,
  cta_label = excluded.cta_label,
  cta_href = excluded.cta_href,
  display_order = excluded.display_order,
  published = excluded.published;

insert into public.projects (name, slug, description, image_url, image_alt, category, category_key, link_href, is_sample, display_order, published)
values
  ('Espacios para crecer', 'espacios-para-crecer', 'Un concepto de edificación que une funcionalidad, luz y diseño.', 'images/project-edificacion.svg', 'Ilustración conceptual de un edificio de varios niveles', 'Edificación', 'edificacion', '#contacto', true, 1, true),
  ('Ingeniería en movimiento', 'ingenieria-en-movimiento', 'Una propuesta visual de infraestructura para nuevos desafíos.', 'images/project-industrial.svg', 'Ilustración conceptual de una estructura industrial', 'Industrial', 'industrial', '#contacto', true, 2, true),
  ('Un lugar, nuevas posibilidades', 'un-lugar-nuevas-posibilidades', 'Diseño y planificación para aprovechar cada espacio.', 'images/project-diseno.svg', 'Ilustración conceptual de un espacio moderno en desarrollo', 'Diseño', 'diseno', '#contacto', true, 3, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  category = excluded.category,
  category_key = excluded.category_key,
  link_href = excluded.link_href,
  is_sample = excluded.is_sample,
  display_order = excluded.display_order,
  published = excluded.published;
