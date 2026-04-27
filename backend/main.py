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

cache = {
    "location": None,
    "df": None
}
pv_cache = {"location": None, "df": None}
iec_cache = {"dataset": None, "df": None}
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

import pandas as pd
from fastapi import APIRouter, Query, HTTPException
@app.get("/api/data-analysis")
async def get_experimental_data(dataset: str = Query("1")):
    """
    Reads IEC/MVC experimental data targeting shortcodes (T1, T3, Qcoil).
    Accounts for Excel export typos across different datasets.
    """
    try:
        file_map = {
            "1": "1IecMvcData.xlsx",
            "2": "2IecMvcData.xlsx", 
            "3": "3IecMvcData.xlsx"  
        }
        
        filename = file_map.get(dataset, "1IecMvcData.xlsx")
        filepath = f"data/{filename}"
        
        if filepath.endswith('.csv'):
            df_raw = pd.read_csv(filepath, header=None)
        else:
            df_raw = pd.read_excel(filepath, engine='openpyxl', header=None)
            
        def find_col_idx(keywords):
            # Scan the first 3 rows for our shortcodes
            for row_idx in range(min(3, len(df_raw))):
                for col_idx, cell_value in enumerate(df_raw.iloc[row_idx]):
                    val_str = str(cell_value).lower().replace('\n', '').strip()
                    if any(kw in val_str for kw in keywords):
                        return col_idx
            return None

        # Search using the exact shortcodes from your images
        col_time = find_col_idx(["time(sec)", "time"])
        col_outdoor_t = find_col_idx(["tr2 [c]", "tr2"]) # Outdoor Air
        col_iec_out_t = find_col_idx(["t3 [c]", "t3"])   # IEC Outlet
        col_supply_t = find_col_idx(["t1 [c]", "t1"])    # MVC Outlet (Supply)
        col_exhaust_t = find_col_idx(["t4 [c]", "t4"])   # Room Exhaust
        
        col_outdoor_rh = find_col_idx(["rhr2 [%]", "rhr2"])
        col_supply_rh = find_col_idx(["rh1 [%]", "rh1"])
        
        col_qcoil = find_col_idx(["qcoil [kw]", "qcoil"])
        col_qiec = find_col_idx(["qiec [kw]", "qiec"])
        # Notice we added "ecomppov" to catch the typo in Dataset 2/3!
        col_power = find_col_idx(["ecomppower", "ecomppov", "power"]) 

        # Slice off the 2 rows of headers/text to get purely numeric data
        df_data = df_raw.iloc[2:].copy()
        
        # Fallback to index 2 if time isn't found, then drop blank rows
        if col_time is None: col_time = 2
        df_data = df_data.dropna(subset=[col_time])
        
        # 24-point dynamic sampling
        if len(df_data) > 24:
            step = max(1, len(df_data) // 24)
            df_sampled = df_data.iloc[::step].head(24).copy()
        else:
            df_sampled = df_data.copy()

        df_sampled = df_sampled.fillna(0)

        data = []
        for _, row in df_sampled.iterrows():
            def safe_get(idx):
                if idx is not None:
                    try:
                        return round(float(row[idx]), 2)
                    except (ValueError, TypeError):
                        return 0.0
                return 0.0

            raw_time = str(row[col_time]).split()[1][:5] if " " in str(row[col_time]) else str(row[col_time])

            data.append({
                "time": raw_time, 
                "OutdoorTemp": safe_get(col_outdoor_t),
                "IecOutTemp": safe_get(col_iec_out_t),
                "SupplyTemp": safe_get(col_supply_t),
                "ExhaustTemp": safe_get(col_exhaust_t),
                "OutdoorRH": safe_get(col_outdoor_rh),
                "SupplyRH": safe_get(col_supply_rh),
                "Qcoil": safe_get(col_qcoil),
                "Qiec": safe_get(col_qiec),
                "ECompPower": safe_get(col_power),
            })
            
        return {"status": "success", "data": data, "active_file": filename}
    except Exception as e:
        print(f"Backend Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
    

def get_iec_data(dataset: str):
    """
    Helper to manage the IEC cache. Excel files are slow to read, 
    so caching them in RAM provides a massive speed boost.
    """
    global iec_cache
    
    if iec_cache["dataset"] == dataset and iec_cache["df"] is not None:
        print(f"DEBUG: Serving IEC Dataset {dataset} from RAM Cache")
        return iec_cache["df"]
        
    print(f"DEBUG: Reading IEC Dataset {dataset} from Disk")
    file_map_iec = {"1": "1IecMvcData.xlsx", "2": "2IecMvcData.xlsx", "3": "3IecMvcData.xlsx"}
    filename = file_map_iec.get(dataset, "1IecMvcData.xlsx")
    filepath = f"data/{filename}"
    
    try:
        # We load it RAW (header=None) so our dynamic scanner can still read the text rows
        if filepath.endswith('.csv'):
            df_raw = pd.read_csv(filepath, header=None)
        else:
            df_raw = pd.read_excel(filepath, engine='openpyxl', header=None)
            
        iec_cache["dataset"] = dataset
        iec_cache["df"] = df_raw
        return df_raw
    except Exception as e:
        raise Exception(f"IEC File read error: {str(e)}")

@app.get("/api/cooling-demand")
async def get_cooling_demand(
    dataset: str = Query("1"),
    location: str = Query("Lahore (3.6kW System)"),
    date: str = Query(None),
    num_panels: int = Query(10),
    target_temp: float = Query(24.0),     # T_setpoint in Celsius
    mass_flow: float = Query(0.3),        # m_dot in kg/s
    internal_load: float = Query(1.0)     # Base load in kW
):
    try:
        # --- 1. LOAD CACHES ---
        df_iec = get_iec_data(dataset) 
        df_pv = get_data_for_location(location) 

        # --- 2. PROCESS IEC DATA (Supply) ---
        def find_iec_col(keywords):
            for r in range(min(4, len(df_iec))):
                for c, val in enumerate(df_iec.iloc[r]):
                    if any(kw in str(val).lower().replace('\n', '') for kw in keywords): return c
            return None

        c_qcoil = find_iec_col(["qcoil", "mvc capacity"]) or 18
        c_qiec = find_iec_col(["qiec", "iec capacity"]) or 19
        c_power = find_iec_col(["ecomppower", "ecomppov"]) or 20
        c_time = find_iec_col(["time"]) or 2

        df_iec_data = df_iec.iloc[2:].copy()
        df_iec_data = df_iec_data.dropna(subset=[c_time])
        
        if len(df_iec_data) > 24:
            df_iec_sampled = df_iec_data.iloc[::max(1, len(df_iec_data)//24)].head(24).copy()
        else:
            df_iec_sampled = df_iec_data.copy()
        df_iec_sampled = df_iec_sampled.fillna(0)

        # --- 3. PROCESS PV DATA (Demand) ---
        if date and 'date' in df_pv.columns:
            df_pv = df_pv[df_pv['date'].astype(str) == date]

        if 'ghi' in df_pv.columns:
            ghi_numeric = pd.to_numeric(df_pv['ghi'], errors='coerce').fillna(0)
        elif 'ghi pyr' in df_pv.columns:
            ghi_numeric = pd.to_numeric(df_pv['ghi pyr'], errors='coerce').fillna(0)
        else:
            ghi_numeric = pd.to_numeric(df_pv.iloc[:, 1], errors='coerce').fillna(0)

        df_pv_day = df_pv[ghi_numeric > 10].copy()
        
        if len(df_pv_day) > 24:
            df_pv_sampled = df_pv_day.iloc[::max(1, len(df_pv_day)//24)].head(24).copy()
        else:
            df_pv_sampled = df_pv.head(24).copy()
            
        sys_capacity = num_panels * 0.64

        # Thermodynamic Constant from the research paper
        CP_AIR = 1.006 # Specific heat of air in kJ/(kg*K)

        # --- 4. MERGE & CALCULATE ---
        data = []
        min_len = min(len(df_iec_sampled), len(df_pv_sampled))
        
        for i in range(min_len):
            row_iec = df_iec_sampled.iloc[i]
            row_pv = df_pv_sampled.iloc[i]

            try: mvc = round(float(row_iec[c_qcoil]), 2)
            except: mvc = 0.0
            try: iec = round(float(row_iec[c_qiec]), 2)
            except: iec = 0.0
            try: comp_power = round(float(row_iec[c_power]), 2)
            except: comp_power = 0.0

            total_supplied = round(iec + mvc, 2)

            def safe_pv(keys, default=0.0):
                for k in keys:
                    if k in row_pv:
                        try: return round(float(row_pv[k]), 2)
                        except: continue
                return default

            ghi = safe_pv(['ghi pyr', 'ghi'])
            outdoor_temp = safe_pv(['air temperature', 'temp'], 25.0)
            norm_power = safe_pv(['power_average_w_normalized', 'power'])
            pv_power = round(norm_power * sys_capacity, 2)
            
            raw_time = str(row_iec[c_time])
            time_str = raw_time.split()[1][:5] if " " in raw_time else raw_time[:5]

            # --- THE NEW THERMODYNAMIC EQUATION ---
            # 1. Sensible Ventilation Load: Q = m_dot * Cp * (T_outdoor - T_setpoint)
            # (We use max(0, ...) so we don't calculate negative load if it's freezing outside)
            sensible_load = mass_flow * CP_AIR * max(0, outdoor_temp - target_temp)
            
            # 2. Solar Heat Gain: Translating GHI (W/m2) into kW hitting the room
            # Assuming an effective window/roof transmittance area of ~1.5 m^2 for this model
            solar_load = (ghi / 1000) * 1.5 
            
            # Total Demand is the sum of the physics
            predicted_demand = round(internal_load + sensible_load + solar_load, 2)

            data.append({
                "time": time_str,
                "pv_ghi": ghi,
                "pv_temp": outdoor_temp,
                "pv_power": pv_power,
                "predicted_demand": predicted_demand,
                "iec_supplied": iec,
                "mvc_supplied": mvc,
                "total_supplied": total_supplied,
                "comp_power": comp_power,
                "net_power": round(pv_power - comp_power, 2) 
            })

        return {"status": "success", "data": data}
        
    except Exception as e:
        print(f"Cooling Demand Merge Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
        

def get_pv_filename(location: str):
    file_map = {
        "Lahore (3.6kW System)": "lahore3.6.csv",
        "Bhorewala (7.77kW System)": "bhorewala7.7.csv",
        "Faisalabad (23.1kW System)": "faisalabad23.1.csv",
        "Karachi (9.9kW System)": "karachi9.9.csv"
    }
    return file_map.get(location, "lahore3.6.csv")

def get_data_for_location(location: str):
    """
    Helper to manage the cache. Only reads CSV if the location changed.
    """
    global cache
    
    if cache["location"] == location and cache["df"] is not None:
        print(f"DEBUG: Serving {location} from RAM Cache")
        return cache["df"]
    
    # Otherwise, read from disk
    print(f"DEBUG: Reading {location} from Disk")
    filename = get_pv_filename(location)
    try:
        df = pd.read_csv(f"data/{filename}")
        
        # --- CRITICAL FIX: THE HEADER SANITIZER ---
        # Forces all column names to lowercase and strips trailing spaces
        # so 'GHI pyr' safely becomes 'ghi pyr'
        df.columns = [str(col).strip().lower() for col in df.columns]
        
        df = df.fillna(0)
        
        # Update the cache
        cache["location"] = location
        cache["df"] = df
        return df
    except Exception as e:
        raise Exception(f"File read error: {str(e)}")

@app.get("/api/pv-available-dates/{location}")
async def get_available_dates(location: str):
    try:
        df = get_data_for_location(location)
        
        if 'date' not in df.columns:
            raise ValueError(f"Could not find 'date' column. Found: {list(df.columns)}")
            
        # Clean the dates: Convert to string and strip out the '0' or 'nan' junk rows
        unique_dates = [
            str(d) for d in df['date'].unique().tolist() 
            if str(d).strip() not in ('0', 'nan', 'NaN', '')
        ]
        
        return {"location": location, "dates": unique_dates}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/pv-forecast-day")
async def get_pv_forecast_day(
    location: str = Query(...), 
    date: str = Query(...),
    num_panels: int = Query(10) # Default fixed to 10
):
    try:
        df = get_data_for_location(location)
        day_df = df[df['date'] == date]
        
        if day_df.empty:
            return {"location": location, "date": date, "forecast": []}

        # CALCULATE SYSTEM CAPACITY
        # 640W per panel = 0.64 kW
        system_capacity = num_panels * 0.64
        
        data = []
        for _, row in day_df.iterrows():
            data.append({
                "time": str(row['time']),
                "ghi_pyr": round(float(row['ghi_pyr']), 2),
                "dni": round(float(row['dni']), 2),
                "dhi": round(float(row['dhi']), 2),
                "air_temperature": round(float(row['air_temperature']), 2),
                "relative_humidity": round(float(row['relative_humidity']), 2),
                "wind_speed": round(float(row['wind_speed']), 2),
                "power_output": round(float(row['power_average_w_normalized']) * system_capacity, 2) 
            })
            
        return {
            "location": location, 
            "date": date, 
            "num_panels": num_panels,
            "system_capacity_kw": round(system_capacity, 2),
            "forecast": data
        }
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