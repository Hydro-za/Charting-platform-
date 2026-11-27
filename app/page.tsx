"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, Bell, ChevronDown, ChevronRight, Command, Compass, Plus, Search,
  Settings2, SlidersHorizontal, Star, TrendingUp, X, Pencil, Save, Trash2,
  MousePointer2, Minus, LineChart, Check,
} from "lucide-react";
import { MarketChart } from "@/components/market-chart";

type Indicator = "SMA 20" | "EMA 50";
type DrawingTool = "cursor" | "horizontal" | "trendline";
type SavedLayout = { id: string; name: string; symbol: string; timeframe: string; indicators: Indicator[] };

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
const layoutStorageKey = "chartspace-saved-layouts";

export default function Home() {
  const [activeSymbol, setActiveSymbol] = useState("EURUSD");
  const [timeframe, setTimeframe] = useState("1H");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [watchlist, setWatchlist] = useState(["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]);
  const [activeTab, setActiveTab] = useState("Watchlist");
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [drawingMenuOpen, setDrawingMenuOpen] = useState(false);
  const layoutsLoadedRef = useMemo(() => ({ current: false }), []);
  const [drawingTool, setDrawingTool] = useState<DrawingTool>("cursor");
  const [clearDrawingsToken, setClearDrawingsToken] = useState(0);
  const [savedLayouts, setSavedLayouts] = useState<SavedLayout[]>([]);
  const [layoutChoice, setLayoutChoice] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(layoutStorageKey);
      if (saved) setSavedLayouts(JSON.parse(saved) as SavedLayout[]);
      layoutsLoadedRef.current = true;
    } catch { setSavedLayouts([]); layoutsLoadedRef.current = true; }
  }, []);

  useEffect(() => {
    if (!layoutsLoadedRef.current) return;
    try { localStorage.setItem(layoutStorageKey, JSON.stringify(savedLayouts)); } catch { /* storage may be unavailable */ }
  }, [savedLayouts, layoutsLoadedRef]);

  const selected = markets.find((market) => market.symbol === activeSymbol) ?? markets[0];
  const filteredMarkets = useMemo(
    () => markets.filter((market) => `${market.symbol} ${market.name} ${market.type}`.toLowerCase().includes(search.toLowerCase())),
    [search],
  );
  const watchlistMarkets = markets.filter((market) => watchlist.includes(market.symbol));

  function toggleWatchlist(symbol: string) {
    setWatchlist((current) => current.includes(symbol) ? current.filter((item) => item !== symbol) : [...current, symbol]);
  }
  function toggleIndicator(indicator: Indicator) {
    setIndicators((current) => current.includes(indicator) ? current.filter((item) => item !== indicator) : [...current, indicator]);
  }
  function saveLayout() {
    const name = window.prompt("Name this chart layout");
    if (!name?.trim()) return;
    const layout: SavedLayout = { id: `${Date.now()}`, name: name.trim(), symbol: activeSymbol, timeframe, indicators };
    setSavedLayouts((current) => [...current, layout]);
    setLayoutChoice(layout.id);
  }
  function loadLayout(id: string) {
    setLayoutChoice(id);
    const layout = savedLayouts.find((item) => item.id === id);
    if (!layout) return;
    setActiveSymbol(layout.symbol);
    setTimeframe(layout.timeframe);
    setIndicators(layout.indicators);
    setDrawingTool("cursor");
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
            <Search size={15} /><span>Search markets, symbols...</span><kbd><Command size={10} /> K</kbd>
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
            <div><div className="eyebrow">MARKETS <ChevronRight size={12} /> CHARTING</div><h1>Market overview</h1><p>Your markets, one clear view.</p></div>
            <button className="outline-button" onClick={() => setSearchOpen(true)}><Plus size={15} /> Add symbol</button>
          </div>

          <div className="market-strip">
            <div className="market-identity">
              <div className="symbol-icon">{activeSymbol.slice(0, 1)}</div>
              <div><div className="symbol-title">{selected.symbol}<span className="market-type">{selected.type}</span></div><div className="symbol-name">{selected.name}</div></div>
              <button className="tiny-icon" onClick={() => toggleWatchlist(activeSymbol)} aria-label="Toggle watchlist"><Star size={16} fill={watchlist.includes(activeSymbol) ? "#e6b64b" : "none"} color={watchlist.includes(activeSymbol) ? "#c99528" : "currentColor"} /></button>
            </div>
            <div className="price-summary"><strong>{selected.price}</strong><span className={selected.positive ? "positive" : "negative"}>{selected.change}</span><span className="price-period">24h</span></div>
          </div>

          <div className="chart-card">
            <div className="chart-toolbar">
              <div className="timeframe-group">
                {timeframes.map((item) => <button key={item} className={timeframe === item ? "timeframe active" : "timeframe"} onClick={() => setTimeframe(item)}>{item}</button>)}
              </div>
              <div className="chart-tools">
                <span className="demo-label"><span /> DEMO DATA</span>
                <div className="tool-menu-wrap">
                  <button className={indicatorsOpen ? "tool-button tool-active" : "tool-button"} onClick={() => setIndicatorsOpen((open) => !open)}><SlidersHorizontal size={15} /><span>Indicators</span><ChevronDown size={12} /></button>
                  {indicatorsOpen && <div className="tool-popover"><div className="popover-title">OVERLAY INDICATORS</div>
                    {(["SMA 20", "EMA 50"] as Indicator[]).map((indicator) => <button key={indicator} className="indicator-option" onClick={() => toggleIndicator(indicator)}><span className={indicators.includes(indicator) ? "indicator-check checked" : "indicator-check"}>{indicators.includes(indicator) && <Check size={11} />}</span><span>{indicator}</span></button>)}
                    <p>Calculated from the displayed chart series.</p>
                  </div>}
                </div>
                <div className="tool-menu-wrap">
                  <button className={drawingTool !== "cursor" ? "tool-button tool-active" : "tool-button"} onClick={() => setDrawingMenuOpen((open) => !open)}><Pencil size={15} /><span>Draw</span><ChevronDown size={12} /></button>
                  {drawingMenuOpen && <div className="tool-popover drawing-popover">
                    <div className="popover-title">DRAWING TOOLS</div>
                    <button className="indicator-option" onClick={() => { setDrawingTool("cursor"); setDrawingMenuOpen(false); }}><MousePointer2 size={14} /><span>Cursor</span>{drawingTool === "cursor" && <Check size={13} />}</button>
                    <button className="indicator-option" onClick={() => { setDrawingTool("horizontal"); setDrawingMenuOpen(false); }}><Minus size={14} /><span>Horizontal line</span>{drawingTool === "horizontal" && <Check size={13} />}</button>
                    <button className="indicator-option" onClick={() => { setDrawingTool("trendline"); setDrawingMenuOpen(false); }}><LineChart size={14} /><span>Trendline</span>{drawingTool === "trendline" && <Check size={13} />}</button>
                    <button className="indicator-option clear-option" onClick={() => { setClearDrawingsToken((value) => value + 1); setDrawingMenuOpen(false); }}><Trash2 size={14} /><span>Clear drawings</span></button>
                  </div>}
                </div>
                <button className="tool-button save-layout-button" onClick={saveLayout}><Save size={15} /><span>Save layout</span></button>
              </div>
            </div>
            {savedLayouts.length > 0 && <div className="saved-layout-row"><span>LAYOUT</span><select aria-label="Load saved chart layout" value={layoutChoice} onChange={(event) => loadLayout(event.target.value)}><option value="">Current chart</option>{savedLayouts.map((layout) => <option key={layout.id} value={layout.id}>{layout.name}</option>)}</select><button onClick={() => { if (layoutChoice) { setSavedLayouts((current) => current.filter((layout) => layout.id !== layoutChoice)); setLayoutChoice(""); } }} disabled={!layoutChoice} aria-label="Delete selected saved layout"><Trash2 size={13} /></button></div>}
            <div className="chart-legend"><span className="legend-symbol">{selected.symbol}</span><span className="legend-open">Illustrative OHLC series</span>{indicators.map((indicator) => <span key={indicator} className={indicator === "SMA 20" ? "indicator-legend sma-legend" : "indicator-legend ema-legend"}>{indicator}</span>)}</div>
            <MarketChart symbol={activeSymbol} timeframe={timeframe} indicators={indicators} drawingTool={drawingTool} clearDrawingsToken={clearDrawingsToken} />
            <div className="chart-footer"><span>Illustrative price history · Not live market data</span><span>Chart engine: Lightweight Charts</span></div>
          </div>

          <div className="lower-grid">
            <section className="panel market-panel">
              <div className="panel-heading"><div className="tab-list">{["Watchlist", "Markets"].map((tab) => <button key={tab} className={activeTab === tab ? "panel-tab active" : "panel-tab"} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div><button className="tiny-icon" onClick={() => setSearchOpen(true)} aria-label="Add to watchlist"><Plus size={16} /></button></div>
              <div className="market-table">
                <div className="table-head"><span>SYMBOL</span><span>LAST PRICE</span><span>24H</span></div>
                {(activeTab === "Watchlist" ? watchlistMarkets : markets).map((market) => <button key={market.symbol} className={activeSymbol === market.symbol ? "market-row selected" : "market-row"} onClick={() => setActiveSymbol(market.symbol)}><span className="row-symbol"><span className="mini-market-icon">{market.symbol.slice(0, 1)}</span><span><b>{market.symbol}</b><small>{market.type}</small></span></span><span className="row-price">{market.price}</span><span className={market.positive ? "row-change positive" : "row-change negative"}>{market.change}</span></button>)}
                {activeTab === "Watchlist" && watchlistMarkets.length === 0 && <div className="empty-state">Your watchlist is empty. Add a market to get started.</div>}
              </div>
            </section>
            <section className="panel overview-panel">
              <div className="panel-heading"><div><h2>Market snapshot</h2><p>Quick view of the selected market</p></div><button className="tiny-icon"><ChevronRight size={16} /></button></div>
              <div className="snapshot-content">
                <div className="snapshot-line"><span>Asset class</span><b>{selected.type}</b></div>
                <div className="snapshot-line"><span>Selected timeframe</span><b>{timeframe}</b></div>
                <div className="snapshot-line"><span>Active indicators</span><b>{indicators.length ? indicators.join(", ") : "None"}</b></div>
                <div className="snapshot-line"><span>Watchlist status</span><b>{watchlist.includes(activeSymbol) ? "Added" : "Not added"}</b></div>
                <div className="snapshot-note"><Activity size={15} /><span>Live quotes and exchange-specific data will be enabled after a market-data provider is configured.</span></div>
              </div>
            </section>
          </div>
          <footer className="app-footer"><span>Chartspace <span className="footer-dot">·</span> Phase 1 charting tools</span><span>Data shown is illustrative</span></footer>
        </section>
      </div>

      {searchOpen && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSearchOpen(false)}><div className="search-modal"><div className="search-modal-input"><Search size={17} /><input autoFocus placeholder="Search symbol, asset or market..." value={search} onChange={(event) => setSearch(event.target.value)} /><button onClick={() => { setSearchOpen(false); setSearch(""); }} aria-label="Close search"><X size={17} /></button></div><div className="search-caption">AVAILABLE MARKETS</div><div className="search-results">{filteredMarkets.map((market) => <div key={market.symbol} className="search-result" role="button" tabIndex={0} onClick={() => { setActiveSymbol(market.symbol); setSearchOpen(false); setSearch(""); }} onKeyDown={(event) => { if (event.key === "Enter") { setActiveSymbol(market.symbol); setSearchOpen(false); setSearch(""); } }}><span className="mini-market-icon">{market.symbol.slice(0, 1)}</span><span className="search-result-name"><b>{market.symbol}</b><small>{market.name}</small></span><span className="search-result-type">{market.type}</span><button className="result-star" onClick={(event) => { event.stopPropagation(); toggleWatchlist(market.symbol); }} aria-label="Toggle watchlist"><Star size={15} fill={watchlist.includes(market.symbol) ? "#e6b64b" : "none"} /></button></div>)}{filteredMarkets.length === 0 && <div className="empty-state">No matching markets found.</div>}</div><div className="search-modal-footer">Select a market to open its chart</div></div></div>}
    </main>
  );
}