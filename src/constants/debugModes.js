
import {
  Bug,
  Lightbulb,
  BookOpen,
  Zap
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
