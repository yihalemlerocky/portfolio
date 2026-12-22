import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Github, Linkedin, Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { publicService } from '../../services/public.service';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/FormFields';
import { SeoHead } from '../../components/common/SeoHead';

const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  website: z.string().optional().default(''),
});

export default function ContactPage() {
  const toast = useToast();

  const { data: profile } = useQuery({
    queryKey: ['public', 'profile'],
    queryFn: publicService.getProfile,
  });

  const { data: settings } = useQuery({
    queryKey: ['public', 'settings'],
    queryFn: publicService.getSettings,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { fullName: '', email: '', subject: '', message: '', website: '' },
  });

  const mutation = useMutation({
    mutationFn: publicService.submitContact,
    onSuccess: (res) => {
      toast.success(res.message || 'Message sent successfully!');
      reset();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err));
    },
  });

  const contactEmail = settings?.contactEmail || profile?.email;
  const socialLinks = {
    ...(profile?.socialLinks || {}),
    ...(settings?.socialLinks || {}),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <SeoHead
        title="Contact — Developer Portfolio"
        description="Send a message for software engineering inquiries, collaborations, or opportunities."
      />

      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-0.5 w-8 bg-accent-secondary" />
            <span className="font-mono text-xs uppercase tracking-widest text-accent-secondary">
              Get In Touch
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold text-text-primary sm:text-4xl">
            Let&apos;s Work Together
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary sm:text-base">
            Have a project in mind, a technical role to discuss, or want to collaborate? Send a
            message and I&apos;ll respond as soon as possible.
          </p>

          <div className="mt-8 space-y-4">
            {contactEmail && (
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-accent-secondary">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-text-muted">Email</p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-sm font-medium text-text-primary hover:text-accent-secondary"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>
            )}

            {profile?.location && (
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-accent-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-text-muted">Location</p>
                  <p className="text-sm font-medium text-text-primary">{profile.location}</p>
                </div>
              </div>
            )}
          </div>

          {(socialLinks.github || socialLinks.linkedin) && (
            <div className="mt-8">
              <p className="mb-3 font-mono text-xs text-text-muted">Follow me</p>
              <div className="flex gap-3">
                {socialLinks.github && (
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary transition hover:border-accent-primary/60 hover:text-text-primary"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        <Card className="lg:col-span-7">
          <h2 className="mb-6 font-display text-xl font-bold text-text-primary">Send a Message</h2>

          {mutation.isSuccess ? (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-400" />
              <h3 className="font-display text-lg font-bold text-text-primary">
                Message Received!
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                Thank you for reaching out. Your message has been saved securely.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-5"
                onClick={() => mutation.reset()}
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit((vals) => mutation.mutate(vals))} className="space-y-4">
              {/* Honeypot field hidden from human users */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
                {...register('website')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  placeholder="alex abraham"
                  error={errors.fullName?.message}
                  {...register('fullName')}
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="alex@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <Input
                label="Subject"
                placeholder="Project inquiry"
                error={errors.subject?.message}
                {...register('subject')}
              />

              <Textarea
                label="Message"
                rows={5}
                placeholder="Tell me about your project, timeline, or opportunity..."
                error={errors.message?.message}
                {...register('message')}
              />

              <Button
                type="submit"
                variant="cyan"
                size="lg"
                isLoading={mutation.isPending}
                className="w-full"
              >
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
