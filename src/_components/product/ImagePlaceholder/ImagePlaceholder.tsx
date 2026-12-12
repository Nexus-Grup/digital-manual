import styles from './ImagePlaceholder.module.css';
import { ImageIcon } from '@/_components/product/TabIcons/TabIcons';

type Props = {
  alt: string;
  caption?: string;
};

// Stand-in for product photos/drawings that haven't been uploaded yet. Fills its parent box.
export default function ImagePlaceholder({ alt, caption }: Props) {
  return (
    <div
      className={styles['image-placeholder']}
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
    >
      <ImageIcon size={32} />
      {caption && <span className={styles['image-placeholder__caption']}>{caption}</span>}
    </div>
  );
}
