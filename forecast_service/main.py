from __future__ import annotations

import os
import secrets
from datetime import date, timedelta
from typing import Literal

import pandas as pd
from darts import TimeSeries
from darts.models import ExponentialSmoothing
from darts.utils.utils import ModelMode, SeasonalityMode
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="SmartSales Forecast Service", version="0.1.0")


class DailySales(BaseModel):
    date: date
    sales: float = Field(ge=0)


class ForecastRequest(BaseModel):
    history: list[DailySales] = Field(min_length=42, max_length=730)
    horizon: Literal[7, 30, 90] = 30


def build_model() -> ExponentialSmoothing:
    return ExponentialSmoothing(
        trend=ModelMode.ADDITIVE,
        damped=True,
        seasonal=SeasonalityMode.ADDITIVE,
        seasonal_periods=7,
    )


def to_series(history: list[DailySales]) -> TimeSeries:
    frame = pd.DataFrame(
        {"date": pd.to_datetime([item.date for item in history]), "sales": [item.sales for item in history]}
    ).sort_values("date")
    if frame["date"].duplicated().any():
        raise HTTPException(status_code=422, detail="Sales history contains duplicate dates.")

    expected_dates = pd.date_range(frame["date"].iloc[0], frame["date"].iloc[-1], freq="D")
    frame = frame.set_index("date").reindex(expected_dates, fill_value=0).rename_axis("date").reset_index()
    return TimeSeries.from_dataframe(frame, time_col="date", value_cols="sales", freq="D")


def accuracy_from_holdout(series: TimeSeries) -> float | None:
    validation_size = 14
    if len(series) < 42:
        return None
    train = series[:-validation_size]
    actual = series[-validation_size:]
    model = build_model()
    model.fit(train)
    predicted = model.predict(validation_size)
    actual_values = actual.values(copy=False).reshape(-1)
    predicted_values = predicted.values(copy=False).reshape(-1)
    denominator = float(abs(actual_values).sum())
    if denominator == 0:
        return None
    weighted_absolute_percentage_error = float(abs(actual_values - predicted_values).sum()) / denominator
    return round(max(0.0, min(100.0, (1 - weighted_absolute_percentage_error) * 100)), 1)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/forecast")
def forecast(
    request: ForecastRequest,
    x_forecast_token: str | None = Header(default=None),
) -> dict[str, object]:
    expected_token = os.getenv("FORECAST_API_KEY", "")
    if not expected_token or not x_forecast_token or not secrets.compare_digest(x_forecast_token, expected_token):
        raise HTTPException(status_code=401, detail="Unauthorized forecast request.")

    ordered_history = sorted(request.history, key=lambda item: item.date)
    series = to_series(ordered_history)
    accuracy = accuracy_from_holdout(series)
    model = build_model()
    model.fit(series)
    prediction = model.predict(request.horizon)

    last_date = ordered_history[-1].date
    forecast_points = [
        {"date": (last_date + timedelta(days=index + 1)).isoformat(), "sales": round(max(0.0, float(value)), 2)}
        for index, value in enumerate(prediction.values(copy=False).reshape(-1))
    ]
    forecast_total = sum(point["sales"] for point in forecast_points)
    comparison_size = min(request.horizon, len(ordered_history))
    comparison_total = sum(item.sales for item in ordered_history[-comparison_size:])
    growth = ((forecast_total - comparison_total) / comparison_total * 100) if comparison_total else None

    return {
        "data": {
            "horizon": request.horizon,
            "forecast": forecast_points,
            "forecasted_sales": round(forecast_total, 2),
            "growth_percentage": round(growth, 1) if growth is not None else None,
            "accuracy_percentage": accuracy,
            "accuracy_method": "14-day holdout weighted absolute percentage accuracy",
            "model": "Darts ExponentialSmoothing (additive trend, damped, weekly seasonality)",
        }
    }


