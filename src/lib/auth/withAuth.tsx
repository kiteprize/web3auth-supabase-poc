import React from "react";
import { getServerSession } from "@/lib/auth/server";
import { AuthSession } from "@/lib/auth/jwt";

export interface AuthenticatedPageProps {
  session: AuthSession;
}

export interface UnauthenticatedPageProps {
  session: null;
}

export interface AuthWrappedPageProps {
  session: AuthSession | null;
}

export async function withServerAuth<T = Record<string, never>>(
  component: (props: T & AuthWrappedPageProps) => Promise<React.ReactElement> | React.ReactElement,
  additionalProps?: T
) {
  const session = await getServerSession();
  
  return component({
    ...(additionalProps || {} as T),
    session,
  });
}

export async function withRequiredAuth<T = Record<string, never>>(
  component: (props: T & AuthenticatedPageProps) => Promise<React.ReactElement> | React.ReactElement,
  additionalProps?: T
) {
  const session = await getServerSession();
  
  if (!session.isAuthenticated) {
    throw new Error('Authentication required');
  }
  
  return component({
    ...(additionalProps || {} as T),
    session,
  });
}

export async function getAuthState() {
  const session = await getServerSession();
  return {
    isAuthenticated: session.isAuthenticated,
    user: session.user,
    session
  };
}