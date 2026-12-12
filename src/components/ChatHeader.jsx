
import {
  Bot,
  RefreshCw,
  Minus,
  Maximize2,
  X,
  GripVertical
} from "lucide-react";

function ChatHeader({
  onClose,
  onMinimize,
  onRefresh,
  onDragStart,
  minimized,
  loading
}) {
  return (
    <header
      onPointerDown={onDragStart}
      className="
        flex shrink-0 touch-none select-none
        cursor-move items-center gap-2
        border-b border-slate-700
        bg-slate-800 p-3
      "
    >

      {/* Drag indicator */}
      <GripVertical
        size={18}
        className="shrink-0 text-slate-500"
      />

      {/* Debugger logo */}
      <div className="shrink-0 rounded-lg bg-indigo-600 p-2">
        <Bot size={22} className="text-white" />
      </div>

      {/* Title */}
      <div className="min-w-0 flex-1">

        <h2 className="truncate text-sm font-semibold text-white">
          AI LeetCode Debugger
        </h2>


      </div>

      {/* Refresh context */}
      <button
        type="button"
        title="Refresh problem context"
        aria-label="Refresh problem context"
        onClick={onRefresh}
        disabled={loading}
        className="cursor-pointer rounded-md p-2 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50"
      >
        <RefreshCw
          size={17}
          className={loading ? "animate-spin" : ""}
        />
      </button>

      {/* Minimize or maximize */}
      <button
        type="button"
        title={minimized ? "Maximize" : "Minimize"}
        aria-label={minimized ? "Maximize" : "Minimize"}
        onClick={onMinimize}
        className="cursor-pointer rounded-md p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
      >
        {minimized ? (
          <Maximize2 size={17} />
        ) : (
          <Minus size={17} />
        )}
      </button>

      {/* Close window */}
      <button
        type="button"
        title="Close debugger"
        aria-label="Close debugger"
        onClick={onClose}
        className="cursor-pointer rounded-md p-2 text-slate-400 hover:bg-red-500/20 hover:text-red-400"
      >
        <X size={18} />
      </button>

    </header>
  );
}

export default ChatHeader;
