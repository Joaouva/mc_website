'use client';

import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';
import styles from './PasswordInput.module.css';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  showLabel?: string;
  hideLabel?: string;
};

export default function PasswordInput({ showLabel = 'Mostrar', hideLabel = 'Ocultar', className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return <div className={styles.wrapper}>
    <input {...props} className={className} type={visible ? 'text' : 'password'} />
    <button type="button" className={styles.toggle} aria-pressed={visible} onClick={() => setVisible((current) => !current)}>
      {visible ? hideLabel : showLabel}
    </button>
  </div>;
}
