import React from "react";
import { ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

interface ResponsiveChartWrapperProps {
  children: React.ReactElement;
  className?: string;
  minHeight?: number;
  maxHeight?: number;
  aspectRatio?: "auto" | "square" | "wide" | "tall";
}

const aspectRatioClasses = {
  auto: "",
  square: "aspect-square",
  wide: "aspect-video",
  tall: "aspect-[3/4]"
};

export const ResponsiveChartWrapper: React.FC<ResponsiveChartWrapperProps> = ({
  children,
  className,
  minHeight = 300,
  maxHeight = 500,
  aspectRatio = "auto"
}) => {
  const baseClasses = cn(
    "w-full",
    aspectRatio !== "auto" && aspectRatioClasses[aspectRatio],
    className
  );

  const containerStyle = aspectRatio === "auto" ? {
    minHeight: `${minHeight}px`,
    maxHeight: `${maxHeight}px`,
    height: "100%"
  } : {};

  return (
    <div className={baseClasses} style={containerStyle}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
};

interface ChartConfigOptions {
  showLegend?: boolean;
  compactLabels?: boolean;
  rotateLabels?: boolean;
  fontSize?: "sm" | "base" | "lg";
}

export const getResponsiveChartConfig = (options: ChartConfigOptions = {}) => {
  const {
    showLegend = true,
    compactLabels = false,
    rotateLabels = true,
    fontSize = "sm"
  } = options;

  const fontSizeMap = {
    sm: 11,
    base: 12,
    lg: 14
  };

  return {
    margin: { 
      top: 20, 
      right: 30, 
      left: 20, 
      bottom: rotateLabels ? 80 : 40 
    },
    xAxisProps: {
      angle: rotateLabels ? -35 : 0,
      textAnchor: rotateLabels ? "end" : "middle",
      height: rotateLabels ? 80 : 40,
      fontSize: fontSizeMap[fontSize],
      interval: compactLabels ? "preserveStartEnd" : 0
    },
    yAxisProps: {
      fontSize: fontSizeMap[fontSize]
    },
    tooltipProps: {
      labelStyle: { color: '#374151' },
      contentStyle: { 
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '6px'
      }
    },
    legendProps: showLegend ? {
      wrapperStyle: { paddingTop: '10px' }
    } : undefined
  };
};

export const truncateLabel = (label: string, maxLength: number = 15): string => {
  if (label.length <= maxLength) return label;
  return label.substring(0, maxLength - 3) + '...';
};

export const adaptLabelForScreenSize = (label: string, fullLabel?: string): string => {
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
  
  if (screenWidth < 640) { // Mobile
    return truncateLabel(label, 8);
  } else if (screenWidth < 768) { // Tablet
    return truncateLabel(label, 12);
  } else {
    return fullLabel || label;
  }
};

export default ResponsiveChartWrapper;