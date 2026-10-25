import React from 'react';
import styles from './Button.module.css';

type ButtonVariant = 'default' | 'primary' | 'ghost' | 'danger' | 'selected';
type ButtonSize = 'default' | 'sm';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  asChild?: boolean;
}

export function Button({
  variant = 'default',
  size = 'default',
  iconOnly = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const cls = [
    styles.btn,
    variant !== 'default' ? styles[variant] : '',
    size === 'sm' ? styles.sm : '',
    iconOnly ? styles.iconOnly : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function LinkButton({ variant = 'default', size = 'default', className = '', children, ...props }: LinkButtonProps) {
  const cls = [
    styles.btn,
    variant !== 'default' ? styles[variant] : '',
    size === 'sm' ? styles.sm : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <a className={cls} {...props}>
      {children}
    </a>
  );
}
