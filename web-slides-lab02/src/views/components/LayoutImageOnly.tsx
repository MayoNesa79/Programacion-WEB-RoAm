import { useEffect, useState } from 'react';

export default function LayoutImageOnly({ imageUrl }: { imageUrl: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => { setFailed(false); }, [imageUrl]);

  if (!imageUrl) return null;

  return <>
    <img className="slide-image" src={imageUrl} alt="Imagen de la diapositiva"
      onLoad={() => setFailed(false)} onError={() => setFailed(true)}
      style={failed ? { display: 'none' } : undefined} />
    {failed && <p className="image-error" role="alert">No se pudo cargar la imagen. Usa un enlace directo y público al archivo.</p>}
  </>;
}
