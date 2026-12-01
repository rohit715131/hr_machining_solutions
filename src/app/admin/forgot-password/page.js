import RecoverForm from '@/components/admin/RecoverForm';

export const metadata = { title: 'Reset password · Admin' };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center admin-bg px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-blue-100 bg-white/90 p-8 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.25)] backdrop-blur-xl">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hr-logo.webp" width={400} height={384} alt="HR Machining Solutions" className="mx-auto h-auto w-28 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 p-3 shadow-lg shadow-blue-900/20" />
          <h1 className="mt-4 text-lg font-semibold text-slate-900">Forgot your password?</h1>
          <p className="mt-1 text-sm text-slate-600">Use the recovery code you saved when you set up the admin panel.</p>
        </div>
        <RecoverForm />
        <a href="/admin/login" className="mt-6 block text-center text-sm text-slate-600 hover:text-blue-700">
          ← Back to sign in
        </a>
      </div>
    </div>
  );
}
