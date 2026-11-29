import React from 'react';
import { Check, ShoppingBag, UserCheck, MessageSquareShare } from 'lucide-react';
import { StoreConfig } from '../types';
import { EditableText } from './EditableText';

interface FunnelStepperProps {
  currentStep: 1 | 2 | 3;
  storeConfig: StoreConfig;
  onStepClick: (step: 1 | 2 | 3) => void;
  canProceedToStep2: boolean;
  canProceedToStep3: boolean;
  isEditMode?: boolean;
  onUpdateStoreConfig?: (updates: Partial<StoreConfig>) => void;
}

export const FunnelStepper: React.FC<FunnelStepperProps> = ({
  currentStep,
  storeConfig,
  onStepClick,
  canProceedToStep2,
  canProceedToStep3,
  isEditMode = false,
  onUpdateStoreConfig,
}) => {
  const steps = [
    {
      number: 1 as const,
      labelKey: 'step1NavLabel' as const,
      subtitleKey: 'step1NavSubtitle' as const,
      label: storeConfig.step1NavLabel,
      subtitle: storeConfig.step1NavSubtitle,
      icon: ShoppingBag,
      enabled: true,
    },
    {
      number: 2 as const,
      labelKey: 'step2NavLabel' as const,
      subtitleKey: 'step2NavSubtitle' as const,
      label: storeConfig.step2NavLabel,
      subtitle: storeConfig.step2NavSubtitle,
      icon: UserCheck,
      enabled: canProceedToStep2,
    },
    {
      number: 3 as const,
      labelKey: 'step3NavLabel' as const,
      subtitleKey: 'step3NavSubtitle' as const,
      label: storeConfig.step3NavLabel,
      subtitle: storeConfig.step3NavSubtitle,
      icon: MessageSquareShare,
      enabled: canProceedToStep3,
    },
  ];

  return (
    <div className="w-full bg-white border-b border-stone-200 py-3.5 px-4 sm:px-6 shadow-2xs">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const Icon = step.icon;

          return (
            <React.Fragment key={step.number}>
              <div
                className={`flex items-center gap-2.5 text-left group transition-all ${
                  step.enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                }`}
                onClick={() => {
                  if (step.enabled && !isEditMode) {
                    onStepClick(step.number);
                  }
                }}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all shrink-0 ${
                    isCurrent
                      ? 'bg-stone-900 text-white ring-2 ring-emerald-500 ring-offset-2'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-100 text-stone-600 border border-stone-300'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Icon className="w-4 h-4" />}
                </div>

                <div className="hidden sm:block">
                  <div
                    className={`text-xs font-bold leading-tight ${
                      isCurrent ? 'text-stone-900' : isCompleted ? 'text-stone-700' : 'text-stone-600'
                    }`}
                  >
                    <EditableText
                      value={step.label}
                      onSave={(val) => onUpdateStoreConfig?.({ [step.labelKey]: val })}
                      isEditMode={isEditMode}
                      titleTip={`修改步骤${step.number}主标题`}
                    />
                  </div>
                  <div className="text-[11px] text-stone-500 leading-tight mt-0.5">
                    <EditableText
                      value={step.subtitle}
                      onSave={(val) => onUpdateStoreConfig?.({ [step.subtitleKey]: val })}
                      isEditMode={isEditMode}
                      titleTip={`修改步骤${step.number}副标题`}
                    />
                  </div>
                </div>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-[2px] mx-3 sm:mx-6 transition-colors ${
                    currentStep > index + 1 ? 'bg-emerald-500' : 'bg-stone-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
