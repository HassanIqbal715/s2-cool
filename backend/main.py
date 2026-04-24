from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import math
import random
import datetime

# Initialize the API
app = FastAPI(title="S2Cool Hybrid Backend API", version="1.0.0")

# Setup CORS so your React frontend (usually on port 5173 or 3000) can talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, change this to your specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DATA MODELS ---
class OptimizationParams(BaseModel):
    inlet_temp: float
    inlet_humidity: float
    air_velocity: float
    water_flow: float

class ControlOverride(BaseModel):
    component: str
    value: str
    mode: str

# --- API ENDPOINTS ---

@app.get("/")
async def root():
    return {"status": "ONLINE", "system": "S2Cool Hybrid NIEC-MVC Backend"}

from fastapi import Query # Make sure Query is imported from fastapi at the top if it isn't already!

@app.get("/api/data-analysis")
async def get_experimental_data(dataset: str = Query("1")):
    """
    Reads the real experimental hybrid data based on the selected dataset.
    """
    try:
        # Map the frontend dropdown value to your actual filenames in the data folder.
        # Change these string values to match EXACTLY what your files are named.
        file_map = {
            "1": "1IecMvcData.xlsx",
            "2": "2IecMvcData.xlsx", 
            "3": "3IecMvcData.xlsx"  
        }
        
        filename = file_map.get(dataset, "1IecMvcData.xlsx")
        filepath = f"data/{filename}"
        
        if filepath.endswith('.csv'):
            df = pd.read_csv(filepath, skiprows=2)
        else:
            df = pd.read_excel(filepath, engine='openpyxl', skiprows=2)
        
        # Sample 24 points to keep the chart clean
        df_sampled = df.iloc[::100, :].head(24).copy()
        df_sampled = df_sampled.fillna(0)
        
        data = []
        for index, row in df_sampled.iterrows():
            data.append({
                "time": str(row.iloc[2]), 
                "Qcoil": round(float(row.iloc[18]), 2) if not pd.isna(row.iloc[18]) else 0.0,
                "Qiec": round(float(row.iloc[19]), 2) if not pd.isna(row.iloc[19]) else 0.0,
                "ECompPower": round(float(row.iloc[20]), 2) if not pd.isna(row.iloc[20]) else 0.0,
                "SupplyTemp": round(float(row.iloc[5]), 2) if not pd.isna(row.iloc[5]) else 0.0,
            })
            
        return {"status": "success", "data": data, "active_file": filename}
    except FileNotFoundError:
        print(f"error: Could not find '{filepath}'")
        raise HTTPException(status_code=404, detail=f"Data file '{filename}' not found.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/api/cooling-demand")
async def get_cooling_demand(dataset: str = "1"):
    try:
        file_map = {"1": "1IecMvcData.xlsx", "2": "2IecMvcData.xlsx", "3": "3IecMvcData.xlsx"}
        filename = file_map.get(dataset, "1- IEC MVC Data.xlsx")
        
        # Standardize reading (same logic as Data Analysis)
        df = pd.read_excel(f"data/{filename}", engine='openpyxl')
        df['Qcoil [kW]'] = pd.to_numeric(df['Qcoil [kW]'], errors='coerce')
        df = df.dropna(subset=['Qcoil [kW]'])
        
        # Sampling for the chart
        df_sampled = df.iloc[::100, :].head(24).copy()
        
        data = []
        for index, row in df_sampled.iterrows():
            iec = round(float(row['Qiec [kW]']), 2)
            mvc = round(float(row['Qcoil [kW]']), 2)
            # Total Demand is what the system actually supplied to keep the setpoint
            demand = round(iec + mvc, 2)
            
            data.append({
                "time": str(row.iloc[2]) if len(row) > 2 else "00:00",
                "demand": demand,
                "iec_supplied": iec,
                "mvc_supplied": mvc,
            })
            
        return {"status": "success", "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.get("/api/pv-forecast/{location}")
async def get_pv_forecast(location: str):
    try:
        file_map = {
            "Lahore (3.6kW System)": "lahore3.6.csv",
            "Bhorewala (7.77kW System)": "bhorewala7.7.csv",
            "Faisalabad (23.1kW System)": "faisalabad23.1.csv",
            "Karachi (9.9kW System)": "karachi9.9.csv"
        }
        
        filename = file_map.get(location, "system01_3.6kW_Lahore_lat31.58105200895347_lon74.35993577212835_20250918_20260413_weather.csv")
        df = pd.read_csv(f"data/{filename}")
        df = df.fillna(0)
        
        # We send the WHOLE dataset now
        data = []
        for index, row in df.iterrows():
            data.append({
                "date": str(row['date']),
                "time": str(row['time']),
                "ghi_pyr": round(float(row['ghi_pyr']), 2),
                "power_output": round(float(row['power_average_w_normalized']) * 3.6, 2) 
            })
            
        return {"location": location, "forecast": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/niec-optimization")
async def run_ml_optimization(params: OptimizationParams):
    """
    This endpoint replaces the simulated useMemo logic in your React app.
    This is where your actual Python ML models (from the paper) will live.
    """
    results = []
    base_capacity = (params.inlet_temp - 20) * 0.15
    moisture_penalty = params.inlet_humidity * 0.02
    
    # Sweep through air velocities
    v = 1.0
    while v <= 4.0:
        capacity = base_capacity * v - moisture_penalty + (params.water_flow * 0.1)
        capacity = max(0.5, round(capacity, 2))
        
        fan_power = 0.1 * math.pow(v, 3)
        cop = capacity / (fan_power + 0.05)
        cop = round(min(15.0, max(1.0, cop)), 2)
        
        results.append({
            "velocity": round(v, 1),
            "coolingCapacity": capacity,
            "cop": cop,
            "isCurrent": abs(v - params.air_velocity) < 0.1
        })
        v += 0.2
        
    return {"status": "success", "optimization_curve": results}


@app.post("/api/control-override")
async def override_hardware(command: ControlOverride):
    """
    Receives manual override commands from the frontend.
    This is where you would hook in your Modbus/MQTT library to talk to the PLC.
    """
    timestamp = datetime.datetime.now().strftime("%H:%M:%S")
    # Simulate sending the signal to the hardware
    print(f"[{timestamp}] HARDWARE SIGNAL SENT: {command.component} -> {command.value} (Mode: {command.mode})")
    
    return {
        "status": "Signal Received", 
        "timestamp": timestamp,
        "action": f"Set {command.component} to {command.value}"
    }

if __name__ == "__main__":
    import uvicorn
    # Run the server on port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)