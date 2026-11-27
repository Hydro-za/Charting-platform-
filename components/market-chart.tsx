"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  LineSeries,
  createChart,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

type Indicator = "SMA 20" | "EMA 50";
type DrawingTool = "cursor" | "horizontal" | "trendline";
type DrawingPoint = { time: number; price: number };
type Drawing = { id: string; type: "horizontal" | "trendline"; points: DrawingPoint[] };
type PriceCoordinateSeries = { priceToCoordinate: (price: number) => number | null; coordinateToPrice: (coordinate: number) => number | null };
type Props = { symbol: string; timeframe: string; indicators: Indicator[]; drawingTool: DrawingTool; clearDrawingsToken: number; onFeedStatus?: (status: "live" | "sample") => void; onPriceUpdate?: (price: number) => void };
type IndicatorSeries = { setData: (data: {time: UTCTimestamp; value: number}[]) => void; update: (data: {time: UTCTimestamp; value: number}) => void };

function makeDemoCandles(symbol: string, timeframe: string) {
  const seed = [...symbol].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  let price = symbol.includes("BTC") ? 67400 : symbol.includes("ETH") ? 3520 : symbol.includes("XAU") ? 2360 : symbol.includes("JPY") ? 151.2 : symbol.includes("US500") ? 5280 : 1.084;
  const now = Math.floor(Date.now() / 1000);
  const interval = timeframe === "1m" ? 60 : timeframe === "5m" ? 300 : timeframe === "15m" ? 900 : timeframe === "1H" ? 3600 : timeframe === "4H" ? 14400 : timeframe === "1D" ? 86400 : 604800;
  const candles = [];
  for (let i = 90; i >= 0; i--) {
    const wave = Math.sin((i + seed) / 8) * price * 0.0015;
    const drift = Math.cos((i + seed) / 17) * price * 0.0007;
    const open = price;
    const close = Math.max(price * 0.1, price + wave + drift + Math.sin(i * 2.17 + seed) * price * 0.0008);
    const high = Math.max(open, close) + Math.abs(Math.sin(i + seed)) * price * 0.0009;
    const low = Math.min(open, close) - Math.abs(Math.cos(i + seed)) * price * 0.0009;
    candles.push({ time: (now - i * interval) as UTCTimestamp, open, high, low, close });
    price = close;
  }
  return candles;
}

function calculateSma(data: ReturnType<typeof makeDemoCandles>, period: number) {
  return data.map((candle, index) => index < period - 1 ? null : {
    time: candle.time,
    value: data.slice(index - period + 1, index + 1).reduce((sum, item) => sum + item.close, 0) / period,
  }).filter((item): item is { time: UTCTimestamp; value: number } => item !== null);
}

function calculateEma(data: ReturnType<typeof makeDemoCandles>, period: number) {
  const multiplier = 2 / (period + 1);
  let ema = data[0]?.close ?? 0;
  return data.map((candle, index) => {
    ema = index === 0 ? candle.close : candle.close * multiplier + ema * (1 - multiplier);
    return index < period - 1 ? null : { time: candle.time, value: ema };
  }).filter((item): item is { time: UTCTimestamp; value: number } => item !== null);
}

export function MarketChart({ symbol, timeframe, indicators, drawingTool, clearDrawingsToken, onFeedStatus, onPriceUpdate }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const priceSeriesRef = useRef<PriceCoordinateSeries | null>(null);\n  const callbacksRef = useRef({ onFeedStatus, onPriceUpdate });\n  callbacksRef.current = { onFeedStatus, onPriceUpdate };
  const drawingToolRef = useRef<DrawingTool>(drawingTool);
  const pendingPointRef = useRef<DrawingPoint | null>(null);
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [pendingPoint, setPendingPoint] = useState<DrawingPoint | null>(null);
  const [revision, setRevision] = useState(0);
  const [loadedDrawingKey, setLoadedDrawingKey] = useState<string | null>(null);
  const candles = useMemo(() => makeDemoCandles(symbol, timeframe), [symbol, timeframe]);
  const storageKey = `chartspace-drawings-${symbol}-${timeframe}`;

  drawingToolRef.current = drawingTool;
  pendingPointRef.current = pendingPoint;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setDrawings(saved ? JSON.parse(saved) as Drawing[] : []);
      setLoadedDrawingKey(storageKey);
    } catch { setDrawings([]); setLoadedDrawingKey(storageKey); }
    setPendingPoint(null);
  }, [storageKey]);

  useEffect(() => {
    if (loadedDrawingKey !== storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(drawings)); } catch { /* storage may be unavailable */ }
  }, [drawings, storageKey, loadedDrawingKey]);

  useEffect(() => {
    if (clearDrawingsToken === 0) return;
    setDrawings([]);
    setPendingPoint(null);
    pendingPointRef.current = null;
  }, [clearDrawingsToken]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let liveCleanup = () => {};\n    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 440,
      layout: { background: { type: ColorType.Solid, color: "#ffffff" }, textColor: "#737b87", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", fontSize: 11 },
      grid: { vertLines: { color: "#f1f3f5" }, horzLines: { color: "#f1f3f5" } },
      rightPriceScale: { borderColor: "#e8ebef", scaleMargins: { top: 0.12, bottom: 0.12 } },
      timeScale: { borderColor: "#e8ebef", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#aab2bd", width: 1, style: 2, labelBackgroundColor: "#252b34" }, horzLine: { color: "#aab2bd", width: 1, style: 2, labelBackgroundColor: "#252b34" } },
      handleScroll: true,
      handleScale: true,
    });
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#16a36a", downColor: "#e05252", borderUpColor: "#16a36a", borderDownColor: "#e05252", wickUpColor: "#16a36a", wickDownColor: "#e05252",
    });
    candleSeries.setData(candles);
    priceSeriesRef.current = candleSeries as unknown as PriceCoordinateSeries;
    if (indicators.includes("SMA 20")) {
      const sma = chart.addSeries(LineSeries, { color: "#3978d5", lineWidth: 2, title: "SMA 20", lastValueVisible: true, priceLineVisible: false });
      sma.setData(calculateSma(candles, 20));
    }
    if (indicators.includes("EMA 50")) {
      const ema = chart.addSeries(LineSeries, { color: "#d59a32", lineWidth: 2, title: "EMA 50", lastValueVisible: true, priceLineVisible: false });
      ema.setData(calculateEma(candles, 50));
    }
    chart.timeScale().fitContent();
    chartRef.current = chart;

    const onChartClick = (param: { time?: unknown; point?: { x: number; y: number } }) => {
      const tool = drawingToolRef.current;
      if (tool === "cursor" || param.time === undefined || !param.point) return;
      const price = candleSeries.coordinateToPrice(param.point.y as never);
      if (price === null) return;
      const point = { time: Number(param.time), price };
      if (tool === "horizontal") {
        setDrawings((current) => [...current, { id: `${Date.now()}-${current.length}`, type: "horizontal", points: [point] }]);
      } else {
        const first = pendingPointRef.current;
        if (!first) {
          pendingPointRef.current = point;
          setPendingPoint(point);
        } else {
          setDrawings((current) => [...current, { id: `${Date.now()}-${current.length}`, type: "trendline", points: [first, point] }]);
          pendingPointRef.current = null;
          setPendingPoint(null);
        }
      }
      setRevision((value) => value + 1);
    };
    chart.subscribeClick(onChartClick);
    const onRangeChange = () => setRevision((value) => value + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(onRangeChange);
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) chart.applyOptions({ width: entry.contentRect.width, height: entry.contentRect.height });
      setRevision((value) => value + 1);
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      chart.unsubscribeClick(onChartClick);
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(onRangeChange);
      chart.remove();
      chartRef.current = null;
      priceSeriesRef.current = null;
    };
  }, [symbol, timeframe, indicators, candles]);

  const coordinate = (point: DrawingPoint) => {
    const x = chartRef.current?.timeScale().timeToCoordinate(point.time as UTCTimestamp);
    const y = priceSeriesRef.current?.priceToCoordinate(point.price);
    return x === null || x === undefined || y === null || y === undefined ? null : { x, y };
  };
  const width = containerRef.current?.clientWidth ?? 0;
  const height = containerRef.current?.clientHeight ?? 0;

  return (
    <div className="chart-visual-wrap">
      <div ref={containerRef} className="chart-canvas" aria-label={`Illustrative candlestick chart for ${symbol}`} />
      <svg className="drawing-layer" width={width} height={height} key={revision} aria-hidden="true">
        {drawings.map((drawing) => {
          const first = coordinate(drawing.points[0]);
          const second = drawing.type === "trendline" ? coordinate(drawing.points[1]) : null;
          if (!first) return null;
          return drawing.type === "horizontal"
            ? <line key={drawing.id} x1={0} x2={width} y1={first.y} y2={first.y} stroke="#4779dc" strokeWidth="1.5" strokeDasharray="6 4" />
            : second ? <line key={drawing.id} x1={first.x} y1={first.y} x2={second.x} y2={second.y} stroke="#4779dc" strokeWidth="2" /> : null;
        })}
        {pendingPoint && (() => {
          const point = coordinate(pendingPoint);
          return point ? <circle cx={point.x} cy={point.y} r="4" fill="#4779dc" /> : null;
        })()}
      </svg>
      {drawingTool !== "cursor" && <div className="drawing-hint">{drawingTool === "horizontal" ? "Click the chart to place a horizontal level" : pendingPoint ? "Click a second point to finish the trendline" : "Click two points on the chart to draw a trendline"}</div>}
    </div>
  );
}