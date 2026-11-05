import type { Project } from '../models/Project';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function embedProjectImages(project: Project): Promise<Project> {
  const slides = await Promise.all(project.slides.map(async (slide) => {
    if (slide.type !== 'content' || slide.layout === 'text-only' || !slide.imageUrl) return slide;
    if (slide.imageUrl.startsWith('data:image/')) return slide;

    try {
      const response = await fetch(slide.imageUrl);
      if (!response.ok) throw new Error('Respuesta inválida');
      const image = await response.blob();
      if (!image.type.startsWith('image/')) throw new Error('El enlace no contiene una imagen');
      return { ...slide, imageUrl: await blobToDataUrl(image) };
    } catch {
      throw new Error('No se pudo incluir una imagen en el HTML. Usa una URL de imagen que permita descargas desde el navegador.');
    }
  }));
  return { ...project, slides };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character] ?? character);
}

export function createStandaloneHtml(project: Project): string {
  if (project.slides.some((slide) => slide.type === 'content' && slide.layout !== 'text-only' &&
    slide.imageUrl && !slide.imageUrl.startsWith('data:image/'))) {
    throw new Error('El HTML autónomo necesita imágenes incorporadas.');
  }
  const slides = project.slides.map((slide, index) => {
    if (slide.type === 'title') {
      return `<section class="slide cover"><main><h1>${escapeHtml(slide.title)}</h1><p>${escapeHtml(slide.subtitle)}</p></main></section>`;
    }
    const image = slide.imageUrl && slide.layout !== 'text-only'
      ? `<img src="${escapeHtml(slide.imageUrl)}" alt="Imagen de la diapositiva">` : '';
    const text = slide.layout !== 'image-only'
      ? `<p>${escapeHtml(slide.text)}</p>` : '';
    return `<section class="slide"><header><span>${escapeHtml(project.topic)}</span><span>${escapeHtml(project.author)}</span></header><main><h2>${escapeHtml(slide.title)}</h2><div class="${slide.layout}">${text}${image}</div></main><footer><span>${escapeHtml(project.date)}</span><span>${index}</span></footer></section>`;
  }).join('\n');

  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(project.name)}</title><style>
*{box-sizing:border-box}body{margin:0;background:#e5e7eb;font-family:Arial,sans-serif;color:#172033}.slide{width:min(100%,1100px);aspect-ratio:16/9;margin:24px auto;background:white;display:flex;flex-direction:column;box-shadow:0 4px 20px #0002;overflow:hidden}.cover{background:#172033;color:white;justify-content:center;text-align:center}.slide header,.slide footer{display:flex;justify-content:space-between;padding:2% 4%;background:#eef1f5}.slide main{flex:1;padding:4%;overflow:hidden}.slide h1{font-size:clamp(2rem,5vw,4rem)}.slide h2{font-size:clamp(1.5rem,3vw,2.5rem)}.slide p{white-space:pre-wrap;font-size:clamp(1rem,2vw,1.6rem)}.slide img{max-width:100%;max-height:70%;object-fit:contain}.text-and-image{display:grid;grid-template-columns:1fr 1fr;gap:3%;height:75%}@media print{@page{size:16in 9in;margin:0}body{background:white}.slide{width:100vw;height:100vh;margin:0;box-shadow:none;break-inside:avoid}.slide:not(:last-child){break-after:page}}
  </style></head><body>${slides}</body></html>`;
}

export async function downloadHtml(project: Project): Promise<void> {
  const embedded = await embedProjectImages(project);
  const blob = new Blob([createStandaloneHtml(embedded)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${project.name.trim().replace(/[^a-z0-9_-]+/gi, '-') || 'presentacion'}.html`;
  link.click();
  URL.revokeObjectURL(url);
}
