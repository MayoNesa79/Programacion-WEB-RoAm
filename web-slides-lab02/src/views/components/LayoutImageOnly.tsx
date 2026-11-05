export default function LayoutImageOnly({ imageUrl }: { imageUrl: string }) {
  return imageUrl ? <img className="slide-image" src={imageUrl} alt="Imagen de la diapositiva" /> : null;
}
