# 纹样 / 团扇 / 作品卡 细看截图（开发迭代用）
# 用法: python tools/shoot_art.py [base_url]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5199/"
OUT = Path(__file__).resolve().parent.parent / ".shots"
OUT.mkdir(exist_ok=True)


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        page = ctx.new_page()
        logs = []
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type == "error" else None)

        # 第二课 团扇
        page.goto(f"{BASE}?scene=workbench&lesson=2&period=ming", wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1600)
        page.locator(".fan").screenshot(path=str(OUT / "a1-fan-front.png"))
        page.get_by_role("button", name="翻过来看背面").click()
        page.wait_for_timeout(1500)
        page.locator(".fan").screenshot(path=str(OUT / "a2-fan-back.png"))

        # 第三课 纹样
        page.goto(f"{BASE}?scene=workbench&lesson=3&period=ming", wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1800)
        names = ["peony", "lotus", "butterfly", "cloud", "blossom"]
        for i, name in enumerate(names):
            page.locator(".diy-motif").nth(i).click()
            page.wait_for_timeout(500)
            page.locator(".diy-piece").screenshot(path=str(OUT / f"a3-motif-{i}-{name}.png"))
        page.screenshot(path=str(OUT / "a3-diy-page.png"))

        # 套色：牡丹 × 月白 / 藕荷 / 秋香
        page.locator(".diy-motif").nth(0).click()
        for i in (1, 3, 2):
            page.locator(".diy-scheme").nth(i).click()
            page.wait_for_timeout(450)
            page.locator(".diy-piece").screenshot(path=str(OUT / f"a4-peony-scheme-{i}.png"))

        # 构图：折枝 对影 / 团簇
        page.locator(".diy-scheme").nth(0).click()
        page.locator(".diy-motif").nth(4).click()
        for i, cn in ((1, "mirror"), (2, "cluster")):
            page.locator(".diy-comp").nth(i).click()
            page.wait_for_timeout(450)
            page.locator(".diy-piece").screenshot(path=str(OUT / f"a5-blossom-{cn}.png"))
        page.locator(".diy-motif").nth(1).click()
        for i, cn in ((1, "mirror"), (2, "cluster")):
            page.locator(".diy-comp").nth(i).click()
            page.wait_for_timeout(450)
            page.locator(".diy-piece").screenshot(path=str(OUT / f"a5-lotus-{cn}.png"))

        print("errors:", logs or "none")
        ctx.close()
        browser.close()


if __name__ == "__main__":
    run()
