import React from "react";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg">
          C
        </div>
        <h1 className="text-3xl font-bold tracking-tight">ChaiGPT</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          AI-powered chat with web search and conversation branching
        </p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </section>
  );
};

export default AuthLayout;
