import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from '../styles/components/Button.module.scss'

interface Look { variant?: 'primary' | 'plain' | 'quiet'; size?: 'md' | 'lg'; children: ReactNode }
type Props = Look & (({ to: string } & { href?: never }) | ({ href: string } & { to?: never }) | (ButtonHTMLAttributes<HTMLButtonElement> & { to?: never; href?: never }))

/** A button, a link to a page here (`to`) or a link elsewhere (`href`), all with the same look. */
export function Button({ variant = 'plain', size = 'md', children, ...rest }: Props) {
  const className = [styles.button, styles[variant], styles[size]].join(' ')
  if (rest.to !== undefined) return <Link className={className} to={rest.to}>{children}</Link>
  if (rest.href !== undefined) return <a className={className} href={rest.href}>{children}</a>
  return <button type="button" {...rest} className={className}>{children}</button>
}
