
import {
  Bug,
  Lightbulb,
  BookOpen,
  Zap,
  LoaderCircle
} from "lucide-react";

// Available assistance actions
export const DEBUG_MODES = [
  {
    id: "debug",
    label: "Debug Code",
    description: "Find and fix bugs",
    prompt: "Debug my current solution and identify the errors.",
    icon: Bug
  },
  {
    id: "hint",
    label: "Get Hints",
    description: "Solve with guidance",
    prompt: "Give me hints without revealing the complete solution.",
    icon: Lightbulb
  },
  {
    id: "explain",
    label: "Explain Approach",
    description: "Understand your code",
    prompt: "Explain my current approach, including its time and space complexity.",
    icon: BookOpen
  },
  {
    id: "optimize",
    label: "Optimise Code",
    description: "Improve efficiency",
    prompt: "Suggest improvements to the time and space complexity of my current solution.",
    icon: Zap
  }
];

function DebugModes({
  selectedMode,
  onModeAction,
  disabled,
  sending
}) {

  return (
    <div className="mt-3">

      <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
        Quick Actions
      </h3>

      <div className="grid grid-cols-2 gap-2">

        {DEBUG_MODES.map(mode => {

          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          const isProcessing = sending && isSelected;

          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeAction(mode.id)}
              disabled={disabled || sending}
              aria-busy={isProcessing}
              className={`
                min-w-0 cursor-pointer rounded-lg
                border p-3 text-left transition-colors
                disabled:cursor-not-allowed
                disabled:opacity-60

                ${isSelected
                  ? "border-indigo-400 bg-indigo-500/20"
                  : "border-slate-700 bg-slate-800 hover:border-indigo-400"}
              `}
            >

              <div className="flex items-center gap-2">

                {isProcessing ? (

                  <LoaderCircle
                    size={17}
                    className="shrink-0 animate-spin text-indigo-400"
                  />

                ) : (

                  <Icon
                    size={17}
                    className={`shrink-0 ${
                      isSelected
                        ? "text-indigo-400"
                        : "text-slate-400"
                    }`}
                  />

                )}

                <span className="text-xs font-medium text-white">
                  {mode.label}
                </span>

              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                {isProcessing
                  ? "Processing..."
                  : mode.description}
              </p>

            </button>
          );
        })}

      </div>

    </div>
  );
}

export default DebugModes;
