import { AuthLayout } from "@/components/templates";
import { AutoLoginForm } from "@/components/auth";

export const UnauthenticatedHome = () => {
  return (
    <AuthLayout>
      <div className='space-y-8'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-2'>
            Welcome to Web3Auth + Supabase
          </h1>
          <p className='text-gray-600 mb-6'>
            Sign in with your preferred social provider to get started
          </p>
        </div>

        <div className='max-w-md mx-auto'>
          <AutoLoginForm 
            title="로그인"
            description="원하는 방식을 선택해서 로그인하세요"
            redirectTo="/dashboard"
            methods={['google', 'apple', 'email', 'phone']}
            enableGeolocation={true}
          />
        </div>

        <div className='text-center'>
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <h3 className='font-semibold text-blue-800 mb-2'>
              🔐 Server-Side Authentication
            </h3>
            <p className='text-sm text-blue-600'>
              This page is rendered on the server. After login, you&apos;ll be
              redirected to your authenticated dashboard without any client-side
              state flickering.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};
