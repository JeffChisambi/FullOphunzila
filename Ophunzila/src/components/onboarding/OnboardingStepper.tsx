import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export interface Step {
  label: string;
  description: string;
}

interface Props {
  steps:       Step[];
  currentStep: number;
}

export default function OnboardingStepper({ steps, currentStep }: Props) {
  return (
    <div className="w-full">
      {/* Mobile: dots only */}
      <div className="flex sm:hidden items-center justify-center gap-2 mb-6">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`rounded-full transition-all duration-300 ${
              i < currentStep
                ? "w-6 h-2 bg-primary"
                : i === currentStep
                ? "w-8 h-2 bg-primary"
                : "w-2 h-2 bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Desktop: labelled steps */}
      <div className="hidden sm:flex items-center w-full mb-8">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  i < currentStep
                    ? "bg-primary border-primary"
                    : i === currentStep
                    ? "bg-background border-primary"
                    : "bg-background border-border"
                }`}
              >
                {i < currentStep ? (
                  <CheckCircle size={16} className="text-white" />
                ) : (
                  <span
                    className={`text-xs font-bold ${
                      i === currentStep ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </span>
                )}
              </motion.div>
              <span
                className={`text-[10px] font-semibold text-center leading-tight max-w-[60px] ${
                  i <= currentStep ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector */}
            {i < steps.length - 1 && (
              <div className="flex-1 mx-1 mb-4">
                <div className="h-0.5 bg-border relative overflow-hidden rounded-full">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: i < currentStep ? "100%" : "0%" }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
