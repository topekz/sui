"""Configurable plant parameters with documented basis.

data/reference_plant.json stores engineering units; PlantConfig[...] returns SI.
Every entry carries value, unit, min, max, kind and basis. kind is one of:
  published  - traceable public source
  standard   - reference condition from a standard
  assumption - engineering assumption, NOT measured plant data
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

DEFAULT_PATH = Path(__file__).parent / "data" / "reference_plant.json"  # Stage 1, 1x1 single pressure
CCGT_PATH = Path(__file__).parent / "data" / "ccgt_2x2x1.json"  # Stage 2 onwards
KINDS = {"published", "standard", "assumption"}
_TO_SI = {
    "-": lambda v: v, "%": lambda v: v / 100, "K": lambda v: v, "kg/s": lambda v: v,
    "degC": lambda v: v + 273.15, "bar": lambda v: v * 1e5, "mbar": lambda v: v * 100.0,
    "kPa": lambda v: v * 1e3, "MW": lambda v: v * 1e6, "kW": lambda v: v * 1e3, "Pa": lambda v: v,
}


@dataclass(frozen=True)
class Parameter:
    value: float
    unit: str
    min: float
    max: float
    kind: str
    description: str
    basis: str

    @property
    def si(self) -> float:
        return _TO_SI[self.unit](self.value)


class PlantConfig:
    def __init__(self, parameters: dict[str, Parameter], sources: dict[str, str] | None = None):
        for name, p in parameters.items():
            if p.unit not in _TO_SI:
                raise ValueError(f"{name}: unknown unit {p.unit!r}")
            if p.kind not in KINDS:
                raise ValueError(f"{name}: unknown kind {p.kind!r}")
            if not p.basis.strip():
                raise ValueError(f"{name}: a basis is required")
            if not p.min <= p.value <= p.max:
                raise ValueError(f"{name} = {p.value} {p.unit} outside {p.min}-{p.max}")
        self.parameters = dict(parameters)
        self.sources = dict(sources or {})

    @classmethod
    def load(cls, path: Path | str = DEFAULT_PATH) -> "PlantConfig":
        """Read a parameter file. "extends" names a base file in data/ (or next to
        this one); entries here replace or add whole parameters."""
        path = Path(path)
        raw = json.loads(path.read_text(encoding="utf-8"))
        base = cls({})
        if "extends" in raw:
            local = path.parent / raw["extends"]
            base = cls.load(local if local.exists() else DEFAULT_PATH.parent / raw["extends"])
        new = {k: Parameter(**v) for k, v in raw["parameters"].items()}
        return cls({**base.parameters, **new}, {**base.sources, **raw.get("sources", {})})

    def __getitem__(self, name: str) -> float:
        """Value in SI units."""
        return self.parameters[name].si

    def with_values(self, **changes: float) -> "PlantConfig":
        """Copy with new values in each parameter's own engineering unit.

        Use '__' for '.': cfg.with_values(gt__eta_c=86)
        """
        new = dict(self.parameters)
        for key, value in changes.items():
            name = key.replace("__", ".")
            if name not in new:
                raise KeyError(name)
            new[name] = Parameter(**{**new[name].__dict__, "value": value})
        return PlantConfig(new, self.sources)
