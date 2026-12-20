# 自检截图脚本（开发用）：用本机 Edge 驱动页面，保存到 .shots/
# 用法: python tools/shoot_entry.py [url]
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

# 旧「入口」场景现为「时空工坊」Tab 的门厅；直接带 ?tab=workshop 跳过开场动画
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5199/?tab=workshop"
OUT = Path(__file__).resolve().parent.parent / ".shots"
OUT.mkdir(exist_ok=True)


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        logs = []
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.goto(URL, wait_until="load")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(2400)
        page.screenshot(path=str(OUT / "01-entry-initial.png"))

        # 鼠标移到团花左上，让光透出来
        page.mouse.move(700, 450)
        page.mouse.move(930, 330, steps=18)
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "02-entry-reveal.png"))

        page.mouse.move(1020, 520, steps=14)
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "03-entry-reveal2.png"))

        # 悬停按钮
        page.hover("button.btn-line")
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "04-entry-hover.png"))

        # 点击入坊，截转场中间帧
        page.click("button.btn-line")
        page.wait_for_timeout(420)
        page.screenshot(path=str(OUT / "05-transition-mid.png"))
        page.wait_for_timeout(1400)
        page.screenshot(path=str(OUT / "06-vestibule.png"))

        print("\n".join(logs) if logs else "no console logs")
        ctx.close()

        # 减少动态效果
        ctx2 = browser.new_context(
            viewport={"width": 1440, "height": 900}, reduced_motion="reduce"
        )
        p2 = ctx2.new_page()
        p2.on("pageerror", lambda e: logs.append(f"[reduced pageerror] {e}"))
        p2.goto(URL, wait_until="load")
        p2.evaluate("document.fonts.ready")
        p2.wait_for_timeout(1200)
        p2.screenshot(path=str(OUT / "07-entry-reduced.png"))
        p2.click("button.btn-line")
        p2.wait_for_timeout(500)
        p2.screenshot(path=str(OUT / "08-vestibule-reduced.png"))
        ctx2.close()

        # 窄屏
        ctx3 = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        p3 = ctx3.new_page()
        p3.goto(URL, wait_until="load")
        p3.evaluate("document.fonts.ready")
        p3.wait_for_timeout(2400)
        p3.screenshot(path=str(OUT / "09-entry-mobile.png"))
        ctx3.close()

        browser.close()


if __name__ == "__main__":
    run()
