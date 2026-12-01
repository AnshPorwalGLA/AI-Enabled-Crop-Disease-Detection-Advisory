import requests

def get_weather(latitude=27.4924, longitude=77.6737):
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": latitude, "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        "timezone": "auto", "forecast_days": 3
    }
    try:
        response = requests.get(url, params=params, timeout=8)
        response.raise_for_status()
        data = response.json()
        return {"available": True, "current": data.get("current", {}), "daily": data.get("daily", {})}
    except Exception:
        return {"available": False, "message": "Weather service is temporarily unavailable."}
