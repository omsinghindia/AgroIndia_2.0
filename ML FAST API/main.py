from ast import Str
from distutils.command.config import config
from urllib import response

from fastapi import FastAPI, File, UploadFile, HTTPException, Query
# from markupsafe import Markup
import re
import io
# from numpy.core.setup_common import file
from starlette.responses import Response
import io
from PIL import Image, ImageOps
import torch
from torchvision import transforms
import pickle
from utils.disease import disease_dic
from utils.fertilizer import fertilizer_dic
from utils.model import ResNet9
import pandas as pd
import requests
import json
import os
from fastapi.middleware.cors import CORSMiddleware
from utils.plant_id_health import format_plant_id_response, plant_id_health_assessment

disease_classes = ['Apple___Apple_scab',
                   'Apple___Black_rot',
                   'Apple___Cedar_apple_rust',
                   'Apple___healthy',
                   'Blueberry___healthy',
                   'Cherry_(including_sour)___Powdery_mildew',
                   'Cherry_(including_sour)___healthy',
                   'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
                   'Corn_(maize)___Common_rust_',
                   'Corn_(maize)___Northern_Leaf_Blight',
                   'Corn_(maize)___healthy',
                   'Grape___Black_rot',
                   'Grape___Esca_(Black_Measles)',
                   'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
                   'Grape___healthy',
                   'Orange___Haunglongbing_(Citrus_greening)',
                   'Peach___Bacterial_spot',
                   'Peach___healthy',
                   'Pepper,_bell___Bacterial_spot',
                   'Pepper,_bell___healthy',
                   'Potato___Early_blight',
                   'Potato___Late_blight',
                   'Potato___healthy',
                   'Raspberry___healthy',
                   'Soybean___healthy',
                   'Squash___Powdery_mildew',
                   'Strawberry___Leaf_scorch',
                   'Strawberry___healthy',
                   'Tomato___Bacterial_spot',
                   'Tomato___Early_blight',
                   'Tomato___Late_blight',
                   'Tomato___Leaf_Mold',
                   'Tomato___Septoria_leaf_spot',
                   'Tomato___Spider_mites Two-spotted_spider_mite',
                   'Tomato___Target_Spot',
                   'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
                   'Tomato___Tomato_mosaic_virus',
                   'Tomato___healthy']

disease_model_path = 'Pickle\Plant_Diseas.pth'
disease_model = ResNet9(3, len(disease_classes))
disease_model.load_state_dict(torch.load(disease_model_path, map_location=torch.device('cpu')))
disease_model.eval()


def _build_disease_transform():
    """Square 256×256 matches common PlantVillage-style training; optional ImageNet normalize via env."""
    steps = [
        transforms.Resize((256, 256)),
        transforms.ToTensor(),
    ]
    if os.environ.get("PLANT_DISEASE_IMAGENET_NORM", "").strip().lower() in ("1", "true", "yes"):
        steps.append(
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225],
            )
        )
    return transforms.Compose(steps)


_disease_transform = _build_disease_transform()


def run_local_disease_model(image: Image.Image) -> dict:
    img_t = _disease_transform(image)
    img_u = torch.unsqueeze(img_t, 0)
    with torch.inference_mode():
        yb = disease_model(img_u)
    logits = yb[0]
    probs = torch.softmax(logits, dim=0)
    k = min(3, len(disease_classes))
    topk = torch.topk(probs, k=k)
    top_predictions = [
        {
            "class": disease_classes[idx.item()],
            "label": disease_classes[idx.item()]
            .replace("___", " ")
            .replace("_", " "),
            "confidence": round(float(p.item()), 4),
        }
        for p, idx in zip(topk.values, topk.indices)
    ]
    pred_idx = int(torch.argmax(logits).item())
    prediction = disease_classes[pred_idx]

    final = str(prediction).replace("___", " ").replace("_", " ")

    raw_html = disease_dic.get(prediction)
    if raw_html is None:
        raw_html = (
            f"<b>Predicted label</b>: {prediction}<br/><br/>"
            "No care guide is mapped for this class in disease_dic. "
            "Check that dictionary keys match disease_classes exactly."
        )
    to_clean = re.compile("<.*?>")
    cleantext = re.sub(to_clean, "", str(raw_html))

    out = {
        "Diseas": final,
        "Steps & Suggestions": cleantext,
        "top_predictions": top_predictions,
        "prediction_source": "local",
    }
    if top_predictions and top_predictions[0]["confidence"] < 0.12:
        out["Steps & Suggestions"] = (
            cleantext
            + "\n\nNote: Low confidence from the on-device model. For a cloud second opinion, set "
            "environment variable PLANT_ID_API_KEY (see https://web.plant.id/) and restart this API."
        )
    return out


pipe=pickle.load(open('Pickle/Crop_Rec.pkl','rb'))
pipe1=pickle.load(open('Pickle/Yield_final.pkl','rb'))

def _repair_old_sklearn_pickle(obj, seen=None):
    """
    Backfill attributes expected by newer sklearn versions after unpickling
    models trained with older versions.
    """
    if seen is None:
        seen = set()
    oid = id(obj)
    if oid in seen:
        return
    seen.add(oid)

    # ColumnTransformer in newer sklearn expects this runtime cache attribute.
    if hasattr(obj, "transformers_") and not hasattr(obj, "_name_to_fitted_passthrough"):
        try:
            setattr(obj, "_name_to_fitted_passthrough", {})
        except Exception:
            pass
    # OneHotEncoder compatibility fields introduced in newer sklearn.
    if hasattr(obj, "categories_") and not hasattr(obj, "_infrequent_enabled"):
        try:
            setattr(obj, "_infrequent_enabled", False)
        except Exception:
            pass
    if hasattr(obj, "categories_") and not hasattr(obj, "_drop_idx_after_grouping"):
        try:
            setattr(obj, "_drop_idx_after_grouping", None)
        except Exception:
            pass
    if hasattr(obj, "categories_") and not hasattr(obj, "_infrequent_indices"):
        try:
            setattr(obj, "_infrequent_indices", None)
        except Exception:
            pass
    if hasattr(obj, "categories_") and not hasattr(obj, "_default_to_infrequent_mappings"):
        try:
            setattr(obj, "_default_to_infrequent_mappings", None)
        except Exception:
            pass
    if hasattr(obj, "categories_") and not hasattr(obj, "_n_features_outs"):
        try:
            setattr(obj, "_n_features_outs", [len(cats) for cats in getattr(obj, "categories_", [])])
        except Exception:
            pass
    if hasattr(obj, "categories_") and not hasattr(obj, "sparse_output"):
        try:
            setattr(obj, "sparse_output", bool(getattr(obj, "sparse", True)))
        except Exception:
            pass

    # Walk common containers/attributes recursively.
    for attr in ("steps", "named_steps", "transformers", "transformers_", "estimators", "pipeline", "model"):
        if not hasattr(obj, attr):
            continue
        try:
            value = getattr(obj, attr)
        except Exception:
            continue
        if isinstance(value, dict):
            for v in value.values():
                _repair_old_sklearn_pickle(v, seen)
        elif isinstance(value, (list, tuple)):
            for item in value:
                if isinstance(item, tuple):
                    for part in item:
                        _repair_old_sklearn_pickle(part, seen)
                else:
                    _repair_old_sklearn_pickle(item, seen)
        else:
            _repair_old_sklearn_pickle(value, seen)

_repair_old_sklearn_pickle(pipe)
_repair_old_sklearn_pickle(pipe1)

df=pd.read_csv('Data/crop_recommendation.csv')
req=pd.read_csv('Data/FertilizerData.csv')
data3=pd.read_excel('Data/Gujarat_Village_Final.xlsx')

lb=pipe.classes_.tolist()

app1 = FastAPI(
    title="Agriculture Service by Grow Farm",
    description="""Take soil parameters from farmer and recommand crop""",
    version="0.0.1",
)
origins = [
    "http://localhost",
    "http://localhost:8000",
    "*"
]


app1.add_middleware(
     CORSMiddleware,
     allow_origins=origins,
     allow_credentials=True,
     allow_methods=["*"],
     allow_headers=["*"],
)
# apiid='b56e6807765bfa742b5c07f6b3f58deb'
#
#     #####################  weather start
# URL=f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={apiid}"
# def predict_image(img, model=disease_model):
#     """
#     Transforms image to tensor and predicts disease label
#     :params: image
#     :return: prediction (string)
#     """
#     transform = transforms.Compose([
#         transforms.Resize(256),
#         transforms.ToTensor(),
#     ])
#     image = Image.open(io.BytesIO(img))
#     img_t = transform(image)
#     img_u = torch.unsqueeze(img_t, 0)
#
#     # Get predictions from model
#     yb = model(img_u)
#     # Pick index with highest probability
#     _, preds = torch.max(yb, dim=1)
#     prediction = disease_classes[preds[0].item()]
#     # Retrieve the class label
#     return prediction

# Yield regressor (Yield_final.pkl) was trained on Gujarat APY data only — fixed district / season / crop vocabularies.
YIELD_GUJARAT_DISTRICTS = [
    "Ahmadabad",
    "Amreli",
    "Anand",
    "Banaskantha",
    "Bharuch",
    "Bhavnagar",
    "Dang",
    "Dohad",
    "Gandhinagar",
    "Jamnagar",
    "Junagadh",
    "Kachchh",
    "Kheda",
    "Mahesana",
    "Narmada",
    "Navsari",
    "Panchmahals",
    "Patan",
    "Porbandar",
    "Rajkot",
    "Sabarkantha",
    "Surat",
    "Surendranagar",
    "Tapi",
    "Vadodara",
    "Valsad",
]
YIELD_VALID_SEASONS = frozenset({"Kharif", "Rabi", "Summer", "WholeYear"})
YIELD_SEASON_ALIASES = {
    "zaid": "Summer",
    "autumn": "Summer",
    "whole year": "WholeYear",
    "wholeyear": "WholeYear",
    "kharif": "Kharif",
    "rabi": "Rabi",
    "summer": "Summer",
}
YIELD_VALID_CROPS = frozenset(
    {
        "Arhar/Tur",
        "Bajra",
        "Banana",
        "Castor seed",
        "Cotton(lint)",
        "Dry chillies",
        "Garlic",
        "Gram",
        "Groundnut",
        "Jowar",
        "Maize",
        "Moong(Green Gram)",
        "Moth",
        "Onion",
        "Potato",
        "Pulses total",
        "Rapeseed &Mustard",
        "Rice",
        "Sesamum",
        "Small millets",
        "Soyabean",
        "Sugarcane",
        "Tobacco",
        "Urad",
        "Wheat",
    }
)


def _yield_normalize_season(raw: str) -> str:
    s = (raw or "").strip()
    if not s:
        return "Kharif"
    if s in YIELD_VALID_SEASONS:
        return s
    key = s.lower()
    if key in YIELD_SEASON_ALIASES:
        return YIELD_SEASON_ALIASES[key]
    return s


def _yield_resolve_crop(raw: str):
    c = (raw or "").strip()
    if c in YIELD_VALID_CROPS:
        return c
    low = c.lower()
    for v in YIELD_VALID_CROPS:
        if v.lower() == low:
            return v
    return None


def _yield_proxy_gujarat_district(user_district: str) -> str:
    """Map any user district to a Gujarat label known to the one-hot encoder."""
    d = (user_district or "").strip()
    if d in YIELD_GUJARAT_DISTRICTS:
        return d
    h = sum(ord(x) for x in d) % len(YIELD_GUJARAT_DISTRICTS)
    return YIELD_GUJARAT_DISTRICTS[h]


def _yield_prediction_dataframe(
    state_enc: str,
    enc_district: str,
    season: str,
    crop: str,
    area,
    nit,
    pot,
    phos,
    ph,
    temp1: float,
) -> pd.DataFrame:
    """Build a single-row frame with columns in the exact order the pickled pipeline expects."""
    if enc_district not in YIELD_GUJARAT_DISTRICTS:
        enc_district = YIELD_GUJARAT_DISTRICTS[0]
    cols = list(pipe1.feature_names_in_)
    row = {
        "State_Name": state_enc,
        "District_Name": enc_district,
        "Crop_Year": int(2022),
        "Season": season,
        "Crop": crop,
        "Area": int(area),
        "N": int(nit),
        "P": int(pot),
        "K": int(phos),
        "PH": float(ph),
        "TEM": float(temp1),
    }
    return pd.DataFrame([[row[c] for c in cols]], columns=cols)


def _yield_weather_query(city: str, user_state: str | None) -> str:
    c = (city or "").strip()
    st = (user_state or "").strip()
    if st:
        return f"{c},{st},India"
    return f"{c},India"


def predict_yield(dic):
    city = dic.get("location")
    user_state = (dic.get("user_state") or "").strip() or "Uttar Pradesh"
    season_raw = dic.get("season")
    area = dic.get("Area")
    crop_raw = dic.get("crop")
    nit = dic.get("nit")
    pot = dic.get("pot")
    phos = dic.get("phos")
    ph = dic.get("ph")

    season = _yield_normalize_season(season_raw)
    if season not in YIELD_VALID_SEASONS:
        raise ValueError(
            f"Invalid season '{season_raw}'. Use one of: {', '.join(sorted(YIELD_VALID_SEASONS))}."
        )

    crop = _yield_resolve_crop(crop_raw)
    if crop is None:
        sample = ", ".join(sorted(YIELD_VALID_CROPS)[:8])
        raise ValueError(
            f"Invalid crop '{crop_raw}'. Pick an exact training label (e.g. {sample}, …)."
        )

    enc_district = _yield_proxy_gujarat_district(city)
    state_enc = "Gujarat"

    apiid = "b56e6807765bfa742b5c07f6b3f58deb"
    weather_q = _yield_weather_query(city, user_state)
    response = requests.get(
        "https://api.openweathermap.org/data/2.5/weather",
        params={"q": weather_q, "appid": apiid},
        timeout=15,
    ).json()
    if isinstance(response, dict) and response.get("main") and response["main"].get("temp") is not None:
        temp1 = float(response["main"]["temp"]) - 273.0
    else:
        temp1 = 27.0

    data = _yield_prediction_dataframe(
        state_enc, enc_district, season, crop, area, nit, pot, phos, ph, temp1
    )
    try:
        res = pipe1.predict(data)
    except ValueError as exc:
        if "unknown categories" in str(exc).lower():
            raise ValueError(
                "Yield model rejected categorical values. "
                "Restart the FastAPI process (uvicorn) so the latest yield code is loaded, "
                f"then retry. ({exc})"
            ) from exc
        raise
    return {
        "yield_by_season": {season: res.tolist()},
        "meta": {
            "user_district": (city or "").strip(),
            "user_state": user_state,
            "weather_query": weather_q,
            "temperature_c_used": round(temp1, 2),
            "model_encoding_state": state_enc,
            "model_encoding_district": enc_district,
            "season_used": season,
            "crop_used": crop,
            "note": (
                "The yield model was trained on Gujarat government crop statistics. "
                "Your Uttar Pradesh district selects weather; a Gujarat district label is used internally "
                "so the encoder accepts the row. Treat results as indicative, not a field guarantee."
            ),
        },
    }


def predict_res(inp):
    city=inp.get("location")

    n=inp.get("nit")
    p=inp.get("pot")
    k=inp.get("phos")
    ph=inp.get("ph")
    rain=inp.get("rain")
    apiid = 'b56e6807765bfa742b5c07f6b3f58deb'

    #####################  weather start
    URL = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={apiid}"

    response = requests.get(URL, timeout=15).json()
    if isinstance(response, dict) and response.get("main"):
        calvin = response["main"].get("temp")
        humi = response["main"].get("humidity")
        temp = float(calvin - 273) if calvin is not None else 27.0
        humi = float(humi) if humi is not None else 60.0
    else:
        # Fallback defaults prevent 500s on unknown locations / API issues.
        temp = 27.0
        humi = 60.0



    # print(response)


    ####################  weather end
    # data = np.array([[n,p, k, 23.603016, 60.3, ph, 140.91]])
    data=pd.DataFrame({"N":[n],"P":[p],"K":[k],"temperature":temp,"humidity":humi,"ph":[ph],"rainfall":[rain]})
    res=pipe.predict(data)
    probab=pipe.predict_proba(data)

    final_crop=sorted(list(enumerate(probab[0])) ,reverse=True,key=lambda x:x[1])[0:5]
    result=[]   #facult=data.loc[filt,'Faculties']
    for i in final_crop:
        crp=lb[i[0]]
        filt=req['Crop']==crp
        nitrogen=req.loc[filt,"N"]
        nitrogen=nitrogen.tolist()

        phosp=req.loc[filt,"P"]
        phosp=phosp.tolist()

        calsh=req.loc[filt,"K"]
        calsh=calsh.tolist()

        ph=req.loc[filt,"pH"]
        ph=ph.tolist()

#         filt2=df['label']==
        temp=df[df['label']==crp]['temperature'].mean()
        hum=df[df['label']==crp]['humidity'].mean()
        rain=df[df['label']==crp]['rainfall'].mean()
        
        # print(type(nitrogen))
        result.append({'Crop':lb[i[0]],'Prob':i[1],'Requir_Nitro':nitrogen[0],'Require_Phosp':phosp[0],'Require_cal':calsh[0],'Requir_Ph':ph[0],
                  'Require_temp':temp.tolist(),'Require_humidity':hum.tolist(),'Require_rain':rain.tolist(),'User_temp':temp,'User_humidity':humi})

    
    # result1=result.to_json()
    print(type(result))
    return result
@app1.get('/<id>')
def index(id):
    return{'id':id}

api_key_forcast='7ec233d4e007782a359aac89def2d631'

@app1.get('/weather/<city>')
def Weather_forecast(city):
    url = f'https://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key_forcast}'
    req = requests.get(url)
    data = req.json()

    #Let's get the name, the longitude and latitude
    name = data['name']
    lon = data['coord']['lon']
    lat = data['coord']['lat']
    url2 = f'https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={api_key_forcast}'
    req2=requests.get(url2)
    data2=req2.json()
    final=[]
    for i in range(40):
        wet=data2['list'][i]['weather'][0]['main']
        disc=data2['list'][i]['weather'][0]['description']
        temp_min=data2['list'][i]['main']['temp_min']
        temp_max=data2['list'][i]['main']['temp_max']
        time=data2['list'][i]['dt_txt'].split(' ')
        wind=data2['list'][0]['wind']['speed']
        final.append({time[0]:{time[1]:{'Weather':disc,'temp_min':temp_min,'temp_max':temp_max,'wind':wind,'Allover':wet}}})
    return final
@app1.get('/District/<dist>')
def find_city(dist):
    # dist_list=['Kachchh' 'Banas Kantha' 'Patan' 'Mahesana' 'Sabar Kantha' 'Gandhinagar'
    #       'Ahmadabad' 'Surendranagar' 'Rajkot' 'Jamnagar' 'Porbandar' 'Junagadh'
    #       'Amreli' 'Bhavnagar' 'Anand' 'Kheda' 'Panch Mahals' 'Dohad' 'Vadodara'
    #        'Narmada' 'Bharuch' 'The Dangs' 'Navsari' 'Valsad' 'Surat' 'Tapi']


    print(data3['District'].unique())
    temp = data3[data3['District'] == dist]
    res = temp['Taluka'].unique().tolist()
    village_map=[]
    for i in res:
        temp2=data3[data3['Taluka'] ==i]
        village=temp2['Village'].unique().tolist()
        village_map.append({i:village})

    return res,village_map

@app1.get('/Crop_Recommandation/{city}/{N}/{P}/{K}/{Ph}/{rain}')

def predict(city: str, N: int, P: int, K: int, Ph: float, rain: float):

    result_crop=predict_res({"location":city,"nit":N,"pot":P,"phos":K,"ph":Ph,"rain":rain})
    #return result_crop
    print(type(result_crop))
    # data1=result_crop.pandas().to_json(orient="records")
    data1=json.dumps(result_crop)
    data=json.loads(data1)
    print(data)
    return data

@app1.get('/Crop_Yield/{dist}/{season}/{crop}/{area}/{N}/{P}/{K}/{Ph}')
def production(
    dist: str,
    season: str,
    crop: str,
    area: int,
    N: int,
    P: int,
    K: int,
    Ph: float,
    state: str | None = Query(
        None,
        description="State for OpenWeather lookup (e.g. Uttar Pradesh). Model encoding still uses Gujarat proxy.",
    ),
):
    try:
        out = predict_yield(
            {
                "location": (dist or "").strip(),
                "user_state": (state or "").strip() or None,
                "season": (season or "").strip(),
                "crop": (crop or "").strip(),
                "Area": area,
                "nit": N,
                "pot": P,
                "phos": K,
                "ph": Ph,
            }
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"Yield": out["yield_by_season"], "meta": out["meta"]}

@app1.post('/Crop_Diseas')
async def prediction_view(file: UploadFile = File(...)):
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty image upload.")
    try:
        image = Image.open(io.BytesIO(raw))
        image = ImageOps.exif_transpose(image).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}")

    local_out = run_local_disease_model(image)

    api_key = os.environ.get("PLANT_ID_API_KEY", "").strip()
    if api_key:
        plant_raw = plant_id_health_assessment(raw, api_key)
        if plant_raw:
            cloud = format_plant_id_response(plant_raw)
            if cloud:
                cloud["local_model_hint"] = {
                    "Diseas": local_out["Diseas"],
                    "top_predictions": local_out["top_predictions"],
                }
                return cloud

    return local_out

