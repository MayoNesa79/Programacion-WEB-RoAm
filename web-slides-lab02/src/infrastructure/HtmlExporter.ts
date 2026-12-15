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
*{box-sizing:border-box}body{margin:0;background:#f2f5f7;font-family:Arial,sans-serif;color:#1c3446}.slide{container-type:inline-size;width:min(100%,1100px);aspect-ratio:16/9;margin:24px auto;background:white;display:flex;flex-direction:column;box-shadow:0 8px 22px #19314922;overflow:hidden}.cover{position:relative;background:linear-gradient(135deg,#173247,#285066);color:white;justify-content:center}.cover:before{content:"";position:absolute;top:0;bottom:0;left:5.5%;width:1%;background:#73c1c0}.slide header,.slide footer{display:flex;justify-content:space-between;align-items:center;gap:4%;flex:0 0 9%;padding:0 5%;min-height:0;color:#536e7e;font-size:clamp(9px,1.45cqw,18px)}.slide header{border-bottom:1px solid #dce7ea}.slide footer{border-top:1px solid #dce7ea}.slide main{flex:1;min-height:0;padding:4.5% 5%;display:flex;flex-direction:column;overflow:hidden}.cover main{flex:0 1 auto;justify-content:center;padding:8% 10%}.slide h1,.slide h2{margin:0;font-weight:700;line-height:1.12;letter-spacing:-.035em}.slide h1{max-width:88%;font-size:clamp(24px,6cqw,82px)}.slide h2{margin-bottom:3%;font-size:clamp(16px,4cqw,52px)}.slide p{margin:0;white-space:pre-wrap;font-size:clamp(11px,2.1cqw,30px);line-height:1.48;overflow-wrap:anywhere}.cover p{max-width:80%;margin-top:3%;color:#d1e3e9;font-size:clamp(12px,2.5cqw,34px);line-height:1.35}.text-only{max-width:86%}.image-only{display:flex;flex:1;min-height:0}.slide img{display:block;width:100%;height:100%;min-height:0;object-fit:cover;border-radius:4px}.text-and-image{display:grid;grid-template-columns:1fr 1fr;gap:4%;flex:1;min-height:0;align-items:stretch}@media print{@page{size:16in 9in;margin:0}body{background:white}.slide{width:100vw;height:100vh;margin:0;box-shadow:none;break-inside:avoid}.slide:not(:last-child){break-after:page}}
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
