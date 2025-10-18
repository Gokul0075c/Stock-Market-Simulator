import React, { useState, useEffect, useMemo } from "react";

export default function Simulator() {
  const STARTING_CASH = 1000000; // ₹10,00,000 starting cash
  const [cash, setCash] = useState(STARTING_CASH);
  const [stocks, setStocks] = useState({
    RELI: { price: 2500, holdings: 0, avg: 0 },
    INFY: { price: 1500, holdings: 0, avg: 0 },
    HDFB: { price: 1600, holdings: 0, avg: 0 },
    TATA: { price: 900, holdings: 0, avg: 0 },
  });
  const [selected, setSelected] = useState("RELI");
  const [qty, setQty] = useState(1);
  const [autoSellTarget, setAutoSellTarget] = useState(0);
  const [lockedProfit, setLockedProfit] = useState(null);
  const [baseline, setBaseline] = useState(STARTING_CASH);

  // Simulate price changes every second
  useEffect(() => {
    const id = setInterval(() => {
      setStocks((prev) => {
        const next = { ...prev };
        for (let s in next) {
          let rnd = (Math.random() - 0.5) * 0.04; // -2% to +2%
          next[s].price = +(next[s].price * (1 + rnd)).toFixed(2);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Portfolio value
  const portfolioValue = useMemo(() => {
    let val = cash;
    for (let s in stocks) {
      val += stocks[s].holdings * stocks[s].price;
    }
    return val;
  }, [stocks, cash]);

  const profit = portfolioValue - baseline;

  // Auto-sell logic
  useEffect(() => {
    if (autoSellTarget > 0 && profit >= autoSellTarget && lockedProfit === null) {
      let totalProfit = profit;
      setLockedProfit(totalProfit);

      setCash((c) => {
        let newCash = c;
        const newStocks = { ...stocks };
        for (let s in newStocks) {
          if (newStocks[s].holdings > 0) {
            newCash += newStocks[s].holdings * newStocks[s].price;
            newStocks[s].holdings = 0;
            newStocks[s].avg = 0;
          }
        }
        setStocks(newStocks);

        // Reset baseline for new trades
        setBaseline(newCash);

        return newCash;
      });

      alert(`Auto-sell triggered! Locked profit: ₹${totalProfit.toFixed(2)}`);
    }
  }, [profit, autoSellTarget, stocks, lockedProfit]);

  // Buy function with baseline adjustment
  function buy() {
    const cost = qty * stocks[selected].price;
    if (cash >= cost) {
      // If a profit was locked, adjust baseline for new trade
      if (lockedProfit !== null) {
        setBaseline((prevBaseline) => prevBaseline + cost);
        setLockedProfit(null);
      }

      setCash(cash - cost);
      setStocks({
        ...stocks,
        [selected]: {
          ...stocks[selected],
          holdings: stocks[selected].holdings + qty,
          avg:
            (stocks[selected].avg * stocks[selected].holdings +
              qty * stocks[selected].price) /
            (stocks[selected].holdings + qty),
        },
      });
    }
  }

  // Sell function
  function sell() {
    if (stocks[selected].holdings >= qty) {
      setCash(cash + qty * stocks[selected].price);
      setStocks({
        ...stocks,
        [selected]: {
          ...stocks[selected],
          holdings: stocks[selected].holdings - qty,
        },
      });
      setLockedProfit(null); // reset locked profit after sell
    }
  }

  return (
    <div className="container">
      {/* Only one h1 */}
      <h1>Stock Market Simulator (INR)</h1>

      <div className="grid">
        <div className="card">
          <h2>Portfolio</h2>
          <p>Cash: ₹{cash.toFixed(2)}</p>
          <p>
            Profit:{" "}
            {lockedProfit !== null ? (
              <span style={{ color: "lime" }}>
                Locked ₹{lockedProfit.toFixed(2)}
              </span>
            ) : (
              <span style={{ color: profit >= 0 ? "lime" : "red" }}>
                ₹{profit.toFixed(2)}
              </span>
            )}
          </p>
        </div>

        <div className="card">
          <h2>Auto-Sell</h2>
          <input
            type="number"
            placeholder="Enter profit target"
            value={autoSellTarget}
            onChange={(e) => setAutoSellTarget(Number(e.target.value))}
          />
          <span> ₹</span>
        </div>

        <div className="card">
          <h2>Trade</h2>
          <div>
            {Object.keys(stocks).map((s) => (
              <button
                key={s}
                className={`btn-stock ${selected === s ? "active" : ""}`}
                onClick={() => setSelected(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <p>
            {selected}: ₹{stocks[selected].price.toFixed(2)}
          </p>
          <input
            type="number"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
          <button className="btn-buy" onClick={buy}>
            Buy
          </button>
          <button className="btn-sell" onClick={sell}>
            Sell
          </button>
        </div>

        <div className="card">
          <h2>Holdings</h2>
          {Object.keys(stocks).map((s) => (
            <p key={s}>
              {s}: {stocks[s].holdings} shares @ ₹{stocks[s].avg.toFixed(2)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
