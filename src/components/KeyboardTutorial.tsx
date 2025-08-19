import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Hand } from "lucide-react";

interface KeyboardTutorialProps {
  open: boolean;
  onComplete: () => void;
}

// Define the key sequence and finger assignments
const keySequence = [
  {
    key: "a",
    finger: "Left Pinky",
    position: "Home Row",
    description: "Place your left pinky on the A key",
  },
  {
    key: "s",
    finger: "Left Ring",
    position: "Home Row",
    description: "Place your left ring finger on the S key",
  },
  {
    key: "d",
    finger: "Left Middle",
    position: "Home Row",
    description: "Place your left middle finger on the D key",
  },
  {
    key: "f",
    finger: "Left Index",
    position: "Home Row",
    description: "Place your left index finger on the F key",
  },
  {
    key: " ",
    finger: "Left Thumb",
    position: "Space Bar",
    description: "Use your left thumb for the space bar",
  },
  {
    key: " ",
    finger: "Right Thumb",
    position: "Space Bar",
    description: "You can also use your right thumb for space",
  },
  {
    key: "j",
    finger: "Right Index",
    position: "Home Row",
    description: "Place your right index finger on the J key",
  },
  {
    key: "k",
    finger: "Right Middle",
    position: "Home Row",
    description: "Place your right middle finger on the K key",
  },
  {
    key: "l",
    finger: "Right Ring",
    position: "Home Row",
    description: "Place your right ring finger on the L key",
  },
  {
    key: ";",
    finger: "Right Pinky",
    position: "Home Row",
    description: "Place your right pinky on the semicolon key",
  },
];

const KeyboardTutorial: React.FC<KeyboardTutorialProps> = ({
  open,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [isListening, setIsListening] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!open) return;

    setIsListening(true);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isListening) return;

      const key = event.key.toLowerCase();
      const currentKey = keySequence[currentStep];

      // Handle space bar specially since it's used twice
      if (currentKey.key === " " && key === " ") {
        const newCompleted = new Set(completedSteps);
        newCompleted.add(currentStep);
        setCompletedSteps(newCompleted);
        setPressedKeys(new Set([...pressedKeys, key]));

        if (currentStep < keySequence.length - 1) {
          setCurrentStep(currentStep + 1);
        }
        return;
      }

      // Handle regular keys
      if (key === currentKey.key && !completedSteps.has(currentStep)) {
        const newCompleted = new Set(completedSteps);
        newCompleted.add(currentStep);
        setCompletedSteps(newCompleted);
        setPressedKeys(new Set([...pressedKeys, key]));

        if (currentStep < keySequence.length - 1) {
          setCurrentStep(currentStep + 1);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, currentStep, isListening, completedSteps, pressedKeys]);

  // Check if tutorial is complete
  const isComplete = completedSteps.size === keySequence.length;
  const progress = (completedSteps.size / keySequence.length) * 100;

  const handleComplete = () => {
    setIsListening(false);
    onComplete();
  };

  const getKeyColor = (keyChar: string, stepIndex: number) => {
    if (completedSteps.has(stepIndex))
      return "bg-green-500 text-white border-green-400";
    if (stepIndex === currentStep)
      return "bg-blue-500 text-white border-blue-400 animate-pulse";
    return "bg-gray-600 text-gray-300 border-gray-500";
  };

  const getFingerColor = (finger: string) => {
    const colors = {
      "Left Pinky": "text-pink-400",
      "Left Ring": "text-yellow-400",
      "Left Middle": "text-green-400",
      "Left Index": "text-blue-400",
      "Left Thumb": "text-purple-400",
      "Right Thumb": "text-purple-400",
      "Right Index": "text-blue-400",
      "Right Middle": "text-green-400",
      "Right Ring": "text-yellow-400",
      "Right Pinky": "text-pink-400",
    };
    return colors[finger] || "text-white";
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-4xl bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 border-white/20 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Hand className="w-6 h-6 text-yellow-400" />
            Keyboard Finger Placement Tutorial
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-blue-200">
              <span>Tutorial Progress</span>
              <span>
                {completedSteps.size}/{keySequence.length} keys mastered
              </span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>

          {/* Current Instruction */}
          {!isComplete && (
            <div className="bg-white/10 backdrop-blur border-white/20 rounded-lg p-6 text-center">
              <h3 className="text-xl font-bold mb-2">
                Step {currentStep + 1} of {keySequence.length}
              </h3>
              <div
                className={`text-6xl font-bold mb-4 ${getFingerColor(
                  keySequence[currentStep].finger
                )}`}
              >
                {keySequence[currentStep].key === " "
                  ? "␣"
                  : keySequence[currentStep].key.toUpperCase()}
              </div>
              <p className="text-lg mb-2">
                {keySequence[currentStep].description}
              </p>
              <p
                className={`font-semibold ${getFingerColor(
                  keySequence[currentStep].finger
                )}`}
              >
                {keySequence[currentStep].finger} -{" "}
                {keySequence[currentStep].position}
              </p>
              <p className="text-sm text-blue-300 mt-4">
                Press the{" "}
                <kbd className="bg-blue-600 px-2 py-1 rounded font-mono">
                  {keySequence[currentStep].key === " "
                    ? "SPACE"
                    : keySequence[currentStep].key.toUpperCase()}
                </kbd>{" "}
                key to continue
              </p>
            </div>
          )}

          {/* Completion Message */}
          {isComplete && (
            <div className="bg-gradient-to-r from-green-600 to-blue-600 border-green-500/50 rounded-lg p-6 text-center animate-bounce">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-300" />
              <h3 className="text-2xl font-bold text-white mb-2">
                🎉 Excellent Work!
              </h3>
              <p className="text-green-100 mb-4">
                You've mastered the basic finger placement! You're ready to
                start your typing journey.
              </p>
              <Button
                onClick={handleComplete}
                className="bg-white/20 hover:bg-white/30 text-white font-bold px-8 py-3"
              >
                Start Learning!
              </Button>
            </div>
          )}

          {/* Visual Keyboard */}
          <div className="bg-white/5 backdrop-blur border-white/20 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-center">
              Keyboard Layout
            </h3>

            {/* Top Row */}
            <div className="flex justify-center gap-1 mb-2">
              {["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"].map(
                (key, index) => {
                  const stepIndex = keySequence.findIndex(
                    (step) => step.key === key
                  );
                  return (
                    <div
                      key={key}
                      className={`w-12 h-12 flex items-center justify-center border-2 rounded text-lg font-bold ${
                        stepIndex >= 0
                          ? getKeyColor(key, stepIndex)
                          : "bg-gray-700 text-gray-400 border-gray-600"
                      }`}
                    >
                      {key.toUpperCase()}
                    </div>
                  );
                }
              )}
            </div>

            {/* Home Row */}
            <div className="flex justify-center gap-1 mb-2">
              {["a", "s", "d", "f", "g", "h", "j", "k", "l", ";"].map(
                (key, index) => {
                  const stepIndex = keySequence.findIndex(
                    (step) => step.key === key
                  );
                  return (
                    <div
                      key={key}
                      className={`w-12 h-12 flex items-center justify-center border-2 rounded text-lg font-bold ${
                        stepIndex >= 0
                          ? getKeyColor(key, stepIndex)
                          : "bg-gray-700 text-gray-400 border-gray-600"
                      }`}
                    >
                      {key === ";" ? ";" : key.toUpperCase()}
                    </div>
                  );
                }
              )}
            </div>

            {/* Bottom Row */}
            <div className="flex justify-center gap-1 mb-4">
              {["z", "x", "c", "v", "b", "n", "m"].map((key, index) => {
                const stepIndex = keySequence.findIndex(
                  (step) => step.key === key
                );
                return (
                  <div
                    key={key}
                    className={`w-12 h-12 flex items-center justify-center border-2 rounded text-lg font-bold ${
                      stepIndex >= 0
                        ? getKeyColor(key, stepIndex)
                        : "bg-gray-700 text-gray-400 border-gray-600"
                    }`}
                  >
                    {key.toUpperCase()}
                  </div>
                );
              })}
            </div>

            {/* Space Bar */}
            <div className="flex justify-center">
              <div
                className={`w-64 h-12 flex items-center justify-center border-2 rounded text-lg font-bold ${
                  keySequence.findIndex((step) => step.key === " ") <=
                  currentStep
                    ? "bg-purple-500 text-white border-purple-400"
                    : "bg-gray-700 text-gray-400 border-gray-600"
                }`}
              >
                SPACE BAR
              </div>
            </div>
          </div>

          {/* Finger Guide */}
          <div className="bg-white/5 backdrop-blur border-white/20 rounded-lg p-4">
            <h3 className="text-lg font-bold mb-3 text-center">
              Finger Assignment Guide
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2 text-blue-200">Left Hand:</h4>
                <ul className="space-y-1">
                  <li>
                    <span className="text-pink-400">Pinky:</span> A, Q, Z
                  </li>
                  <li>
                    <span className="text-yellow-400">Ring:</span> S, W, X
                  </li>
                  <li>
                    <span className="text-green-400">Middle:</span> D, E, C
                  </li>
                  <li>
                    <span className="text-blue-400">Index:</span> F, R, V, G, T,
                    B
                  </li>
                  <li>
                    <span className="text-purple-400">Thumb:</span> Space Bar
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-blue-200">
                  Right Hand:
                </h4>
                <ul className="space-y-1">
                  <li>
                    <span className="text-purple-400">Thumb:</span> Space Bar
                  </li>
                  <li>
                    <span className="text-blue-400">Index:</span> J, Y, N, H, U,
                    M
                  </li>
                  <li>
                    <span className="text-green-400">Middle:</span> K, I, ,
                  </li>
                  <li>
                    <span className="text-yellow-400">Ring:</span> L, O, .
                  </li>
                  <li>
                    <span className="text-pink-400">Pinky:</span> ;, P, /
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              💡 Pro Tips:
            </h3>
            <ul className="text-sm space-y-1 text-blue-200">
              <li>• Keep your wrists straight and hands relaxed</li>
              <li>• Always return fingers to home row position (ASDF JKL;)</li>
              <li>• Don't look at the keyboard - trust your muscle memory</li>
              <li>• Start slow and focus on accuracy first</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default KeyboardTutorial;
