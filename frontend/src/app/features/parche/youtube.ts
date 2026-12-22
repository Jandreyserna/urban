/**
 * Convierte un enlace de YouTube en URL de inserción. Solo se permiten dominios de YouTube
 * para no incrustar iframes arbitrarios.
 */
export function youtubeEmbed(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = parsed.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'm.youtube.com') {
      id = parsed.searchParams.get('v') ?? parsed.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1] ?? null;
    }
    return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}
