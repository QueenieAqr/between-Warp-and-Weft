# 自检截图脚本：历史工坊三期全流程（开发用）
# 用法: python tools/shoot_workshop.py [base_url]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5199/"
OUT = Path(__file__).resolve().parent.parent / ".shots"
OUT.mkdir(exist_ok=True)
PERIODS = ["southern-song", "ming", "qing"]
WARP_X = [46, 92, 138, 184, 230, 276, 322, 368, 414]
WEFT_Y = [44, 82, 120, 156]


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        for idx, pid in enumerate(PERIODS):
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            logs = []
            page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
            page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type == "error" else None)
            page.goto(f"{BASE}?tab=workshop&period={pid}", wait_until="load")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(400)
            page.click("button.btn-line")  # 入坊
            page.wait_for_timeout(1120 + 1500)  # 转场结束 + 入场显现到一半
            if idx == 0:
                page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-0a-reveal-mid.png"))
            page.wait_for_timeout(3200)  # 全部显现完
            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-0-intro.png"))

            # 入坊所见 → 织女三句 → 应下
            for k in range(4):
                page.click(".workshop__start button")
                page.wait_for_timeout(650)
                if k == 1:
                    page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-0b-greet.png"))
            page.wait_for_timeout(500)
            svg = page.locator(".task-warpweft svg").bounding_box()

            def at(sx, sy):
                return svg["x"] + (sx / 460) * svg["width"], svg["y"] + (sy / 170) * svg["height"]

            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-1-warp.png"))
            page.mouse.click(*at(30, WEFT_Y[0]))  # 故意点错
            page.wait_for_timeout(300)
            page.mouse.click(*at(WARP_X[3], 22))
            page.wait_for_timeout(350)
            page.mouse.click(*at(430, WEFT_Y[1]))
            page.wait_for_timeout(700)
            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-2-warp-done.png"))
            page.wait_for_timeout(1400)

            # 推梭
            box = page.locator(".task-shuttle svg").bounding_box()
            sy = box["y"] + (132 / 170) * box["height"]
            sx = box["x"] + (52 / 460) * box["width"]
            ex = box["x"] + (300 / 460) * box["width"]
            page.mouse.move(sx, sy)
            page.mouse.down()
            page.mouse.move((sx + ex) / 2, sy, steps=10)
            page.wait_for_timeout(150)
            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-3-shuttle-mid.png"))
            page.mouse.move(ex, sy, steps=10)
            page.wait_for_timeout(150)
            page.mouse.up()
            page.wait_for_timeout(2000)

            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-4-quiz.png"))
            page.locator(".quiz-opt").nth(0).click()  # 故意选错
            page.wait_for_timeout(350)
            page.locator(".quiz-opt").nth(1).click()  # 正确
            page.wait_for_timeout(2100)
            page.screenshot(path=str(OUT / f"6{idx}-ws-{pid}-5-done.png"))
            print(pid, "errors:", logs or "none")
            ctx.close()
        browser.close()


if __name__ == "__main__":
    run()
