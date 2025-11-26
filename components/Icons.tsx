import React from 'react';
import { 
  Check, 
  Trash2, 
  Plus, 
  Sparkles, 
  Calendar, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  Loader2,
  Sun,
  Moon
} from 'lucide-react';

export const IconCheck = ({ className }: { className?: string }) => <Check className={className} />;
export const IconTrash = ({ className }: { className?: string }) => <Trash2 className={className} />;
export const IconPlus = ({ className }: { className?: string }) => <Plus className={className} />;
export const IconSparkles = ({ className }: { className?: string }) => <Sparkles className={className} />;
export const IconCalendar = ({ className }: { className?: string }) => <Calendar className={className} />;
export const IconAlert = ({ className }: { className?: string }) => <AlertCircle className={className} />;
export const IconChevronDown = ({ className }: { className?: string }) => <ChevronDown className={className} />;
export const IconChevronUp = ({ className }: { className?: string }) => <ChevronUp className={className} />;
export const IconBrain = ({ className }: { className?: string }) => <BrainCircuit className={className} />;
export const IconLoader = ({ className }: { className?: string }) => <Loader2 className={className} />;
export const IconSun = ({ className }: { className?: string }) => <Sun className={className} />;
export const IconMoon = ({ className }: { className?: string }) => <Moon className={className} />;