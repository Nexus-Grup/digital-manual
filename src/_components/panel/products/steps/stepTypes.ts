import type { Ref } from 'react';
import type { ProductFull, Progress } from '@/lib/productTypes';

export type StepHandle = { save: () => Promise<boolean> };

export type StepProps = {
  product: ProductFull;
  onProgress: (p: Progress) => void;
  ref?: Ref<StepHandle>;
};
