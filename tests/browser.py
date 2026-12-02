"""Run with the dev server running and Python Playwright installed."""
import os
import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = os.environ.get("VERDANT_TEST_URL", "http://127.0.0.1:3000")
ROUTES = [
    "", "landscape-design", "garden-construction", "outdoor-living",
    "garden-maintenance", "residential-landscaping", "commercial-landscaping",
    "projects/salt-and-stone", "projects/the-courtyard", "projects/field-notes", "projects/long-table",
    "garden-studio", "projects", "about", "service-areas", "faq", "consultation", "contact",
]


class WebsiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            args=["--no-sandbox"],
        )

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.page = self.browser.new_page(reduced_motion="reduce", viewport={"width": 1440, "height": 900})
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))

    def tearDown(self):
        self.page.close()
        self.assertEqual(self.errors, [])

    def visit(self, path=""):
        suffix = f"{path}/" if path else ""
        response = self.page.goto(f"{ROOT}/{suffix}", wait_until="networkidle")
        self.assertEqual(response.status, 200)

    def test_all_routes_render_at_desktop_tablet_and_mobile(self):
        for width in (1440, 768, 390, 320):
            self.page.set_viewport_size({"width": width, "height": 900})
            for route in ROUTES:
                with self.subTest(width=width, route=route):
                    self.visit(route)
                    expect(self.page.get_by_role("heading", level=1)).to_be_visible()
                    self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
                    self.assertTrue(self.page.evaluate("""async () => {
                        for (const img of document.querySelectorAll('img:not([loading=lazy])')) {
                            await img.decode();
                            if (!img.naturalWidth) return false;
                        }
                        return true;
                    }"""))

    def test_mobile_menu_and_faq_keyboard(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.visit()
        menu = self.page.get_by_role("button", name="Menu")
        menu.click()
        expect(menu).to_have_attribute("aria-expanded", "true")
        self.page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        expect(menu).to_have_attribute("aria-expanded", "false")
        menu.click()
        self.page.get_by_role("navigation").get_by_role("link", name="Service areas").click()
        expect(self.page.get_by_role("heading", level=1)).to_contain_text("Across Melbourne")
        self.page.get_by_role("link", name="FAQs").click()
        question = self.page.locator("summary").first
        question.focus()
        self.page.keyboard.press("Enter")
        expect(self.page.locator("details[open] p")).to_contain_text("Bring photos")
        self.page.keyboard.press("Enter")
        expect(self.page.locator("details[open]")).to_have_count(0)

    def test_gallery_filters_dialog_and_comparison(self):
        self.visit("projects")
        gallery = self.page.locator(".portfolio")
        expect(gallery.locator(".project-card:visible")).to_have_count(4)
        gallery.get_by_role("button", name="Coastal", exact=True).click()
        expect(gallery.locator(".project-card:visible")).to_have_count(1)
        trigger = gallery.get_by_role("link", name="Salt & Stone")
        trigger.click()
        dialog = self.page.get_by_role("dialog", name="Salt & Stone")
        expect(dialog).to_be_visible()
        self.page.keyboard.press("ArrowRight")
        expect(self.page.get_by_role("dialog", name="The Courtyard")).to_be_visible()
        self.page.get_by_role("button", name="Next").click()
        expect(self.page.get_by_role("dialog", name="Field Notes")).to_be_visible()
        self.page.keyboard.press("Escape")
        expect(trigger).to_be_focused()
        gallery.get_by_role("button", name="All", exact=True).click()
        expect(gallery.locator(".project-card:visible")).to_have_count(4)
        slider = self.page.get_by_role("slider")
        slider.focus()
        self.page.keyboard.press("ArrowRight")
        expect(slider).to_have_attribute("aria-valuetext", "51% before, 49% after")
        self.assertEqual(self.page.locator(".comparison").evaluate("el => el.style.getPropertyValue('--split')"), "51%")
        slider.click(position={"x": 15, "y": 25})
        self.assertLess(int(slider.input_value()), 15)
        self.page.goto(f"{ROOT}/projects/#long-table")
        expect(self.page.get_by_role("dialog", name="The Long Table")).to_be_visible()

    def test_scroll_transform_and_reduced_motion(self):
        self.page.emulate_media(reduced_motion="no-preference")
        self.visit()
        slider = self.page.get_by_role("slider")
        self.page.locator(".comparison-stage").evaluate(
            "el => scrollBy({top: el.getBoundingClientRect().top - 120, behavior: 'instant'})"
        )
        expect(slider).not_to_have_value("50")
        slider.focus()
        chosen = slider.input_value()
        self.page.evaluate("scrollTo({top: 0, behavior: 'instant'})")
        expect(slider).to_have_value(chosen)
        self.page.emulate_media(reduced_motion="reduce")
        self.visit()
        self.page.locator(".comparison").scroll_into_view_if_needed()
        expect(slider).to_have_value("50")

    def test_planner_validation_summary_edit_and_download(self):
        self.visit("consultation")
        form = self.page.locator(".planner-form")
        continue_button = form.get_by_role("button", name="Continue")
        continue_button.click()
        expect(form.get_by_role("alert")).to_contain_text("Choose the outdoor space")
        form.get_by_role("radio", name="Back garden").check()
        form.get_by_role("textbox", name="Suburb or postcode").fill("3122")
        continue_button.click()
        form.get_by_role("radio", name="Modern courtyard").check()
        expect(self.page.locator("[data-preview-title]")).to_have_text("Modern courtyard")
        continue_button.click()
        for option in ("Design", "Charred timber", "Ironbark", "Native planting", "Lighting"):
            form.get_by_role("checkbox", name=option, exact=True).check()
        expect(self.page.locator("[data-model-caption]")).to_contain_text("Charred timber path and Ironbark")
        continue_button.click()
        continue_button.click()
        expect(form.get_by_role("alert")).to_contain_text("Choose an indicative budget")
        form.get_by_role("radio", name="$25,000–$50,000", exact=True).check()
        form.get_by_role("textbox", name="Anything else to include?").fill("<script>Retain the old tree</script>")
        continue_button.click()
        expect(form.locator("[data-review]")).to_contain_text("<script>Retain the old tree</script>")
        expect(form.locator("[data-review] script")).to_have_count(0)
        form.get_by_role("button", name="Back").click()
        expect(form.get_by_role("radio", name="$25,000–$50,000", exact=True)).to_be_checked()
        continue_button.click()
        form.get_by_role("button", name="Simulate quote request").click()
        expect(self.page.get_by_role("heading", name="Your brief is ready.")).to_be_focused()
        expect(self.page.locator(".planner-result")).to_contain_text("No enquiry was sent")
        with self.page.expect_download() as pending:
            self.page.get_by_role("button", name="Download brief").click()
        download = pending.value
        self.assertEqual(download.suggested_filename, "verdant-project-brief.txt")
        text = Path(download.path()).read_text()
        for share in ("No enquiry was sent", "3122", "Charred timber", "Ironbark", "Native planting", "Retain the old tree"):
            self.assertIn(share, text)
        self.page.get_by_role("button", name="Edit your selections").click()
        expect(form.get_by_role("heading", name="Review your brief.")).to_be_focused()

    def test_garden_studio_choices_estimate_and_handoff(self):
        self.visit("garden-studio")
        form = self.page.locator("[data-design-form]")
        viewer = self.page.locator("[data-garden-viewer]")
        expect(viewer).to_have_attribute("data-mode", "plan")
        original = self.page.locator("[data-estimate]").inner_text()
        for key, value in (("layout", "grove"), ("character", "modern"), ("plants", "woodland"),
                           ("surface", "deck"), ("light", "wash"), ("water", "bowl"),
                           ("kitchen", "island"), ("hosting", "lounge"), ("care", "low")):
            drawing = viewer.locator(".plan-layer").inner_html()
            form.locator(f"[name={key}]").select_option(value)
            self.assertNotEqual(drawing, viewer.locator(".plan-layer").inner_html(), key)
        form.get_by_label("Estimated area").fill("0")
        expect(self.page.locator("[data-brief-link]")).to_be_hidden()
        form.get_by_label("Estimated area").fill("125")
        self.assertNotEqual(original, self.page.locator("[data-estimate]").inner_text())
        self.page.locator("[data-brief-link]").click()
        expect(self.page.locator("[data-design-summary]")).to_contain_text("Illustrative budget")
        f = self.page.locator(".planner-form")
        f.get_by_role("radio", name="Back garden").check()
        f.locator(".discovery summary").click()
        f.locator("[name=retain]").fill("Keep the olive tree")
        for choice in ("Modern courtyard", None, "Help me plan a budget"):
            f.get_by_role("button", name="Continue").click()
            if choice:
                f.get_by_role("radio", name=choice).check()
        f.get_by_role("button", name="Continue").click()
        for text in ("Olive grove", "Kitchen island", "125 m²", "Keep the olive tree"):
            expect(f.locator("[data-review]")).to_contain_text(text)

    def test_three_dimensional_view_and_architectural_stages(self):
        self.visit()
        self.page.get_by_role("button", name="Next landscape").click()
        expect(self.page.locator("[data-credit-title]")).to_have_text("Salt & Stone")
        viewer = self.page.locator("[data-garden-viewer]")
        viewer.get_by_role("button", name="3D view").click()
        expect(viewer.locator("canvas")).to_be_visible(timeout=15000)
        self.page.get_by_role("button", name="Built form").click()
        expect(viewer.locator("canvas")).to_have_attribute("data-stage", "1")
        self.page.get_by_role("button", name="Living garden").click()
        expect(viewer.locator("canvas")).to_have_attribute("data-stage", "2")
        viewer.get_by_role("button", name="Rotate view right").click()
        viewer.get_by_role("button", name="Plan", exact=True).click()
        expect(viewer.locator(".drawing")).to_be_visible()
        self.page.get_by_role("button", name="Original site").click()
        expect(self.page.get_by_role("slider")).to_have_value("100")

    def test_webgl_fallback(self):
        self.page.add_init_script("""const original = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type,...args) {
              if(type === 'webgl2') return null;
              return original.call(this,type,...args);
            };""")
        self.visit("garden-studio")
        self.page.get_by_role("button", name="3D view").click()
        expect(self.page.locator(".view-message")).to_contain_text("3D is unavailable")
        expect(self.page.locator(".drawing")).to_be_visible()
        self.page.locator("[name=plants]").select_option("woodland")
        expect(self.page.locator("[data-model-selection]")).to_contain_text("Woodland layers")

    def test_content_and_comparison_without_javascript(self):
        page = self.browser.new_page(java_script_enabled=False)
        try:
            page.goto(f"{ROOT}/projects/")
            expect(page.locator(".project-card")).to_have_count(4)
            expect(page.locator(".filters")).to_be_hidden()
            expect(page.locator(".comparison-before")).to_be_visible()
            expect(page.locator(".comparison-after")).to_be_visible()
            page.goto(f"{ROOT}/consultation/")
            expect(page.get_by_text("The interactive planner needs JavaScript")).to_be_visible()
            expect(page.locator(".planner-form")).to_be_hidden()
        finally:
            page.close()

    def test_booking_is_local_and_rejects_past_date(self):
        self.visit("consultation")
        booking = self.page.locator(".booking-form")
        booking.locator("[name=date]").fill("2000-01-01")
        booking.get_by_label("Time").select_option("11:00")
        booking.get_by_label("Consultation format").select_option("Video consultation")
        booking.get_by_role("button", name="Simulate booking").click()
        expect(booking.get_by_role("status")).to_be_empty()
        date = booking.locator("[name=date]").get_attribute("min")
        booking.locator("[name=date]").fill(date)
        requests = []
        self.page.on("request", lambda request: requests.append(request))
        booking.get_by_role("button", name="Simulate booking").click()
        expect(booking.get_by_role("status")).to_contain_text("Video consultation")
        expect(booking.get_by_role("status")).to_contain_text("11:00 Melbourne time")
        expect(booking.get_by_role("status")).to_contain_text("No appointment was booked.")
        self.assertEqual([request.method for request in requests if request.method != "GET"], [])
        self.assertEqual(self.page.url, f"{ROOT}/consultation/")



if __name__ == "__main__":
    unittest.main(verbosity=2)
