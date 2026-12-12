'use client';

import { useId } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import styles from '@/_components/panel/dashboard/shared/Dashboard.module.css';

export type FilterField = {
  /** Search param name (e.g. "periodo"). */
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
};

/**
 * Compact dashboard filters (rounded selects, label read only by screen readers).
 * Each select updates the URL right away; the page re-renders on the server.
 * `range`: the period picker, drawn as the grey date chip.
 */
export function DashboardFilters({ fields, variant = 'pill' }: { fields: FilterField[]; variant?: 'pill' | 'range' }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const uid = useId();

  const change = (name: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(name, value);
    else next.delete(name);
    if (name === 'marca' || name === 'empresa') next.delete('produto');
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const selectClass = variant === 'range'
    ? `${styles['dashboard-filters__select']} ${styles['dashboard-filters__select--range']}`
    : styles['dashboard-filters__select'];

  return (
    <div className={styles['dashboard-filters']}>
      {fields.map((f) => (
        <div className={styles['dashboard-filters__field']} key={f.name}>
          <label className={styles['dashboard-filters__label']} htmlFor={`${uid}-${f.name}`}>{f.label}</label>
          <select
            id={`${uid}-${f.name}`}
            className={selectClass}
            value={f.value}
            onChange={(e) => change(f.name, e.target.value)}
          >
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
