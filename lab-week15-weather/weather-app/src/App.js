import { useState } from "react";
import axios from "axios";

function App() {
  const [city, setCity] = useState("");
  const [days, setDays] = useState(5); 
  const [forecast, setForecast] = useState(null); 
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  // State baru untuk loading
  const [isLoading, setIsLoading] = useState(false); 

  const API_KEY = "12015f8037bc407585f63924252011";

  const getValidatedDays = (inputDays) => {
    const numDays = parseInt(inputDays);
    if (isNaN(numDays) || numDays < 1 || numDays > 14) {
      return null;
    }
    return numDays;
  };

  const getForecast = async () => {
    setError(null);
    setForecast(null);
    setIsLoading(true); // Mulai loading

    const validatedDays = getValidatedDays(days);
    if (validatedDays === null) {
      setError("Input hari tidak valid! Harap masukkan angka antara 1 hingga 14.");
      setIsLoading(false); // Hentikan loading jika validasi gagal
      return;
    }

    if (!city) {
      setError("Masukkan nama kota!");
      setIsLoading(false); // Hentikan loading jika input kota kosong
      return;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=${validatedDays}`
      );

      setForecast(response.data);

      const normalizedCity = city.toLowerCase();
      if (!history.map(h => h.toLowerCase()).includes(normalizedCity)) {
        setHistory((prev) => [...prev, response.data.location.name]); 
      }
      
      setCity(""); 
      setError(null);
    } catch (error) {
      if (error.response && error.response.status === 400) {
        setError("Kota tidak ditemukan. Mohon periksa nama kota.");
      } else {
        setError("Terjadi kesalahan saat mengambil data cuaca.");
      }
      setForecast(null);
    } finally {
      setIsLoading(false); // Selalu hentikan loading setelah selesai (baik sukses/gagal)
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-start py-12 font-sans">
      <h1 className="text-4xl font-extrabold text-blue-700 mb-10">
        Pengecek Ramalan Cuaca 🌤️
      </h1>

      <div className="bg-white p-8 rounded-xl shadow-2xl mb-10 w-full max-w-lg">
        <div className="mb-6 flex flex-col space-y-4">
          <input
            type="text"
            placeholder="Masukkan Nama kota..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            // Nonaktifkan input saat loading
            disabled={isLoading} 
            className={`px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg ${isLoading ? 'bg-gray-200 cursor-not-allowed' : ''}`}
          />

          <div className="flex items-center space-x-3">
            <label htmlFor="days-input" className="text-gray-700 font-medium">
              Jumlah Hari (1-14):
            </label>
            <input
              id="days-input"
              type="number"
              min="1"
              max="14"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              // Nonaktifkan input saat loading
              disabled={isLoading}
              className={`w-24 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg text-center ${isLoading ? 'bg-gray-200 cursor-not-allowed' : ''}`}
            />
          </div>

          <button
            onClick={getForecast}
            // Nonaktifkan tombol saat loading
            disabled={isLoading}
            className={`px-6 py-3 rounded-lg transition duration-300 shadow-md text-lg font-semibold ${
              isLoading
                ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {/* Tampilkan teks berbeda saat loading */}
            {isLoading ? 'Memuat Data...' : 'Cek Ramalan Cuaca'}
          </button>
        </div>

        {error && (
          <p className="text-red-600 font-semibold text-center mt-4">{error}</p>
        )}
      </div>

      {/* Tampilan Ramalan Cuaca Harian */}
      {forecast && !isLoading && (
        <div className="w-full max-w-5xl px-4">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
            Ramalan {forecast.location.name}, {forecast.location.country}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {forecast.forecast.forecastday.map((day, index) => (
              <div 
                key={index} 
                className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-teal-500 transform hover:scale-105 transition duration-300"
              >
                <h3 className="text-xl font-bold text-teal-600 mb-2">
                  {new Date(day.date).toLocaleDateString("id-ID", {
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long'
                  })}
                </h3>
                
                <p className="text-3xl font-extrabold text-gray-900 mb-2">
                  {Math.round(day.day.avgtemp_c)}°C
                  <span className="text-sm text-gray-500 ml-1 font-normal"> (Rata-rata)</span>
                </p>
                <p className="text-sm text-gray-500">
                    Min: {day.day.mintemp_c}°C / Max: {day.day.maxtemp_c}°C
                </p>

                <div className="flex items-center text-gray-600 text-lg mt-3">
                  <img 
                    src={day.day.condition.icon} 
                    alt={day.day.condition.text} 
                    className="w-10 h-10 inline-block mr-2"
                  />
                  <p className="capitalize">
                    {day.day.condition.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Riwayat Pencarian Kota */}
      {history.length > 0 && !isLoading && (
        <div className="mt-12 w-full max-w-lg px-4">
          <h3 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">
            Riwayat Pencarian 📜
          </h3>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <ul className="grid grid-cols-2 gap-2">
              {history.map((item, index) => (
                <li 
                  key={index} 
                  className="text-gray-700 list-disc list-inside hover:text-blue-600 transition duration-150 cursor-pointer"
                  onClick={() => setCity(item)} 
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;