'use client';

import { FaMoneyBillWave, FaChartLine, FaPercentage, FaCreditCard, FaHandHoldingUsd } from 'react-icons/fa';

export default function ProfitKPI({ revenue, cost, profit, credit, paid, totalTickets, creditTickets, className = '' }) {
  const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const paidPercentage = totalTickets > 0 ? (paid / (paid + credit)) * 100 : 0;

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
              {paidPercentage.toFixed(1)}% du total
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
              Sur CA payé uniquement
            </p>
          </div>
          <FaPercentage className="text-purple-500 text-3xl" />
        </div>
      </div>
    </div>
  );
}