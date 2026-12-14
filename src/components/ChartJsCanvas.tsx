import React, { useEffect, useRef } from 'react';
import {
  Chart,
  ChartConfiguration,
  ChartType,
  registerables,
} from 'chart.js';

Chart.register(...registerables);

interface ChartJsCanvasProps {
  type: ChartType;
  data: ChartConfiguration['data'];
  options?: ChartConfiguration['options'];
  className?: string;
}

export const ChartJsCanvas: React.FC<ChartJsCanvasProps> = ({
  type,
  data,
  options,
  className = 'w-full h-full',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    chartInstanceRef.current = new Chart(ctx, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              font: {
                family: 'Sarabun, sans-serif',
                size: 11,
              },
            },
          },
          tooltip: {
            titleFont: { family: 'Sarabun, sans-serif' },
            bodyFont: { family: 'Sarabun, sans-serif' },
          },
        },
        ...options,
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [type, data, options]);

  return (
    <div className={`relative ${className}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};
