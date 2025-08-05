
import React, { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

const API_KEY = "demo"; // Replace with your Alpha Vantage API key

export default function StockForecastApp() {
  const [symbol, setSymbol] = useState("");
  const [data, setData] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchForecast = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const priceRes = await fetch(
        `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${API_KEY}`
      );
      const priceJson = await priceRes.json();
      const timeSeries = priceJson["Time Series (Daily)"];
      if (!timeSeries) throw new Error("Invalid symbol or limit reached.");

      const parsedData = Object.entries(timeSeries)
        .slice(0, 7)
        .reverse()
        .map(([date, value], idx, arr) => {
          const close = parseFloat(value["4. close"]);
          const ma5 =
            idx >= 4
              ? (
                  arr.slice(idx - 4, idx + 1).reduce((sum, val) => sum + parseFloat(val[1]["4. close"]), 0) / 5
                ).toFixed(2)
              : null;
          return {
            date,
            price: close,
            ma5: ma5 ? parseFloat(ma5) : null,
          };
        });

      setData(parsedData);
    } catch (error) {
      alert("Error fetching data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchNews = async () => {
    try {
      const newsRes = await fetch(`https://newsapi.org/v2/everything?q=${symbol}+stock&apiKey=demo`);
      const newsJson = await newsRes.json();
      if (newsJson.articles) {
        setNews(newsJson.articles.slice(0, 3));
      }
    } catch (error) {
      console.log("Failed to fetch news", error);
    }
  };

  useEffect(() => {
    if (symbol) fetchNews();
  }, [symbol]);

  return (
    <div style={{ padding: 20 }}>
      <h1>📈 Stock Forecast App</h1>
      <input
        placeholder="Enter stock symbol (e.g. AMZN)"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
        style={{ padding: 10, marginRight: 10 }}
      />
      <button onClick={fetchForecast} disabled={!symbol || loading}>
        {loading ? "Loading..." : "Get Forecast"}
      </button>

      {data.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h2>📊 7-Day History & Forecast for {symbol}</h2>
          <LineChart width={600} height={300} data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="price" stroke="#82ca9d" name="Closing Price" />
            <Line type="monotone" dataKey="ma5" stroke="#8884d8" name="5-Day Moving Avg" />
          </LineChart>
        </div>
      )}

      {news.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h2>📰 Latest News on {symbol}</h2>
          <ul>
            {news.map((article, idx) => (
              <li key={idx}>
                <a href={article.url} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
