"use client";

import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  createChart,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

type Props = { symbol: string; timeframe: string };

function makeDemoCandles(symbol: string, timeframe: string) {
  const seed = [...symbol].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  let price = symbol.includes("BTC") ? 67400 : symbol.includes("ETH") ? 3520 : symbol.includes("XAU") ? 2360 : symbol.includes("JPY") ? 151.2 : 1.084;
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
    candles.push({
      time: (now - i * interval) as UTCTimestamp,
      open,
      high,
      low,
      close,
    });
    price = close;
  }
  return candles;
}

export function MarketChart({ symbol, timeframe }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 440,
      layout: {
        background: { type: ColorType.Solid, color: "#ffffff" },
        textColor: "#737b87",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "#f1f3f5" },
        horzLines: { color: "#f1f3f5" },
      },
      rightPriceScale: {
        borderColor: "#e8ebef",
        scaleMargins: { top: 0.12, bottom: 0.12 },
      },
      timeScale: {
        borderColor: "#e8ebef",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        vertLine: { color: "#aab2bd", width: 1, style: 2, labelBackgroundColor: "#252b34" },
        horzLine: { color: "#aab2bd", width: 1, style: 2, labelBackgroundColor: "#252b34" },
      },
      handleScroll: true,
      handleScale: true,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#16a36a",
      downColor: "#e05252",
      borderUpColor: "#16a36a",
      borderDownColor: "#e05252",
      wickUpColor: "#16a36a",
      wickDownColor: "#e05252",
    });

    series.setData(makeDemoCandles(symbol, timeframe));
    chart.timeScale().fitContent();
    chartRef.current = chart;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) chart.applyOptions({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [symbol, timeframe]);

  return <div ref={containerRef} className="chart-canvas" aria-label={`Illustrative candlestick chart for ${symbol}`} />;
}