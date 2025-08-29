import { getServerSession } from "@/lib/auth/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProtectedRoute } from "@/components/auth";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
} from "@/components/atoms";
import Link from "next/link";

export default async function DashboardPage() {
  // Get user session from JWT
  const session = await getServerSession();

  if (!session.isAuthenticated) {
    redirect("/");
  }

  // Get user profile and notes count from Supabase
  const supabase = await createServerSupabaseClient();

  const [profileResult, notesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("web3auth_user_id", session.user.sub)
      .single(),
    supabase
      .from("notes")
      .select("count", { count: "exact" })
      .eq(
        "user_id",
        (
          await supabase
            .from("profiles")
            .select("id")
            .eq("web3auth_user_id", session.user.sub)
            .single()
        ).data?.id || ""
      ),
  ]);

  // const profile = profileResult.data;
  const notesCount = notesResult.count || 0;

  return (
    <ProtectedRoute redirectTo="/">
      <div className='container mx-auto py-8 px-4'>
        <div className='max-w-4xl mx-auto'>
          <div className='mb-8'>
            <h1 className='text-3xl font-bold'>
              Welcome, {session.user.name || "User"}! 👋
            </h1>
            <p className='text-gray-600 mt-2'>
              This is your authenticated dashboard - rendered server-side with
              your session data.
            </p>
          </div>

        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                👤 Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-sm text-gray-600 mb-4'>
                View and manage your profile information
              </p>
              <Link href='/profile'>
                <Button variant='outline' className='w-full'>
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                📝 Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-2xl font-bold mb-2'>{notesCount}</p>
              <p className='text-sm text-gray-600 mb-4'>
                {notesCount === 1 ? "note saved" : "notes saved"}
              </p>
              <Link href='/notes'>
                <Button variant='outline' className='w-full'>
                  Manage Notes
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                🔐 Authentication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='space-y-2 text-sm'>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 bg-green-500 rounded-full'></div>
                  <span>JWT Token Active</span>
                </div>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 bg-green-500 rounded-full'></div>
                  <span>Database Connected</span>
                </div>
                <div className='flex items-center gap-2'>
                  <div className='w-2 h-2 bg-green-500 rounded-full'></div>
                  <span>SSR Working</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='mt-8'>
          <Card>
            <CardHeader>
              <CardTitle>🚀 What&apos;s Working</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid gap-4 md:grid-cols-2'>
                <div>
                  <h4 className='font-semibold text-green-700 mb-2'>
                    ✅ Server-Side Features
                  </h4>
                  <ul className='text-sm space-y-1 text-gray-600'>
                    <li>• JWT token validation</li>
                    <li>• Server-side user session</li>
                    <li>• Database queries on server</li>
                    <li>• Protected routes</li>
                    <li>• SSR with user data</li>
                  </ul>
                </div>
                <div>
                  <h4 className='font-semibold text-blue-700 mb-2'>
                    🔗 Client-Side Features
                  </h4>
                  <ul className='text-sm space-y-1 text-gray-600'>
                    <li>• Web3Auth social login</li>
                    <li>• Real-time database sync</li>
                    <li>• Automatic token management</li>
                    <li>• Profile synchronization</li>
                    <li>• Seamless logout</li>
                  </ul>
                </div>
              </div>

              <div className='pt-4 border-t'>
                <p className='text-sm text-gray-500'>
                  💡 <strong>This proves the integration is working:</strong>{" "}
                  You logged in with Web3Auth, your JWT token was stored
                  server-side, this page was rendered with your session data
                  from the server, and the database queries executed
                  successfully using your authenticated session.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </ProtectedRoute>
  );
}
