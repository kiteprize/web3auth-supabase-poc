import { ReactNode } from "react";
import { getServerSession } from "@/lib/auth/server";
import { AuthSession } from "@/lib/auth/jwt";
import { AuthLayout } from "@/components/templates";

interface AuthPageWrapperProps {
  children: (session: AuthSession | null) => ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export async function AuthPageWrapper({ 
  children, 
  requireAuth = false,
  redirectTo = "/" 
}: AuthPageWrapperProps) {
  const session = await getServerSession();
  
  // If authentication is required but user is not authenticated
  if (requireAuth && !session.isAuthenticated) {
    return (
      <AuthLayout>
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Authentication Required</h1>
          <p className="text-gray-600">
            You need to log in to access this page.
          </p>
          <a 
            href={redirectTo}
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go to Login
          </a>
        </div>
      </AuthLayout>
    );
  }
  
  return <>{children(session)}</>;
}

// Higher Order Component version for easier use
export function withAuthWrapper<T extends Record<string, unknown>>(
  component: (props: T & { session: AuthSession | null }) => ReactNode,
  options: { requireAuth?: boolean; redirectTo?: string } = {}
) {
  return async function AuthWrappedPage(props: T) {
    const session = await getServerSession();
    
    if (options.requireAuth && !session.isAuthenticated) {
      return (
        <AuthLayout>
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold">Authentication Required</h1>
            <p className="text-gray-600">
              You need to log in to access this page.
            </p>
            <a 
              href={options.redirectTo || "/"}
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Go to Login
            </a>
          </div>
        </AuthLayout>
      );
    }
    
    return component({ ...props, session });
  };
}