# Stalkai — CLAUDE.md

## Cuidado
No releer conversaciones pasadas. Para detalles de plataformas/planes, digest/copy lee `.claude/rules/`.

## Qué es este proyecto
Stalkai (stalk-ai.com) es una herramienta SaaS para creadores de contenido que detecta tendencias en su nicho antes que nadie. No es un RSS reader. Es un analista de tendencias automático powered by Gemini 2.5.

El usuario añade "Subjects" (ej: "Minecraft en español"). Dentro de cada Subject añade fuentes: YouTube, Reddit, Twitch. Stalkai cruza todas las fuentes y detecta patrones emergentes.

## Stack técnico
- Frontend: Next.js + Tailwind CSS
- Base de datos: Supabase
- Deploy: Vercel
- IA: Gemini 2.5 (Google AI API)
- Pagos: Stripe
- Auth: Supabase Auth

## Plataformas y planes
Ver `.claude/rules/platforms-and-plans.md`

## Digest y copy
Ver `.claude/rules/digest-and-copy.md`

## Decisiones importantes ya tomadas
- No añadir Twitter/Instagram hasta que haya API viable y gratuita
- No añadir features sin feedback de usuarios reales primero
- Deep Video Analysis (Ultra): usa URL de YouTube directamente con Gemini 2.5
- Email diario se manda por las mañanas con el digest de cada subject activo

## Estado actual
- Producto lanzado y funcionando
- ~8 usuarios registrados
- Launch en Product Hunt programado
- Buscando primeros creadores para feedback
