import Image from 'next/image';
import { withBasePath } from '@/lib/basePath';

export default function PortfolioImage({ value, alt, className, imageClassName, sizes, priority = false }: { value: string; alt: string; className?: string; imageClassName?: string; sizes: string; priority?: boolean }) {
  return <div className={className} style={className ? undefined : { position: 'absolute', inset: 0 }}>
    <Image src={withBasePath(value)} alt={alt} fill sizes={sizes} priority={priority} className={imageClassName} />
  </div>;
}
