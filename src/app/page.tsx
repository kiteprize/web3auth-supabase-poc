import { getServerSession } from "@/lib/auth/server";
import { AuthenticatedHome } from "@/components/organisms/AuthenticatedHome";
import { UnauthenticatedHome } from "@/components/organisms/UnauthenticatedHome";

export default async function Home() {
  const session = await getServerSession();
  
  if (session.isAuthenticated) {
    return <AuthenticatedHome session={session} />;
  }
  
  return <UnauthenticatedHome />;
}
