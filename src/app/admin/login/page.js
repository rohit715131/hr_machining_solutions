import LoginForm from '@/components/admin/LoginForm';

export const metadata = { title: 'Login · Admin' };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center admin-bg px-4">
      <div className="w-full max-w-sm rounded-3xl border border-blue-100 bg-white/90 p-8 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.25)] backdrop-blur-xl">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hr-logo.webp" width={400} height={384} alt="HR Machining Solutions" className="mx-auto h-auto w-40 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 p-3 shadow-lg shadow-blue-900/20" />
          <p className="mt-4 text-sm text-slate-600">Sign in to manage your website</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
