import { useEffect, useState } from "react";
import { api } from "./helpers/url";
import { useDispatch, useSelector } from "react-redux";
import { getCurrencyFailure, getCurrencyStart, getCurrencySuccess } from "./redux/slices/currencySlice";

function App() {
  const [history, setHistory] = useState<any[]>([]);
  const [state, setState] = useState({
    from: { currency: '', rate: null },
    to: { currency: '', rate: null },
    amount: ''
  });
  const [result, setResult] = useState<any>();
  const dispatch = useDispatch();
  const currenciesData = useSelector((state: any) => state.currency.data);



  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        dispatch(getCurrencyStart());
        const response = await api.get("currency/get-all");
        console.log("Available currencies:", response.data);
        dispatch(getCurrencySuccess(response?.data?.data));
      } catch (error) {
        console.error("Error fetching currencies:", error);
        dispatch(getCurrencyFailure(error || "Failed to fetch currencies"));
      }
    };
    fetchCurrencies();
    // No localStorage history
  }, []);

  const convertRate = async () => {
    if (!state.from.rate || !state.to.rate || !state.amount) {
      setResult("Please select currencies and enter an amount.");
      return;
    }
    try {
      const res = await api.post("convertor/exchange-rate", {
        from: state.from,
        to: state.to,
        amount: Number(state.amount)
      });
      console.log("Conversion result:", res.data);
      if (res.data.status === "success") {
        setResult(
          `Exchange Rate: ${res.data.exchangeRate}`
        );
        // Add to history in memory only (not localStorage)
        const newEntry = {
          from: state.from.currency,
          to: state.to.currency,
          amount: state.amount,
          exchangeRate: res.data.exchangeRate,
          timestamp: new Date().toISOString()
        };
        setHistory((prev) => [...prev, newEntry]);
      } else {
        setResult("Conversion failed. Please try again.");
      }
    } catch (err) {
      setResult("Error occurred during conversion.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200 p-4">
      <div className="flex flex-col md:flex-row gap-8 w-full max-w-5xl">
        {/* Conversion Box (Left) */}
        <div className="flex-1 bg-white shadow-2xl rounded-3xl p-8 transition-all duration-300 border border-blue-100 flex flex-col justify-center">
          <h1 className="text-3xl font-extrabold text-blue-700 mb-8 text-center tracking-tight flex items-center justify-center gap-2">
            <span>Currency Converter</span> <span role="img" aria-label="currency">💱</span>
          </h1>
          <form
            className="space-y-6"
            onSubmit={e => {
              e.preventDefault();
              convertRate();
            }}
            autoComplete="off"
          >
            {/* Amount Input */}
            <div>
              <label htmlFor="amount" className="block text-gray-700 font-medium mb-2">Amount</label>
              <input
                id="amount"
                type="number"
                min="0"
                step="any"
                placeholder="Enter amount"
                value={state.amount}
                onChange={(e) => setState((prev) => ({ ...prev, amount: e.target.value }))}
                className="w-full p-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition-all"
                required
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* From Currency */}
              <div className="flex-1">
                <label htmlFor="from-currency" className="block text-gray-700 font-medium mb-2">From</label>
                <select
                  id="from-currency"
                  value={state.from.currency}
                  onChange={(e) => {
                    const currency = e.target.value;
                    const rate = currenciesData.conversion_rates[currency];
                    setState((prev) => ({
                      ...prev,
                      from: { currency, rate }
                    }));
                  }}
                  className="w-full p-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition-all bg-white"
                  required
                >
                  <option value="" disabled>Select</option>
                  {currenciesData?.conversion_rates &&
                    Object.keys(currenciesData?.conversion_rates).map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                </select>
              </div>
              {/* To Currency */}
              <div className="flex-1">
                <label htmlFor="to-currency" className="block text-gray-700 font-medium mb-2">To</label>
                <select
                  id="to-currency"
                  value={state.to.currency}
                  onChange={(e) => {
                    const currency = e.target.value;
                    const rate = currenciesData.conversion_rates[currency];
                    setState((prev) => ({
                      ...prev,
                      to: { currency, rate }
                    }));
                  }}
                  className="w-full p-3 border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg transition-all bg-white"
                  required
                >
                  <option value="" disabled>Select</option>
                  {currenciesData?.conversion_rates &&
                    Object.keys(currenciesData?.conversion_rates).map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            {/* Convert Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-bold text-lg shadow-md hover:from-blue-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            >
              Convert
            </button>
          </form>
          {/* Result */}
          {result && (
            <div className="mt-6 text-center text-lg font-semibold text-green-600 bg-green-50 border border-green-200 rounded-xl p-4 break-words whitespace-pre-line animate-fade-in">
              {result}
            </div>
          )}
        </div>
        {/* History Box (Right) */}
        <div className="flex-1 bg-white shadow-2xl rounded-3xl p-8 transition-all duration-300 border border-blue-100 flex flex-col min-w-[320px] max-w-full md:max-w-md">
          {history.length > 0 ? (
            <>
              <h2 className="text-xl font-bold text-blue-700 mb-4 text-center flex items-center gap-2 justify-center">
                <span role="img" aria-label="history">🕑</span> Conversion History
              </h2>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-blue-100 rounded-xl text-sm">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="px-3 py-2 font-semibold text-blue-700">Date</th>
                      <th className="px-3 py-2 font-semibold text-blue-700">From</th>
                      <th className="px-3 py-2 font-semibold text-blue-700">To</th>
                      <th className="px-3 py-2 font-semibold text-blue-700">Amount</th>
                     
                      <th className="px-3 py-2 font-semibold text-blue-700">Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().slice(0, 10).map((item, idx) => (
                      <tr key={item.timestamp + idx} className="even:bg-blue-50">
                        <td className="px-3 py-2 whitespace-nowrap">{new Date(item.timestamp).toLocaleString()}</td>
                        <td className="px-3 py-2">{item.from}</td>
                        <td className="px-3 py-2">{item.to}</td>
                        <td className="px-3 py-2">{item.amount}</td>
                        <td className="px-3 py-2">{item.exchangeRate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <span className="text-6xl mb-4">🕑</span>
              <p className="text-lg">No conversion history yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
