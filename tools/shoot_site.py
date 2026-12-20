# 新站自检截图：开场动画、四 Tab、赛博画廊、环形时间轴、当代地图/纪录片/展望、时空工坊衔接
# 用法: py -3.13 tools/shoot_site.py [base_url]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5199/"
OUT = Path(__file__).resolve().parent.parent / ".shots"
OUT.mkdir(exist_ok=True)


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        logs = []
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type == "error" else None)

        # ---------- 开场动画（强制完整播放） ----------
        page.goto(f"{BASE}?intro=1", wait_until="load")
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "s01-intro-thread.png"))
        page.wait_for_timeout(2300)
        page.screenshot(path=str(OUT / "s02-intro-weave.png"))
        page.wait_for_timeout(2600)
        page.screenshot(path=str(OUT / "s03-intro-pattern.png"))
        page.wait_for_timeout(2500)
        page.screenshot(path=str(OUT / "s04-intro-brand.png"))
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "s05-intro-ready.png"))
        page.locator(".intro__enter").click()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / "s06-discover-what.png"))

        # ---------- 认识缂丝：向下滚动 ----------
        page.locator(".disc__view--what").evaluate("el => el.scrollTo(0, el.scrollHeight * 0.5)")
        page.wait_for_timeout(1300)
        page.screenshot(path=str(OUT / "s07-discover-mid.png"))
        page.locator(".disc__view--what").evaluate("el => el.scrollTo(0, el.scrollHeight)")
        page.wait_for_timeout(1300)
        page.screenshot(path=str(OUT / "s08-discover-end.png"))

        # 原理台（复用旧组件）
        page.locator(".disc__view--what").evaluate("el => el.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.get_by_role("button", name="探索织造原理").first.click()
        page.wait_for_timeout(700)
        page.screenshot(path=str(OUT / "s09-principle-weave.png"))
        page.get_by_role("tab", name="二 · 正反面").click()
        page.wait_for_timeout(1500)
        page.screenshot(path=str(OUT / "s10-principle-sides.png"))
        page.locator(".principle__close").click()
        page.wait_for_timeout(300)

        # 赛博画廊
        page.locator(".disc__partBtn").nth(1).click()
        page.wait_for_timeout(900)
        page.screenshot(path=str(OUT / "s11-gallery.png"))
        page.get_by_role("button", name="下一技法").click()
        page.wait_for_timeout(900)
        page.get_by_role("button", name="下一技法").click()
        page.wait_for_timeout(1100)
        page.screenshot(path=str(OUT / "s12-gallery-next.png"))
        # 选 透缂（索引条）
        page.locator(".tg__indexItem", has_text="透缂").click()
        page.wait_for_timeout(1300)
        page.screenshot(path=str(OUT / "s13-gallery-tou.png"))
        page.locator(".tg__indexItem", has_text="缂丝毛").click()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / "s14-gallery-mao.png"))

        # ---------- 千年织造 ----------
        page.locator("#tab-history").click()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / "s15-history-tang.png"))
        page.locator(".hs__arrow--next").click()
        page.wait_for_timeout(1000)
        page.screenshot(path=str(OUT / "s16-history-song.png"))
        page.locator(".hs__dots button", has_text="元").click()
        page.wait_for_timeout(1000)
        page.screenshot(path=str(OUT / "s17-history-yuan.png"))
        page.locator(".hs__dots button", has_text="清").click()
        page.wait_for_timeout(1000)
        page.screenshot(path=str(OUT / "s18-history-qing.png"))

        # ---------- 当代新生 ----------
        page.locator("#tab-today").click()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / "s19-today-map.png"))
        page.locator(".map__cityList button", has_text="苏州").click()
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "s20-today-suzhou.png"))
        page.locator(".map__cityList button", has_text="乌鲁木齐").click()
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "s21-today-urumqi.png"))
        page.locator(".map__cityList button", has_text="北京").click()
        page.wait_for_timeout(400)
        page.locator(".map__filter", has_text="品牌与跨界").click()
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "s22-today-filter.png"))
        page.locator(".map__filter", has_text="全部").click()
        page.locator(".tab-panel--today").evaluate("el => el.scrollTo(0, el.scrollHeight * 0.45)")
        page.wait_for_timeout(1300)
        page.screenshot(path=str(OUT / "s23-today-film.png"))
        # 视频层
        page.locator(".film__play").click()
        page.wait_for_timeout(2500)
        page.screenshot(path=str(OUT / "s24-today-cine.png"))
        page.locator(".cine__close").click()
        page.wait_for_timeout(400)
        page.locator(".tab-panel--today").evaluate("el => el.scrollTo(0, el.scrollHeight)")
        page.wait_for_timeout(1300)
        page.screenshot(path=str(OUT / "s25-today-future.png"))

        # ---------- 时空工坊 ----------
        page.locator("#tab-workshop").click()
        page.wait_for_timeout(1600)
        page.screenshot(path=str(OUT / "s26-workshop-portal.png"))
        page.get_by_role("button", name="入坊").click()
        page.wait_for_timeout(3200)
        page.screenshot(path=str(OUT / "s27-workshop-scene.png"))
        # 切回认识缂丝，再切回工坊看是否保活
        page.locator("#tab-history").click()
        page.wait_for_timeout(600)
        page.locator("#tab-workshop").click()
        page.wait_for_timeout(600)
        page.screenshot(path=str(OUT / "s28-workshop-kept.png"))

        # ---------- 关于本展 ----------
        page.locator(".topnav__about").click()
        page.wait_for_timeout(500)
        page.screenshot(path=str(OUT / "s29-about.png"))
        page.keyboard.press("Escape")
        ctx.close()

        # ---------- 首次访问（无参数、空 localStorage）：完整开场 → 进入 → 再次访问缩短 ----------
        ctx2 = browser.new_context(viewport={"width": 1440, "height": 900})
        p2 = ctx2.new_page()
        p2.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        p2.goto(BASE, wait_until="load")
        p2.wait_for_timeout(1300)
        p2.screenshot(path=str(OUT / "s30-first-intro.png"))
        p2.wait_for_timeout(7400)
        p2.screenshot(path=str(OUT / "s31-first-ready.png"))
        p2.locator(".intro__enter").click()
        p2.wait_for_timeout(1200)
        p2.screenshot(path=str(OUT / "s32-after-enter.png"))
        p2.reload(wait_until="load")
        p2.wait_for_timeout(700)
        p2.screenshot(path=str(OUT / "s33-revisit-short.png"))
        p2.wait_for_timeout(2200)
        p2.screenshot(path=str(OUT / "s34-revisit-auto.png"))
        ctx2.close()

        print("errors:", logs or "none")
        browser.close()


if __name__ == "__main__":
    run()
