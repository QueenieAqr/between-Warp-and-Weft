# 自检截图脚本：数字织造工作台三课全流程（开发用）
# 用法: python tools/shoot_workbench.py [base_url]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5199/"
OUT = Path(__file__).resolve().parent.parent / ".shots"
OUT.mkdir(exist_ok=True)

# 第一课 SVG 坐标（viewBox 740×440）
LW_W, LW_H = 740, 440
PLAIN_Y = 44 + 13 * 25 + 12.5       # 381.5
TURN_Y = 44 + 12 * 25 + 12.5        # 356.5
PLAIN_START, PLAIN_END = 78, 662
TURN_START, TURN_END = 280, 462


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = ctx.new_page()
        logs = []
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type == "error" else None)

        page.goto(f"{BASE}?scene=workbench&period=ming", wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / "70-wb-l1-warp.png"))

        page.get_by_role("button", name="绷上经线").click()
        page.wait_for_timeout(1100)
        page.screenshot(path=str(OUT / "71-wb-l1-plain.png"))

        box = page.locator(".lw__svg").bounding_box()

        def at(sx, sy):
            return box["x"] + (sx / LW_W) * box["width"], box["y"] + (sy / LW_H) * box["height"]

        page.mouse.move(*at(PLAIN_START, PLAIN_Y))
        page.mouse.down()
        page.mouse.move(*at((PLAIN_START + PLAIN_END) / 2, PLAIN_Y), steps=12)
        page.wait_for_timeout(120)
        page.screenshot(path=str(OUT / "71b-wb-l1-plain-drag.png"))
        page.mouse.move(*at(PLAIN_END + 12, PLAIN_Y), steps=14)
        page.mouse.up()
        page.wait_for_timeout(1400)
        page.screenshot(path=str(OUT / "72-wb-l1-turn.png"))

        page.mouse.move(*at(TURN_START, TURN_Y))
        page.mouse.down()
        page.mouse.move(*at(TURN_END + 8, TURN_Y), steps=16)
        page.wait_for_timeout(120)
        page.screenshot(path=str(OUT / "72b-wb-l1-turn-drag.png"))
        page.mouse.up()
        page.wait_for_timeout(1700)
        page.screenshot(path=str(OUT / "73-wb-l1-auto.png"))
        page.wait_for_timeout(3600)
        page.screenshot(path=str(OUT / "74-wb-l1-done.png"))

        page.get_by_role("button", name="下一课 · 正反面").click()
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "75-wb-l2-front.png"))
        page.get_by_role("button", name="翻过来看背面").click()
        page.wait_for_timeout(450)
        page.screenshot(path=str(OUT / "76-wb-l2-flipping.png"))
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "77-wb-l2-back.png"))

        page.get_by_role("button", name="下一课 · 自定纹样").click()
        page.wait_for_timeout(1000)
        page.screenshot(path=str(OUT / "78-wb-l3-peony.png"))

        page.locator(".diy-motif").nth(2).click()   # 蝴蝶
        page.wait_for_timeout(200)
        page.locator(".diy-scheme").nth(1).click()  # 月白
        page.wait_for_timeout(200)
        page.locator(".diy-comp").nth(1).click()    # 对影
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "79-wb-l3-butterfly-mirror.png"))

        page.locator(".diy-motif").nth(1).click()   # 莲花
        page.locator(".diy-scheme").nth(0).click()  # 玄金
        page.locator(".diy-comp").nth(0).click()    # 独幅
        page.wait_for_timeout(400)
        page.screenshot(path=str(OUT / "79b-wb-l3-lotus.png"))

        page.get_by_role("button", name="引梭开织").click()
        page.wait_for_timeout(1800)
        page.screenshot(path=str(OUT / "80-wb-l3-weaving.png"))
        page.wait_for_timeout(5600)
        page.screenshot(path=str(OUT / "81-wb-l3-done.png"))

        page.get_by_role("button", name="收匹 · 去题签").click()
        page.wait_for_timeout(1600)
        page.screenshot(path=str(OUT / "82-card-default.png"))

        # 题名：清空后输入新名，卡面应随之重绘
        inp = page.locator(".card-field__input")
        inp.fill("")
        inp.type("月下清塘", delay=40)
        page.wait_for_timeout(700)
        page.screenshot(path=str(OUT / "83-card-renamed.png"))
        print("canvas label:", page.locator(".card-canvas").get_attribute("aria-label"))
        print("poem 1:", page.locator(".card-poem__text").inner_text())
        print("voice:", page.locator(".card-voice__text").inner_text()[:40])

        # 换一句题句
        page.locator(".card-poem__swap").click()
        page.wait_for_timeout(600)
        page.screenshot(path=str(OUT / "83b-card-verse2.png"))
        print("poem 2:", page.locator(".card-poem__text").inner_text())

        with page.expect_download(timeout=20000) as dl_info:
            page.get_by_role("button", name="存为图片").click()
        dl = dl_info.value
        out_png = OUT / "84-card-export.png"
        dl.save_as(str(out_png))
        page.wait_for_timeout(400)
        print("download:", dl.suggested_filename, "->", out_png.stat().st_size, "bytes")
        print("status:", page.locator(".card-side__status").inner_text())

        print("errors:", logs or "none")
        ctx.close()
        browser.close()


if __name__ == "__main__":
    run()
