# 汇文明朝体 Web 子集构建脚本
# 源字体：汇文明朝体GBK.ttf（Huiwen-MinchoGBK，免费可用于印刷、显示、嵌入；不可单独转卖）
# 用法：
#   python tools/build_font_subset.py <源ttf> <输出woff2>
# 子集范围 = GB2312 一级常用字（3755）+ 项目源码中出现的全部字符 + 常用标点/符号。
# 新增文案后如出现生僻字，重跑本脚本即可。

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


def gb2312_level1():
    chars = []
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try:
                ch = bytes([hi, lo]).decode("gb2312")
            except UnicodeDecodeError:
                continue
            if "\u4e00" <= ch <= "\u9fff":
                chars.append(ch)
    return chars


def project_chars(root: Path):
    chars = set()
    exts = {".js", ".jsx", ".html", ".css", ".md"}
    for sub in ("src",):
        for p in (root / sub).rglob("*"):
            if p.suffix in exts:
                chars.update(p.read_text(encoding="utf-8"))
    idx = root / "index.html"
    if idx.exists():
        chars.update(idx.read_text(encoding="utf-8"))
    return chars


EXTRA = (
    "，。、；：？！“”‘’（）《》〈〉「」『』【】〔〕—…·～＋×÷＝％"
    "缂丝刻克剋梭纬经纱线织造杼筘纡戗晕缃黛朱砂石绿绀胭脂藕荷"
    "零一二三四五六七八九十百千万亿年月日时分秒"
    "①②③④⑤⑥⑦⑧⑨⑩"
    "→←↑↓"
)


def main():
    src = Path(sys.argv[1])
    out = Path(sys.argv[2])
    root = Path(__file__).resolve().parent.parent

    chars = set()
    chars.update(chr(c) for c in range(0x20, 0x7F))
    chars.update(gb2312_level1())
    chars.update(project_chars(root))
    chars.update(EXTRA)
    chars = {c for c in chars if c >= " "}

    font = TTFont(str(src))
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.recalc_bounds = True
    opts.drop_tables += ["DSIG"]
    opts.hinting = False
    sub = subset.Subsetter(options=opts)
    sub.populate(unicodes=[ord(c) for c in chars])
    sub.subset(font)
    font.flavor = "woff2"
    out.parent.mkdir(parents=True, exist_ok=True)
    font.save(str(out))
    font.close()
    print(f"chars={len(chars)} -> {out} ({out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
