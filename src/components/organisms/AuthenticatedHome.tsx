import Link from "next/link";
import { AuthSession } from "@/lib/auth/jwt";
import { AuthLayout } from "@/components/templates";
import { Card, CardContent, CardHeader, CardTitle, Button, Avatar, AvatarFallback, AvatarImage } from "@/components/atoms";
import { LogoutButton } from "@/components/molecules";

interface AuthenticatedHomeProps {
  session: AuthSession;
}

export const AuthenticatedHome = ({ session }: AuthenticatedHomeProps) => {
  return (
    <AuthLayout>
      <div className="space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={session.user.picture || ''} />
              <AvatarFallback className="text-2xl">
                {session.user.name?.charAt(0) || session.user.email?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {session.user.name || "User"}! 👋
          </h1>
          <p className="text-gray-600 mb-6">
            You are successfully authenticated with Web3Auth + Supabase
          </p>
          <div className="flex justify-center">
            <LogoutButton />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📊 Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                View your personalized dashboard with analytics and insights
              </p>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📝 My Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Create and manage your personal notes securely
              </p>
              <Link href="/notes">
                <Button variant="outline" className="w-full">
                  View Notes
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                👤 Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                View and manage your profile information
              </p>
              <Link href="/profile">
                <Button variant="outline" className="w-full">
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>🎉 Authentication Success</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold text-green-700 mb-2">
                    ✅ Server-Side Rendering
                  </h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• JWT token validated on server</li>
                    <li>• No client-side authentication flash</li>
                    <li>• Immediate authenticated state</li>
                    <li>• SEO-friendly protected content</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">
                    🔗 Integration Features
                  </h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• Web3Auth social login</li>
                    <li>• Supabase database integration</li>
                    <li>• Real-time data synchronization</li>
                    <li>• Row Level Security (RLS)</li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-500">
                  💡 <strong>Perfect integration achieved:</strong>{" "}
                  This page was rendered on the server with your authenticated session data,
                  eliminating the login flash and providing instant access to your personalized content.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthLayout>
  );
};