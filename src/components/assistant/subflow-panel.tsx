type SubflowPanelProps = {
  title: string;
  description: string;
};

export function SubflowPanel({
  title,
  description,
}: SubflowPanelProps) {
  return (
    <div
      className="
        mt-6
        rounded-2xl
        border
        border-cyan-500/20
        bg-cyan-500/5
        p-5
      "
    >
      <p className="text-sm tracking-wide text-cyan-300">
        SUGGESTION
      </p>

      <p className="mt-3 text-zinc-100">
        {description}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">

        <button
          className="
            rounded-full
            bg-cyan-400
            px-4
            py-2
            text-sm
            font-medium
            text-black
          "
        >
          let's do it
        </button>

        <button
          className="
            rounded-full
            border
            border-zinc-700
            px-4
            py-2
            text-sm
            text-zinc-300
          "
        >
          something else
        </button>

      </div>
    </div>
  );
}