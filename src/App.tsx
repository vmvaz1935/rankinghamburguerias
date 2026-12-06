import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  ScatterController,
} from "chart.js";
import { Scatter } from "react-chartjs-2";
import { Search, Info, TrendingUp, Filter, X } from "lucide-react";
import type { BurgerPlace, ValueStatus } from "./types";
import rawData from "./data/burgers.json";

ChartJS.register(LinearScale, PointElement, Tooltip, Legend, ScatterController);

const places = rawData as BurgerPlace[];

function computeStatus(place: BurgerPlace): ValueStatus {
  const expected = 25 + (place.r * 0.35);
  const diff = place.p - expected;
  if (diff < -8) return "good";
  if (diff > 12) return "expensive";
  return "fair";
}

const processed: BurgerPlace[] = places.map((p) => ({
  ...p,
  status: computeStatus(p),
}));

const statusLabel: Record<ValueStatus, string> = {
  good: "Bom Valor",
  fair: "Preço Justo",
  expensive: "Caro",
};

const statusColor: Record<ValueStatus, string> = {
  good: "#3F9D72",
  fair: "#C4A15A",
  expensive: "#D15D4E",
};

export default function App() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ValueStatus>("all");
  const [selected, setSelected] = useState<BurgerPlace | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const filtered = useMemo(() => {
    return processed.filter((p) => {
      const matchSearch = p.n.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === "all" || p.status === filter;
      return matchSearch && matchFilter;
    });
  }, [search, filter]);

  const chartData = {
    datasets: [
      {
        label: "Hamburguerias",
        data: filtered.map((p) => ({ x: p.r, y: p.p, raw: p })),
        backgroundColor: filtered.map((p) => statusColor[p.status!]),
        pointRadius: filtered.map((p) => (selected?.r === p.r ? 9 : 6)),
        pointHoverRadius: 10,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const p = ctx.raw.raw as BurgerPlace;
            return `${p.n} · #${p.r} · R$ ${p.p}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: "Ranking (melhor →)", color: "#A7B0BA" },
        ticks: { color: "#A7B0BA" },
        grid: { color: "#2A2F38" },
      },
      y: {
        title: { display: true, text: "Preço médio (R$)", color: "#A7B0BA" },
        ticks: { color: "#A7B0BA" },
        grid: { color: "#2A2F38" },
      },
    },
    onClick: (_: any, elements: any[]) => {
      if (elements.length > 0) {
        const idx = elements[0].index;
        setSelected(filtered[idx]);
      }
    },
  };

  return (
    <div className="min-h-screen bg-[#0C0E11] text-[#F3F1EA]">
      <header className="border-b border-[#2A2F38] bg-[#16191E]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight flex items-center gap-2">
              <span className="text-2xl">🍔</span>
              Mapa de Valor do Hambúrguer SP
            </h1>
            <p className="text-sm text-[#A7B0BA] mt-0.5">
              Ranking × Preço das 100 melhores hamburguerias de São Paulo
            </p>
          </div>
          <button
            onClick={() => setShowInfo(true)}
            className="p-2 rounded-lg hover:bg-[#1E2229] transition-colors"
            aria-label="Informações"
          >
            <Info size={20} className="text-[#A7B0BA]" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A7B0BA]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar hamburgueria..."
                className="w-full pl-9 pr-3 py-2.5 bg-[#16191E] border border-[#2A2F38] rounded-lg text-sm focus:outline-none focus:border-[#E8A838]"
              />
            </div>
            <div className="flex gap-1 bg-[#16191E] p-1 rounded-lg border border-[#2A2F38]">
              {(["all", "good", "fair", "expensive"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                    filter === f
                      ? "bg-[#E8A838] text-[#0C0E11] font-medium"
                      : "text-[#A7B0BA] hover:text-white"
                  }`}
                >
                  {f === "all" ? "Todos" : statusLabel[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#16191E] border border-[#2A2F38] rounded-2xl p-4 h-[480px]">
            <Scatter data={chartData} options={options} />
          </div>

          <div className="flex items-center gap-4 text-xs text-[#A7B0BA]">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#3F9D72]" /> Bom Valor</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#C4A15A]" /> Preço Justo</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#D15D4E]" /> Caro</span>
            <span className="ml-auto">Toque nos pontos para detalhes</span>
          </div>
        </div>

        <aside className="space-y-4">
          {selected ? (
            <div className="bg-[#16191E] border border-[#2A2F38] rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-[#A7B0BA]">#{selected.r}</div>
                  <h2 className="text-lg font-semibold mt-1">{selected.n}</h2>
                </div>
                <button onClick={() => setSelected(null)} className="p-1 hover:bg-[#1E2229] rounded">
                  <X size={16} />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="bg-[#1E2229] rounded-lg p-3">
                  <div className="text-[#A7B0BA] text-xs">Preço médio</div>
                  <div className="text-xl font-semibold text-[#E8A838]">R$ {selected.p}</div>
                </div>
                <div className="bg-[#1E2229] rounded-lg p-3">
                  <div className="text-[#A7B0BA] text-xs">Valor</div>
                  <div
                    className="text-sm font-medium mt-1"
                    style={{ color: statusColor[selected.status!] }}
                  >
                    {statusLabel[selected.status!]}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-[#A7B0BA] capitalize">
                Tipo: {selected.c}
              </div>
            </div>
          ) : (
            <div className="bg-[#16191E] border border-[#2A2F38] rounded-2xl p-5 text-sm text-[#A7B0BA]">
              Selecione um ponto no gráfico ou um item da lista para ver detalhes.
            </div>
          )}

          <div className="bg-[#16191E] border border-[#2A2F38] rounded-2xl overflow-hidden max-h-[520px] flex flex-col">
            <div className="px-4 py-3 border-b border-[#2A2F38] text-sm font-medium flex items-center gap-2">
              <Filter size={14} />
              {filtered.length} resultados
            </div>
            <div className="overflow-y-auto flex-1">
              {filtered.map((p) => (
                <button
                  key={p.r}
                  onClick={() => setSelected(p)}
                  className={`w-full text-left px-4 py-3 border-b border-[#2A2F38]/60 hover:bg-[#1E2229] transition-colors flex items-center justify-between ${
                    selected?.r === p.r ? "bg-[#1E2229]" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#1E2229] flex items-center justify-center text-xs font-medium">
                      {p.r}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{p.n}</div>
                      <div className="text-xs text-[#A7B0BA] capitalize">{p.c}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">R$ {p.p}</div>
                    <div
                      className="text-[10px] font-medium"
                      style={{ color: statusColor[p.status!] }}
                    >
                      {statusLabel[p.status!]}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {showInfo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#16191E] border border-[#2A2F38] rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp size={18} /> Entenda o Mapa
              </h3>
              <button onClick={() => setShowInfo(false)} className="p-1 hover:bg-[#1E2229] rounded">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#A7B0BA]">
              <p>
                Este gráfico posiciona as <strong className="text-white">100 melhores hamburguerias de São Paulo</strong> segundo o ranking original e o preço médio do cheeseburger / cheese-salada.
              </p>
              <p>
                <strong className="text-[#3F9D72]">Bom Valor</strong> = ranking alto com preço abaixo do esperado.<br />
                <strong className="text-[#C4A15A]">Preço Justo</strong> = relação ranking/preço equilibrada.<br />
                <strong className="text-[#D15D4E]">Caro</strong> = preço acima do que o ranking sugere.
              </p>
              <p className="text-xs">
                Ranking original por @ocritico.antigourmet, @gastronomium e @tasterbr.
              </p>
            </div>
            <button
              onClick={() => setShowInfo(false)}
              className="mt-6 w-full py-2.5 bg-[#E8A838] text-[#0C0E11] rounded-lg font-medium"
            >
              Explorar o Mapa
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
