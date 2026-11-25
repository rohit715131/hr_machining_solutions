import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Login · Admin' };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d0e10] px-4">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#16171a] p-8 shadow-2xl">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hr-logo.webp" width={400} height={384} alt="HR Machining Solutions" className="mx-auto h-auto w-40" />
          <p className="mt-4 text-sm text-zinc-400">Sign in to manage your website</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
