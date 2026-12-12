'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { CircleAlert, Check, Lock } from 'lucide-react';
import styles from '@/_components/panel/shared/CompanyForm.module.css';
import { LogoField } from '@/_components/panel/shared/LogoField/LogoField';
import { toast } from "sonner";

const BASE = '/painel/empresas';

export type CompanyData = {
  id: number;
  name: string;
  description: string | null;
  website: string | null;
  logoUrl: string | null;
  isActive: boolean;
};

type Props = {
  mode: 'create' | 'edit';
  company?: CompanyData;
  children?: ReactNode;
};

function CompanyFormInner({ mode, company, children, onReset }: Props & { onReset: () => void }) {
  const router = useRouter();
  const formId = useId();
  const isEdit = mode === 'edit' && !!company;

  const [name, setName] = useState(company?.name ?? '');
  const [description, setDescription] = useState(company?.description ?? '');
  const [website, setWebsite] = useState(company?.website ?? '');
  const [logoUrl, setLogoUrl] = useState<string | null>(company?.logoUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameInvalid, setNameInvalid] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (uploading) return;
    setNameInvalid(false);

    if (name.trim().length < 2) {
      setNameInvalid(true);
      document.getElementById(`${formId}-name`)?.focus();
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/companies/${company.id}` : '/api/companies', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, website, logoUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? 'Não foi possível salvar a empresa');
        return;
      }
      if (isEdit) {
        toast.success('Alterações salvas.');
      } else {
        toast.success('Empresa criada.');
        onReset();
        router.push(`${BASE}/${data.company.id}/editar`);
      }
      router.refresh();
    } catch {
      toast.error('Erro de conexão. Tente de novo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.card}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{isEdit ? 'Editar empresa' : 'Nova empresa'}</h1>
          <p className={styles.subtitle}>
            {isEdit ? 'Informações da empresa' : 'Cadastre uma nova empresa na plataforma.'}
          </p>
        </div>
        {isEdit && (
          <div className={styles.headerAside}>
            <span className={`${styles.badge} ${company.isActive ? styles.badgeActive : styles.badgeInactive}`}>
              {company.isActive ? 'Ativa' : 'Inativa'}
            </span>
            <p className={styles.meta}>ID {company.id}</p>
          </div>
        )}
      </header>

      <form id={formId} className={styles.form} onSubmit={onSubmit} noValidate aria-describedby={`${formId}-required`}>
        <p id={`${formId}-required`} className={styles.requiredNote}>Campos com * são obrigatórios.</p>
        <div className={styles.field}>
          <label htmlFor={`${formId}-name`} className={styles.label}>Nome da empresa *</label>
          <input
            id={`${formId}-name`}
            className={styles.input}
            placeholder="ex.: Robert Bosch Ltda."
            value={name}
            maxLength={120}
            required
            aria-required="true"
            aria-invalid={nameInvalid}
            aria-describedby={nameInvalid ? `${formId}-name-error` : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setNameInvalid(false);
            }}
          />
          {nameInvalid && (
            <p id={`${formId}-name-error`} className={styles.fieldError} role="alert">
              <CircleAlert size={14} aria-hidden /> Digite o nome da empresa, com pelo menos 2 letras.
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${formId}-desc`} className={styles.label}>Descrição</label>
          <textarea
            id={`${formId}-desc`}
            className={styles.textarea}
            placeholder="Descreva a empresa..."
            value={description}
            maxLength={2000}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={`${formId}-site`} className={styles.label}>Site</label>
          <input
            id={`${formId}-site`}
            type="url"
            className={styles.input}
            placeholder="https://www.suaempresa.com.br"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <LogoField
          value={logoUrl}
          onChange={setLogoUrl}
          onBusyChange={setUploading}
          onError={(msg) => {
            if (msg) toast.error(msg);
          }}
        />
      </form>

      {isEdit ? (
        children
      ) : (
        <div className={styles.note}>
          <span className={styles.noteTitle}><Lock size={12} aria-hidden /> Proprietário</span>
          <span className={styles.noteText}>Você se tornará automaticamente o proprietário desta empresa.</span>
        </div>
      )}

      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => {
            onReset();
            router.push(BASE);
          }}
          disabled={saving}
        >
          Cancelar
        </button>
        <button type="submit" form={formId} className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving || uploading}>
          <Check size={15} aria-hidden />
          {saving ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Criar empresa'}
        </button>
      </footer>
    </div>
  );
}

/**
 * The `key` remounts the form (fields and logo go back to their initial values) when:
 *  - the company changes, or it goes from "edit" to "new";
 *  - the form asks for a reset (`onReset`): after a successful create and on Cancel.
 */
export function CompanyForm(props: Props) {
  const [resets, setResets] = useState(0);
  return (
    <CompanyFormInner
      key={`${props.company?.id ?? 'new'}-${resets}`}
      {...props}
      onReset={() => setResets((n) => n + 1)}
    />
  );
}