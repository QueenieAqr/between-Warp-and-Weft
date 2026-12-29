# 由天地图「行政区划可视化」省级数据（审图号 GS(2024)0650号，数据更新时间 2026-10）
# 生成 src/data/chinaGeo.js：省级多边形 + 境界线（含南海诸岛/十段线）。
# 输入为 level=2 的 GeoJSON（.cache/region_2.json，由公开可视化接口解码得到，不入库）。
# 用法: py -3.13 tools/build_china_geo.py .cache/region_2.json src/data/chinaGeo.js
import json, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else ".cache/region_2.json"
OUT = sys.argv[2] if len(sys.argv) > 2 else "src/data/chinaGeo.js"
LON0, LAT0, SCALE = 73.0, 54.5, 10.0

def proj(pt):
    x = round((pt[0] - LON0) * SCALE, 1)
    y = round((LAT0 - pt[1]) * SCALE, 1)
    return f"{x:g},{y:g}"

def ring_d(ring):
    if len(ring) < 3:
        return ""
    pts = [proj(p) for p in ring]
    # 去掉相邻重复点
    ded = [pts[0]]
    for p in pts[1:]:
        if p != ded[-1]:
            ded.append(p)
    if len(ded) < 3:
        return ""
    return "M" + "L".join(ded) + "Z"

def poly_d(coords):
    out = []
    for poly in coords:          # 一个 MultiPolygon 里的多个面
        for ring in poly:        # 外环 + 内环（洞）
            seg = ring_d(ring)
            if seg:
                out.append(seg)
    return "".join(out)

def line_d(coords):
    out = []
    for line in coords:
        if len(line) < 2:
            continue
        pts = [proj(p) for p in line]
        ded = [pts[0]]
        for p in pts[1:]:
            if p != ded[-1]:
                ded.append(p)
        if len(ded) >= 2:
            out.append("M" + "L".join(ded))
    return "".join(out)

data = json.load(open(SRC, encoding="utf-8"))
provinces, lines = [], []
for f in data["features"]:
    geom = f["geometry"]
    props = f.get("properties", {})
    gb = str(props.get("gb", ""))
    name = props.get("name", "")
    if geom["type"] == "MultiPolygon":
        provinces.append({"adcode": gb[3:] or gb, "gb": gb, "name": name, "d": poly_d(geom["coordinates"])})
    elif geom["type"] == "MultiLineString":
        lines.append({"gb": gb, "name": name, "d": line_d(geom["coordinates"])})

provinces.sort(key=lambda p: p["adcode"])
header = """// 中国省级行政区边界 —— 「当代新生 · 发展地图」底图数据。
// 数据来源：国家地理信息公共服务平台（天地图）「行政区划可视化」省级数据
//   https://cloudcenter.tianditu.gov.cn/administrativeDivision
//   审图号：GS（2024）0650号（页面标示；数据更新时间 2026 年 10 月，局部数据更新）。
// 说明：本文件仅将经纬度投影为平面坐标（x=(lon-73)*10，y=(54.5-lat)*10，保留 0.1 单位），
//   未增删要素；境界线（含南海诸岛与十段线）单独列于 CHINA_BOUNDARY_LINES。
// 审图号与出处常量见 ./mapSource.js。
export const GEO_PROJECTION = { lon0: 73, lat0: 54.5, scale: 10 }
"""
with open(OUT, "w", encoding="utf-8") as fp:
    fp.write(header)
    fp.write("export const CHINA_PROVINCES = " + json.dumps(provinces, ensure_ascii=False, separators=(",", ":")) + "\n\n")
    fp.write("export const CHINA_BOUNDARY_LINES = " + json.dumps(lines, ensure_ascii=False, separators=(",", ":")) + "\n")

print("provinces", len(provinces), "lines", len(lines), "points", sum(p["d"].count(",") for p in provinces) + sum(l["d"].count(",") for l in lines))
