"use client";

import { GlobeIcon, CheckCircleIcon, AlertCircleIcon, LoaderIcon } from "lucide-react";

type ToolCallDisplayProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  toolInvocation: any;
};

export function ToolCallDisplay({ toolInvocation }: ToolCallDisplayProps) {
  const state: string = toolInvocation.state;
  const input = toolInvocation.input as { query?: string } | undefined;
  const output = toolInvocation.output as SearchResult | undefined;
  const errorText = toolInvocation.errorText as string | undefined;

  const query = input?.query;
  const isLoading = state === "input-streaming" || state === "input-available";
  const isDone = state === "output-available";
  const isError = state === "output-error";

  return (
    <div className="my-2 rounded-lg border border-border/60 bg-muted/30 p-3">
      <div className="flex items-center gap-2 text-sm">
        <GlobeIcon className="size-4 text-blue-500" />
        <span className="font-medium text-muted-foreground">
          {isDone ? "Searched the web" : "Searching the web"}
        </span>
        {isLoading && (
          <LoaderIcon className="size-3.5 animate-spin text-muted-foreground" />
        )}
        {isDone && <CheckCircleIcon className="size-3.5 text-green-500" />}
        {isError && <AlertCircleIcon className="size-3.5 text-destructive" />}
      </div>
      {query && (
        <p className="mt-1 text-xs text-muted-foreground">
          Query: &ldquo;{query}&rdquo;
        </p>
      )}
      {isError && errorText && (
        <p className="mt-1 text-xs text-destructive">{errorText}</p>
      )}
      {isDone && output && <SearchResults result={output} />}
    </div>
  );
}

type SearchResultItem = {
  title: string;
  url: string;
  snippet: string;
};

type SearchResult = {
  answer?: string;
  results?: SearchResultItem[];
  error?: string;
};

function SearchResults({ result }: { result: SearchResult }) {
  if (result.error) {
    return (
      <div className="mt-2 flex items-center gap-1.5 text-xs text-destructive">
        <AlertCircleIcon className="size-3.5" />
        <span>{result.error}</span>
      </div>
    );
  }

  if (!result.results?.length) return null;

  return (
    <div className="mt-2 space-y-1">
      {result.results.slice(0, 3).map((item, i) => (
        <a
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded px-2 py-1 text-xs text-blue-600 hover:bg-muted/50 hover:underline dark:text-blue-400"
        >
          {item.title}
        </a>
      ))}
    </div>
  );
}
