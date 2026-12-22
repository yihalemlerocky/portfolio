import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Terminal } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getApiErrorMessage } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const onSubmit = async (values) => {
    try {
      await login(values);
      toast.success('Welcome back to CMS Studio');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Invalid credentials');
      setError('root', { message: msg });
      toast.error(msg);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary bg-grid-subtle bg-grid-36 px-4 py-12">
      <SeoHead title="Admin Login — CMS Studio" />

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-primary/40 bg-accent-primary/15 text-accent-primary shadow-glow">
            <Terminal className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-text-primary">
            Portfolio CMS Sign In
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Protected administrator access only
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {errors.root?.message && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {errors.root.message}
              </div>
            )}

            <Input
              label="Administrator Email"
              type="email"
              placeholder="admin@example.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              <Lock className="h-4 w-4" />
              Sign In to Dashboard
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-xs text-text-muted">
          <Link to="/" className="hover:text-text-primary">
            ← Return to Public Portfolio
          </Link>
        </p>
      </div>
    </div>
  );
}
