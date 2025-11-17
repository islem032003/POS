'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { FaMoneyBillWave, FaChartLine, FaPercentage, FaCreditCard, FaHandHoldingUsd } from 'react-icons/fa';

// Composant DateFilter
function DateFilter({ dateRange, setDateRange }) {
  return (
    <div className="flex gap-4 mb-8">
      <div>
        <label className="block text-sm font-medium mb-1">Date de début</label>
        <input
          type="date"
          value={dateRange.start}
          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
          className="p-2 border rounded w-full"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Date de fin</label>
        <input
          type="date"
          value={dateRange.end}
          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
          className="p-2 border rounded w-full"
        />
      </div>
    </div>
  );
}

// Composant ProfitKPI
function ProfitKPI({ revenue, cost, profit, credit, paid, totalTickets, creditTickets, className = '' }) {
  const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const paidPercentage = totalTickets > 0 ? ((totalTickets - creditTickets) / totalTickets) * 100 : 0;

  return (
    <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${className}`}>
      {/* Chiffre d'affaires payé */}
      <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">CA Payé</p>
            <p className="text-2xl font-bold">
              {paid.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            <p className="text-xs text-gray-500">
              {paidPercentage.toFixed(1)}% des tickets
            </p>
          </div>
          <FaMoneyBillWave className="text-blue-500 text-3xl" />
        </div>
      </div>

      {/* Crédit */}
      <div className="bg-white p-4 rounded-lg shadow border-l-4 border-orange-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">En crédit</p>
            <p className="text-2xl font-bold">
              {credit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            <p className="text-xs text-gray-500">
              {creditTickets} ticket(s) non payé(s)
            </p>
          </div>
          <FaCreditCard className="text-orange-500 text-3xl" />
        </div>
      </div>

      {/* Bénéfice net */}
      <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Bénéfice net</p>
            <p className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {profit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
            </p>
            <p className="text-xs text-gray-500">
              Sur CA payé uniquement
            </p>
          </div>
          <FaChartLine className="text-green-500 text-3xl" />
        </div>
      </div>

      {/* Marge bénéficiaire */}
      <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Marge bénéficiaire</p>
            <p className={`text-2xl font-bold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {profitMargin.toFixed(2)}%
            </p>
            <p className="text-xs text-gray-500">
              (Bénéfice / CA payé)
            </p>
          </div>
          <FaPercentage className="text-purple-500 text-3xl" />
        </div>
      </div>
    </div>
  );
}

// Chargement dynamique des graphiques
const SalesChart = dynamic(() => import('./components/SalesChart'), { 
  ssr: false,
  loading: () => <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
});

const StockChart = dynamic(() => import('./components/StockChart'), { 
  ssr: false,
  loading: () => <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
});

const ProfitChart = dynamic(() => import('./components/ProfitChart'), { 
  ssr: false,
  loading: () => <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
});

export default function StatistiquesPage() {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/stats?startDate=${dateRange.start}&endDate=${dateRange.end}`
        );
        if (!res.ok) throw new Error('Erreur de chargement des données');
        const data = await res.json();
        setStats(data);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [dateRange]);

  return (
    <div className="container mx-auto p-4 pl-72"> {/* pl-72 pour accommoder la sidebar */}
      <h1 className="text-2xl font-bold mb-6">Tableau de Bord Statistique</h1>
      
      <DateFilter dateRange={dateRange} setDateRange={setDateRange} />
      
      {/* Section KPI */}
      {stats && (
        <ProfitKPI 
          revenue={stats.totals?.revenue || 0}
          cost={stats.totals?.cost || 0}
          profit={stats.totals?.profit || 0}
          credit={stats.totals?.credit || 0}
          paid={stats.totals?.paid || 0}
          totalTickets={stats.totals?.total_tickets || 0}
          creditTickets={stats.totals?.credit_tickets || 0}
          className="mb-8"
        />
      )}

      {/* État de chargement */}
      {loading && (
        <div className="space-y-8">
          <div className="text-center py-8">Chargement des données...</div>
          <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
          <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
          <div className="h-80 bg-gray-100 rounded animate-pulse"></div>
        </div>
      )}

      {/* Erreur */}
      {error && (
        <div className="text-center py-8 text-red-500">
          {error} - Veuillez réessayer
        </div>
      )}

      {/* Affichage des données */}
      {stats && !loading && !error && (
        <div className="grid grid-cols-1 gap-8">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Statistiques des Ventes</h2>
            <SalesChart data={stats.sales} />
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Statistiques des Stocks</h2>
            <StockChart data={stats.stock} />
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Statistiques des Bénéfices</h2>
            <ProfitChart data={stats.profit} />
          </div>
        </div>
      )}
    </div>
  );
}