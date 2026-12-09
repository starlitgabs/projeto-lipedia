#!/usr/bin/env python3
"""
LIPedia — Validador de integridade de dados (GeoJSON + JSON).
Verifica correspondência 1:1 de IDs, schema obrigatório, traduções PT/EN,
polígonos GeoJSON fechados/válidos e referências bibliográficas.
Uso: python scripts/validate_data.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
GENERAL_PROVINCE_ID = "general"

VALID_TYPES = {"cfb", "oceanic_plateau", "volcanic_margin", "silicic", "intrusive_dike"}
VALID_ERAS = {"cenozoic", "mesozoic", "paleozoic", "proterozoic"}
VALID_TOPICS = {
    "geochronology",
    "geochemistry",
    "petrogenesis",
    "stratigraphy",
    "tectonics",
    "geodynamics",
    "paleomagnetism",
    "climate_extinction",
    "mineralization",
    "review",
}
BILINGUAL_PROVINCE_FIELDS = [
    "name",
    "region",
    "geologicalPeriod",
    "summary",
    "lithology",
    "geodynamics",
    "environmentalImpact",
    "mineralResources",
]


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        raise RuntimeError(f"Erro ao ler {path.name}: {exc}") from exc


def validate_bilingual(obj: object, label: str, errors: list[str]) -> None:
    if not isinstance(obj, dict):
        errors.append(f"{label} deve ser um objeto {{pt, en}}")
        return
    for lang in ("pt", "en"):
        val = obj.get(lang)
        if not isinstance(val, str) or not val.strip():
            errors.append(f"{label}.{lang} está ausente ou vazio")


def validate_groups(groups: object, pid: str, errors: list[str]) -> None:
    if not isinstance(groups, list) or not groups:
        errors.append(f"province '{pid}'.groups deve ser uma lista não vazia")
        return
    for j, grp in enumerate(groups):
        prefix = f"province '{pid}'.groups[{j}]"
        if not isinstance(grp.get("id"), str) or not grp["id"].strip():
            errors.append(f"{prefix}.id inválido")
        for field in ("name", "subtitle", "region", "summary", "lithology", "mineralResources"):
            validate_bilingual(grp.get(field), f"{prefix}.{field}", errors)
        strat = grp.get("stratigraphy")
        if not isinstance(strat, list) or not strat:
            errors.append(f"{prefix}.stratigraphy deve ser lista não vazia")
        else:
            for k, item in enumerate(strat):
                validate_bilingual(item.get("name"), f"{prefix}.stratigraphy[{k}].name", errors)
                validate_bilingual(item.get("detail"), f"{prefix}.stratigraphy[{k}].detail", errors)


def validate_ring(ring: list, label: str, errors: list[str]) -> None:
    if not isinstance(ring, list) or len(ring) < 4:
        errors.append(f"{label}: anel deve ter pelo menos 4 coordenadas")
        return
    if ring[0] != ring[-1]:
        errors.append(f"{label}: anel não está fechado (primeiro != último ponto)")
    for idx, pt in enumerate(ring):
        if not isinstance(pt, list) or len(pt) < 2:
            errors.append(f"{label}[{idx}]: ponto inválido {pt!r}")
            continue
        lon, lat = pt[0], pt[1]
        if not (-180.0 <= lon <= 180.0) or not (-90.0 <= lat <= 90.0):
            errors.append(f"{label}[{idx}]: coordenada fora dos limites ({lon}, {lat})")


def main() -> int:
    errors: list[str] = []

    provinces = load_json(DATA_DIR / "provinces.json")
    geojson = load_json(DATA_DIR / "lips.geojson")
    publications = load_json(DATA_DIR / "publications.json")

    if not isinstance(provinces, list) or not provinces:
        errors.append("provinces.json deve ser uma lista não vazia")
        return report(errors, 0, 0, 0)

    # 1. Validar provinces.json
    province_ids: set[str] = set()
    for i, prov in enumerate(provinces):
        pid = prov.get("id")
        if not isinstance(pid, str) or not pid.strip():
            errors.append(f"provinces[{i}]: id inválido")
            continue
        if pid in province_ids:
            errors.append(f"provinces[{i}]: id duplicado '{pid}'")
        province_ids.add(pid)

        if prov.get("type") not in VALID_TYPES:
            errors.append(f"province '{pid}': type inválido '{prov.get('type')}'")
        if prov.get("era") not in VALID_ERAS:
            errors.append(f"province '{pid}': era inválida '{prov.get('era')}'")

        age = prov.get("ageMa", {})
        if not isinstance(age, dict) or not all(isinstance(age.get(k), (int, float)) for k in ("peak", "min", "max")):
            errors.append(f"province '{pid}': ageMa deve conter peak, min e max numéricos")
        elif age["min"] > age["max"]:
            errors.append(f"province '{pid}': ageMa.min ({age['min']}) > ageMa.max ({age['max']})")

        for num_field in ("areaKm2", "originalAreaKm2", "volumeKm3", "maxThicknessM"):
            val = prov.get(num_field)
            if not isinstance(val, (int, float)) or val <= 0:
                errors.append(f"province '{pid}': {num_field} deve ser número > 0")

        bbox = prov.get("bbox")
        if not isinstance(bbox, list) or len(bbox) != 4:
            errors.append(f"province '{pid}': bbox deve ter 4 números [minLon, minLat, maxLon, maxLat]")

        for field in BILINGUAL_PROVINCE_FIELDS:
            validate_bilingual(prov.get(field), f"province '{pid}'.{field}", errors)

        if "subunits" in prov:
            if not isinstance(prov["subunits"], list):
                errors.append(f"province '{pid}'.subunits deve ser lista")
            else:
                for j, sub in enumerate(prov["subunits"]):
                    validate_bilingual(sub.get("name"), f"province '{pid}'.subunits[{j}].name", errors)
                    validate_bilingual(sub.get("detail"), f"province '{pid}'.subunits[{j}].detail", errors)

        if "groups" in prov:
            validate_groups(prov["groups"], pid, errors)

    # 2. Validar lips.geojson
    geo_ids: set[str] = set()
    features = geojson.get("features", []) if isinstance(geojson, dict) else []
    if geojson.get("type") != "FeatureCollection" or not isinstance(features, list):
        errors.append("lips.geojson deve ser um FeatureCollection válido")
    for i, feat in enumerate(features):
        fid = (feat.get("properties") or {}).get("id")
        if not isinstance(fid, str) or not fid.strip():
            errors.append(f"lips.geojson features[{i}]: properties.id ausente")
            continue
        if fid in geo_ids:
            errors.append(f"lips.geojson: id duplicado '{fid}'")
        geo_ids.add(fid)

        geom = feat.get("geometry") or {}
        gtype = geom.get("type")
        coords = geom.get("coordinates")
        if gtype == "Polygon":
            for r_idx, ring in enumerate(coords or []):
                validate_ring(ring, f"geojson '{fid}' ring[{r_idx}]", errors)
        elif gtype == "MultiPolygon":
            for p_idx, poly in enumerate(coords or []):
                for r_idx, ring in enumerate(poly):
                    validate_ring(ring, f"geojson '{fid}' poly[{p_idx}] ring[{r_idx}]", errors)
        else:
            errors.append(f"geojson '{fid}': tipo de geometria não suportado '{gtype}'")

    # Correspondência 1:1
    missing_geo = province_ids - geo_ids
    extra_geo = geo_ids - province_ids
    if missing_geo:
        errors.append(f"Províncias sem geometria em lips.geojson: {sorted(missing_geo)}")
    if extra_geo:
        errors.append(f"Geometrias em lips.geojson sem metadados em provinces.json: {sorted(extra_geo)}")

    # 3. Validar publications.json
    pub_ids: set[str] = set()
    pubs_per_province: dict[str, int] = {pid: 0 for pid in province_ids}
    general_count = 0
    if not isinstance(publications, list) or not publications:
        errors.append("publications.json deve ser uma lista não vazia")
    else:
        for i, pub in enumerate(publications):
            pub_id = pub.get("id")
            if not isinstance(pub_id, str) or not pub_id.strip():
                errors.append(f"publications[{i}]: id inválido")
                continue
            if pub_id in pub_ids:
                errors.append(f"publications[{i}]: id duplicado '{pub_id}'")
            pub_ids.add(pub_id)

            pid = pub.get("provinceId")
            if pid == GENERAL_PROVINCE_ID:
                general_count += 1
            elif pid not in province_ids:
                errors.append(f"publication '{pub_id}': provinceId '{pid}' inexistente")
            else:
                pubs_per_province[pid] += 1

            for req in ("title", "journal"):
                if not isinstance(pub.get(req), str) or not pub[req].strip():
                    errors.append(f"publication '{pub_id}': campo '{req}' ausente ou vazio")
            if not isinstance(pub.get("authors"), list) or not pub["authors"]:
                errors.append(f"publication '{pub_id}': authors deve ser lista não vazia")
            year = pub.get("year")
            if not isinstance(year, int) or not (1850 <= year <= 2030):
                errors.append(f"publication '{pub_id}': year inválido ({year!r})")

            doi = pub.get("doi")
            url = pub.get("url")
            if not doi and not url:
                errors.append(f"publication '{pub_id}': informe pelo menos 'doi' ou 'url'")

            topics = pub.get("topics")
            if not isinstance(topics, list) or not topics:
                errors.append(f"publication '{pub_id}': topics deve ser lista não vazia")
            else:
                for t in topics:
                    if t not in VALID_TOPICS:
                        errors.append(f"publication '{pub_id}': topic desconhecido '{t}'")

            validate_bilingual(pub.get("contribution"), f"publication '{pub_id}'.contribution", errors)

    for pid, count in sorted(pubs_per_province.items()):
        if count == 0:
            errors.append(f"Província '{pid}' não possui nenhuma publicação associada")

    return report(errors, len(province_ids), len(geo_ids), len(pub_ids), pubs_per_province, general_count)


def report(
    errors: list[str],
    n_prov: int,
    n_geo: int,
    n_pub: int,
    pubs_per_province: dict[str, int] | None = None,
    n_general: int = 0,
) -> int:
    if errors:
        print(f"[FALHA] Encontrados {len(errors)} erro(s) de validação:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("[OK] Todos os dados do LIPedia estão válidos e consistentes!")
    print(f"  - Províncias (provinces.json): {n_prov}")
    print(f"  - Geometrias (lips.geojson):   {n_geo}")
    print(f"  - Publicações:                 {n_pub} ({n_general} referências gerais)")
    if pubs_per_province:
        pe_count = pubs_per_province.get("parana-etendeka", 0)
        print(f"  - Destaque Paraná–Etendeka (Grupo Serra Geral): {pe_count} trabalhos catalogados")
    return 0


if __name__ == "__main__":
    sys.exit(main())
