import type { ReactNode } from "react";
import { 
  Ruler, Book, Dna, FlaskConical, Telescope, Globe, Calculator, GraduationCap 
} from "lucide-react";

import AgricultureIcon from "@/assets/customIcons/subjecticons/AgricultureIcon";
import ChemistryIcon from "@/assets/customIcons/subjecticons/ChemistryIcon";
import HistoryIcon from "@/assets/customIcons/subjecticons/HistoryIcon";
import GeographyIcon from "@/assets/customIcons/subjecticons/GeographyIcon";
import PhysicsIcon from "@/assets/customIcons/subjecticons/PhysicsIcon";
import EnglishIcon from "@/assets/customIcons/subjecticons/EnglishIcon";
import BiologyIcon from "@/assets/customIcons/subjecticons/BiologyIcon";
import MathematicsIcon from "@/assets/customIcons/subjecticons/MathematicsIcon";

export interface CourseStyle {
  icon:       ReactNode;
  color:      string;
  iconBg:     string;
  accentText: string;
  barColor:   string;
  badge:      string;
}

const STYLES: CourseStyle[] = [
  {
    icon: <Ruler className="w-6 h-6 text-blue-600" />,
    color: "border-blue-100 bg-blue-50 dark:border-blue-800/30 dark:bg-blue-950/40",
    iconBg: "bg-blue-100 dark:bg-blue-900/40",
    accentText: "text-blue-700 dark:text-blue-300",
    barColor: "hsl(217,91%,60%)",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },
  {
    icon: <Book className="w-6 h-6 text-purple-600" />,
    color: "border-purple-100 bg-purple-50 dark:border-purple-800/30 dark:bg-purple-950/40",
    iconBg: "bg-purple-100 dark:bg-purple-900/40",
    accentText: "text-purple-700 dark:text-purple-300",
    barColor: "hsl(271,91%,65%)",
    badge: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  },
  {
    icon: <Dna className="w-6 h-6 text-green-600" />,
    color: "border-green-100 bg-green-50 dark:border-green-800/30 dark:bg-green-950/40",
    iconBg: "bg-green-100 dark:bg-green-900/40",
    accentText: "text-green-700 dark:text-green-300",
    barColor: "hsl(160,63%,32%)",
    badge: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },
  {
    icon: <FlaskConical className="w-6 h-6 text-orange-600" />,
    color: "border-orange-100 bg-orange-50 dark:border-orange-800/30 dark:bg-orange-950/40",
    iconBg: "bg-orange-100 dark:bg-orange-900/40",
    accentText: "text-orange-700 dark:text-orange-300",
    barColor: "hsl(36,95%,54%)",
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  },
  {
    icon: <Telescope className="w-6 h-6 text-cyan-600" />,
    color: "border-cyan-100 bg-cyan-50 dark:border-cyan-800/30 dark:bg-cyan-950/40",
    iconBg: "bg-cyan-100 dark:bg-cyan-900/40",
    accentText: "text-cyan-700 dark:text-cyan-300",
    barColor: "hsl(190,70%,45%)",
    badge: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300",
  },
  {
    icon: <Globe className="w-6 h-6 text-teal-600" />,
    color: "border-teal-100 bg-teal-50 dark:border-teal-800/30 dark:bg-teal-950/40",
    iconBg: "bg-teal-100 dark:bg-teal-900/40",
    accentText: "text-teal-700 dark:text-teal-300",
    barColor: "hsl(170,70%,35%)",
    badge: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  },
  {
    icon: <Calculator className="w-6 h-6 text-rose-600" />,
    color: "border-rose-100 bg-rose-50 dark:border-rose-800/30 dark:bg-rose-950/40",
    iconBg: "bg-rose-100 dark:bg-rose-900/40",
    accentText: "text-rose-700 dark:text-rose-300",
    barColor: "hsl(350,89%,60%)",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  },
];

export function getCourseStyle(title: string, index: number): CourseStyle {
  const t = title.toLowerCase();
  
  if (t.includes("physic")) {
    return {
      icon: <PhysicsIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("chem") || t.includes("science")) {
    return {
      icon: <ChemistryIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("geography") || t.includes("geo")) {
    return {
      icon: <GeographyIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("history") || t.includes("social")) {
    return {
      icon: <HistoryIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("agri")) {
    return {
      icon: <AgricultureIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }

  if (t.includes("math")) {
    return {
      icon: <MathematicsIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("english") || t.includes("chichewa") || t.includes("chewa")) {
    return {
      icon: <EnglishIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  if (t.includes("bio")) {
    return {
      icon: <BiologyIcon size={24} active />,
      color: "border-primary/20 bg-primary/5 dark:border-primary/30 dark:bg-primary/5",
      iconBg: "bg-primary/10 dark:bg-primary/20",
      accentText: "text-primary",
      barColor: "#0d7f73",
      badge: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary",
    };
  }
  
  return STYLES[index % STYLES.length];
}
