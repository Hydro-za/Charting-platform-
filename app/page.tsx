"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  Command,
  Compass,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Star,
  TrendingUp,
  X,
} from "lucide-react";
import { MarketChart } from "@/components/market-chart";

const markets = [
  { symbol: "EURUSD", name: "Euro / U.S. Dollar", type: "Forex", price: "1.08432", change: "+0.18%", positive: true },
  { symbol: "GBPUSD", name: "British Pound / U.S. Dollar", type: "Forex", price: "1.27184", change: "-0.12%", positive: false },
  { symbol: "USDJPY", name: "U.S. Dollar / Japanese Yen", type: "Forex", price: "151.284", change: "+0.24%", positive: true },
  { symbol: "XAUUSD", name: "Gold / U.S. Dollar", type: "Commodity", price: "2,361.40", change: "+0.42%", positive: true },
  { symbol: "BTCUSD", name: "Bitcoin / U.S. Dollar", type: "Crypto", price: "67,420.00", change: "-0.86%", positive: false },
  { symbol: "ETHUSD", name: "Ethereum / U.S. Dollar", type: "Crypto", price: "3,518.20", change: "+1.06%", positive: true },
  { symbol: "US500", name: "S&P 500 Index", type: "Index", price: "5,284.60", change: "+0.31%", positive: true },
];

const timeframes = ["1m", "5m", "15m", "1H", "4H", "1D", "1W"];

export default function Home() {
  const [activeSymbol, setActiveSymbol] = useState("EURUSD");
  const [timeframe, setTimeframe] = useState("1H");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [watchlist, setWatchlist] = useState(["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]);
  const [activeTab, setActiveTab] = useState("Watchlist");

  const selected = markets.find((market) => market.symbol === activeSymbol) ?? markets[0];
  const filteredMarkets = useMemo(
    () => markets.filter((market) => `${market.symbol} ${market.name} ${market.type}`.toLowerCase().includes(search.toLowerCase())),
    [search],
  );
  const watchlistMarkets = markets.filter((market) => watchlist.includes(market.symbol));

  function toggleWatchlist(symbol: string) {
    setWatchlist((current) => current.includes(symbol) ? current.filter((item) => item !== symbol) : [...current, symbol]);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Activity size={18} strokeWidth={2.5} /></div>
          <span>chart<span className="brand-light">space</span></span>
          <span className="brand-divider" />
          <span className="workspace-label">Workspace</span>
          <ChevronDown size={14} className="muted-icon" />
        </div>
        <div className="topbar-center">
          <div className="global-search" onClick={() => setSearchOpen(true)} role="button" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && setSearchOpen(true)}>
            <Search size={15} />
            <span>Search markets, symbols...</span>
            <kbd><Command size={10} /> K</kbd>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" aria-label="Notifications"><Bell size={17} /></button>
          <button className="icon-button" aria-label="Settings"><Settings2 size={17} /></button>
          <div className="avatar">D</div>
        </div>
      </header>

      <div className="main-layout">
        <aside className="rail">
          <button className="rail-button active" aria-label="Charts"><TrendingUp size={19} /></button>
          <button className="rail-button" aria-label="Explore"><Compass size={19} /></button>
          <button className="rail-button" aria-label="Watchlist"><Star size={19} /></button>
          <div className="rail-spacer" />
          <button className="rail-button" aria-label="Settings"><Settings2 size={19} /></button>
        </aside>

        <section className="workspace">
          <div className="page-heading">
            <div>
              <div className="eyebrow">MARKETS <ChevronRight size={12} /> CHARTING</div>
              <h1>Market overview</h1>
              <p>Your markets, one clear view.</p>
            </div>
            <button className="outline-button" onClick={() => setSearchOpen(true)}><Plus size={15} /> Add symbol</button>
          </div>

          <div className="market-strip">
            <div className="market-identity">
              <div className="symbol-icon">{activeSymbol.slice(0, 1)}</div>
              <div>
                <div className="symbol-title">{selected.symbol}<span className="market-type">{selected.type}</span></div>
                <div className="symbol-name">{selected.name}</div>
              </div>
              <button className="tiny-icon" onClick={() => toggleWatchlist(activeSymbol)} aria-label="Toggle watchlist">
                <Star size={16} fill={watchlist.includes(activeSymbol) ? "#e6b64b" : "none"} color={watchlist.includes(activeSymbol) ? "#c99528" : "currentColor"} />
              </button>
              <button className="tiny-icon"><ChevronDown size={15} /></button>
            </div>
            <div className="price-summary">
              <strong>{selected.price}</strong>
              <span className={selected.positive ? "positive" : "negative"}>{selected.change}</span>
              <span className="price-period">24h</span>
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-toolbar">
              <div className="timeframe-group">
                {timeframes.map((item) => (
                  <button key={item} className={timeframe === item ? "timeframe active" : "timeframe"} onClick={() => setTimeframe(item)}>{item}</button>
                ))}
                <button className="tiny-icon timeframe-more"><ChevronDown size={13} /></button>
              </div>
              <div className="chart-tools">
                <span className="demo-label"><span /> DEMO DATA</span>
                <button className="tool-button"><SlidersHorizontal size={15} /><span>Indicators</span></button>
                <button className="tool-button"><Settings2 size={15} /></button>
              </div>
            </div>
            <div className="chart-legend">
              <span className="legend-symbol">{selected.symbol}</span>
              <span className="legend-open">O 1.08390</span>
              <span className="legend-high">H 1.08510</span>
              <span className="legend-low">L 1.08342</span>
              <span className="legend-close">C {selected.price}</span>
            </div>
            <MarketChart symbol={activeSymbol} timeframe={timeframe} />
            <div className="chart-footer">
              <span>Illustrative price history · Not live market data</span>
              <span>Chart engine: Lightweight Charts</span>
            </div>
          </div>

          <div className="lower-grid">
            <section className="panel market-panel">
              <div className="panel-heading">
                <div className="tab-list">
                  {["Watchlist", "Markets"].map((tab) => <button key={tab} className={activeTab === tab ? "panel-tab active" : "panel-tab"} onClick={() => setActiveTab(tab)}>{tab}</button>)}
                </div>
                <button className="tiny-icon" onClick={() => setSearchOpen(true)} aria-label="Add to watchlist"><Plus size={16} /></button>
              </div>
              <div className="market-table">
                <div className="table-head"><span>SYMBOL</span><span>LAST PRICE</span><span>24H</span></div>
                {(activeTab === "Watchlist" ? watchlistMarkets : markets).map((market) => (
                  <button key={market.symbol} className={activeSymbol === market.symbol ? "market-row selected" : "market-row"} onClick={() => setActiveSymbol(market.symbol)}>
                    <span className="row-symbol"><span className="mini-market-icon">{market.symbol.slice(0, 1)}</span><span><b>{market.symbol}</b><small>{market.type}</small></span></span>
                    <span className="row-price">{market.price}</span>
                    <span className={market.positive ? "row-change positive" : "row-change negative"}>{market.change}</span>
                  </button>
                ))}
                {activeTab === "Watchlist" && watchlistMarkets.length === 0 && <div className="empty-state">Your watchlist is empty. Add a market to get started.</div>}
              </div>
            </section>

            <section className="panel overview-panel">
              <div className="panel-heading">
                <div><h2>Market snapshot</h2><p>Quick view of the selected market</p></div>
                <button className="tiny-icon"><ChevronRight size={16} /></button>
              </div>
              <div className="snapshot-content">
                <div className="snapshot-line"><span>Asset class</span><b>{selected.type}</b></div>
                <div className="snapshot-line"><span>Selected timeframe</span><b>{timeframe}</b></div>
                <div className="snapshot-line"><span>Watchlist status</span><b>{watchlist.includes(activeSymbol) ? "Added" : "Not added"}</b></div>
                <div className="snapshot-note"><Activity size={15} /><span>Live quotes and exchange-specific data will be enabled after a market-data provider is configured.</span></div>
              </div>
            </section>
          </div>
          <footer className="app-footer"><span>Chartspace <span className="footer-dot">·</span> Phase 1 foundation</span><span>Data shown is illustrative</span></footer>
        </section>
      </div>

      {searchOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSearchOpen(false)}>
          <div className="search-modal">
            <div className="search-modal-input"><Search size={17} /><input autoFocus placeholder="Search symbol, asset or market..." value={search} onChange={(event) => setSearch(event.target.value)} /><button onClick={() => { setSearchOpen(false); setSearch(""); }} aria-label="Close search"><X size={17} /></button></div>
            <div className="search-caption">AVAILABLE MARKETS</div>
            <div className="search-results">
              {filteredMarkets.map((market) => (
                <button key={market.symbol} className="search-result" onClick={() => { setActiveSymbol(market.symbol); setSearchOpen(false); setSearch(""); }}>
                  <span className="mini-market-icon">{market.symbol.slice(0, 1)}</span><span className="search-result-name"><b>{market.symbol}</b><small>{market.name}</small></span><span className="search-result-type">{market.type}</span><button className="result-star" onClick={(event) => { event.stopPropagation(); toggleWatchlist(market.symbol); }} aria-label="Toggle watchlist"><Star size={15} fill={watchlist.includes(market.symbol) ? "#e6b64b" : "none"} /></button>
                </button>
              ))}
              {filteredMarkets.length === 0 && <div className="empty-state">No matching markets found.</div>}
            </div>
            <div className="search-modal-footer">Select a market to open its chart</div>
          </div>
        </div>
      )}
    </main>
  );
}