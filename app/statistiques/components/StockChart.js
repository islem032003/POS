'use client';

import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

export default function StockChart({ data }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    const allProducts = [...data.emballes, ...data.vrac];
    const labels = allProducts.map(item => item.produit);
    const stockData = allProducts.map(item => item.total_stock);
    const valueData = allProducts.map(item => item.stock_value);

    const ctx = chartRef.current.getContext('2d');
    
    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Quantité en Stock',
            data: stockData,
            backgroundColor: 'rgba(255, 159, 64, 0.5)',
            borderColor: 'rgba(255, 159, 64, 1)',
            borderWidth: 1,
            yAxisID: 'y'
          },
          {
            label: 'Valeur du Stock (€)',
            data: valueData,
            backgroundColor: 'rgba(153, 102, 255, 0.5)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1,
            type: 'line',
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        scales: {
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'Quantité'
            }
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'Valeur (€)'
            },
            grid: {
              drawOnChartArea: false
            }
          }
        }
      }
    });

    return () => chart.destroy();
  }, [data]);

  return <canvas ref={chartRef} />;
}