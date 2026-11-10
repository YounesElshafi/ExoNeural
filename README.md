# ExoNeural

ExoNeural is a team project from the 2025 NASA Space Apps Challenge. It classifies exoplanet candidates from mission catalog measurements and explores predictions in an interactive React interface. Younes Elshafi led the team and developed the ensemble models.

[Watch the recorded demo](Gif/Gif.gif) · [Open the training notebook](Notebook/ExoNeural.ipynb)

## Run locally

Use Python 3.11 and Node.js 22.12 or later. Clone the repository, then start the backend and frontend in separate terminals.

**Backend**

```bash
cd web/backend
python -m pip install -r requirements.txt
python app.py
```

**Frontend**

```bash
cd web/exoneural
npm ci
npm run dev
```

Open http://localhost:5173. In development, the frontend sends predictions to http://localhost:5000. Set `VITE_API_URL` in the frontend environment to use a different API. Set `CORS_ORIGINS` on the backend if you serve the frontend from another origin.

With Docker running, you can also start the stack from the repository root with `docker compose up --build`. Open http://localhost for the frontend. Its Nginx server proxies requests under `/api` to Flask.

## How it works

- [Data](Data/) contains the Kepler, K2, and TESS catalog exports used by the team.
- [Notebook](Notebook/) contains the exploratory analysis, feature engineering, and model experiments.
- [Flask backend](web/backend/) validates requests, derives six features from the 25 catalog measurements, and runs the bundled LightGBM classifier. It returns one of three classes with probabilities.
- [React frontend](web/exoneural/) provides an input form, results, a mission log, and a galaxy visualization.

The API exposes `GET /` for service status, `POST /predict` for one candidate, and `POST /batch_predict` for up to 100 candidates. The [API tests](web/backend/tests/test_app.py) include a complete example request.

## Tests

Run `python -m pip install -r test_requirements.txt` and `python -m pytest` from `web/backend`. Run `npm run test:run` and `npm run build` from `web/exoneural`.

The classifications are model estimates from a hackathon experiment. Confirming an exoplanet requires independent astronomical evidence.
