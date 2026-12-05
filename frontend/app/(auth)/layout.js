import AuthShell from '@/components/auth/AuthShell';

// Grupo de rutas (auth): /login y /registro comparten este layout, así el cambio entre ambas es fluido.
export default function AuthLayout({ children }) {
  return <AuthShell>{children}</AuthShell>;
}
