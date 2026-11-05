import LayoutImageOnly from './LayoutImageOnly';
import LayoutTextOnly from './LayoutTextOnly';

export default function LayoutTextAndImage({ text, imageUrl }: { text: string; imageUrl: string }) {
  return <div className="slide-split"><LayoutTextOnly text={text} /><LayoutImageOnly imageUrl={imageUrl} /></div>;
}
