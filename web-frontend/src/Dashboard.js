import React, { useEffect, useState, useMemo } from 'react';
import { createClient } from './api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard({ auth, refreshToken }) {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const client = createClient(auth.user, auth.pass);
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [s, h] = await Promise.all([
          client
            .get('/summary/latest/')
            .catch((err) =>
              err.response?.status === 404 ? { data: null } : Promise.reject(err)
            ),
          client.get('/history/'),
        ]);
        if (!mounted) return;
        setSummary(s.data);
        setHistory(h.data || []);
      } catch (err) {
        if (!mounted) return;
        setError(
          err.response?.data?.detail ||
            err.message ||
            'Unable to load dashboard data.'
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [auth.user, auth.pass, refreshToken]);

  const typeChartData = useMemo(() => {
    const labels = Object.keys(summary?.type_distribution || {});
    const values = Object.values(summary?.type_distribution || {});
    return {
      labels,
      datasets: [
        {
          label: 'Count',
          data: values,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderRadius: 6,
        },
      ],
    };
  }, [summary]);

  const downloadPdf = async () => {
    setDownloading(true);
    const client = createClient(auth.user, auth.pass);
    try {
      const res = await client.get('/report/pdf/', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'equipment_report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          'Could not download PDF report.'
      );
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <div className="skeleton">Loading dashboard…</div>;

  return (
    <div className="dashboard">
      <div className="panel-header row between center">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Dashboard</h2>
          <p className="muted">
            Stats, distribution, recent uploads, and PDF export.
          </p>
        </div>
        <button
          className="btn secondary"
          onClick={downloadPdf}
          disabled={downloading}
        >
          {downloading ? 'Preparing…' : 'Download PDF'}
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {!summary && (
        <div className="empty">
          <p>No data yet. Upload a CSV to see insights.</p>
        </div>
      )}

      {summary && (
        <>
          <div className="stat-grid">
            <StatCard
              label="Total records"
              value={summary.total_records}
              tone="blue"
            />
            <StatCard
              label="Avg flowrate"
              value={summary.avg_flowrate?.toFixed(2)}
              suffix=" units"
              tone="teal"
            />
            <StatCard
              label="Avg pressure"
              value={summary.avg_pressure?.toFixed(2)}
              suffix=" units"
              tone="amber"
            />
            <StatCard
              label="Avg temperature"
              value={summary.avg_temperature?.toFixed(2)}
              suffix=" °"
              tone="rose"
            />
          </div>

          <div className="chart-card">
            <div className="row between center">
              <div>
                <p className="eyebrow">Distribution</p>
                <h3>Equipment types</h3>
              </div>
            </div>
            {typeChartData.labels.length ? (
              <Bar data={typeChartData} options={chartOptions} />
            ) : (
              <div className="empty">No distribution data yet.</div>
            )}
          </div>
        </>
      )}

      <div className="history-card">
        <div className="row between center">
          <div>
            <p className="eyebrow">Recent datasets</p>
            <h3>Last 5 uploads</h3>
          </div>
        </div>
        {history.length === 0 ? (
          <div className="empty">No uploads yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Uploaded</th>
                <th>Records</th>
                <th>Avg Flow</th>
                <th>Avg Pressure</th>
                <th>Avg Temp</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>
                    {new Date(item.uploaded_at).toLocaleString()}
                  </td>
                  <td>{item.total_records}</td>
                  <td>{item.avg_flowrate.toFixed(2)}</td>
                  <td>{item.avg_pressure.toFixed(2)}</td>
                  <td>{item.avg_temperature.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, suffix = '', tone = 'blue' }) {
  return (
    <div className={`stat-card ${tone}`}>
      <p className="muted tiny">{label}</p>
      <p className="stat-value">
        {value}
        {suffix}
      </p>
    </div>
  );
}

const chartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.raw} items`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { precision: 0 },
      grid: { color: 'rgba(148, 163, 184, 0.2)' },
    },
    x: {
      grid: { display: false },
    },
  },
};
