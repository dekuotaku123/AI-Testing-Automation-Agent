function EmptyWorkspace({ connected }: { connected: boolean }) {
  return (
    <div className="blueprint-bg flex flex-col items-start gap-3 px-6 py-14 sm:px-10">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">Empty — 0 repositories</p>
      <h2 className="text-[26px] font-medium tracking-[-0.02em] text-ink">
        Nothing on the <span className="font-serif italic text-vermilion">bench</span> yet.
      </h2>
      <p className="max-w-md text-[14px] leading-relaxed text-slate-ink">
        {connected
          ? "Use “Add repository” above to pick a repository for the agent to test."
          : "Connect your GitHub account above, then add a repository to get started."}
      </p>
    </div>
  );
}

export default EmptyWorkspace;
