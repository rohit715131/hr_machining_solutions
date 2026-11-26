import RecoverForm from '@/components/admin/RecoverForm';

export const metadata = { title: 'Reset password · Admin' };

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d0e10] px-4 py-10">
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#16171a] p-8 shadow-2xl">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hr-logo.webp" width={400} height={384} alt="HR Machining Solutions" className="mx-auto h-auto w-28" />
          <h1 className="mt-4 text-lg font-semibold text-white">Forgot your password?</h1>
          <p className="mt-1 text-sm text-zinc-400">Use the recovery code you saved when you set up the admin panel.</p>
        </div>
        <RecoverForm />
        <a href="/admin/login" className="mt-6 block text-center text-sm text-zinc-400 hover:text-white">
          ← Back to sign in
        </a>
      </div>
    </div>
  );
}
