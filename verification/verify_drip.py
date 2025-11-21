from playwright.sync_api import Page, expect, sync_playwright
import time

def verify_drip_campaign(page: Page):
    # 1. Go to the page
    print("Navigating to /drip-campaign")
    page.goto("http://localhost:3000/drip-campaign")

    # 2. Verify initial state
    print("Verifying initial state")
    expect(page.get_by_text("AI Content Drip Campaign")).to_be_visible()

    # 3. Fill form
    print("Filling form")
    page.get_by_placeholder("user@example.com").fill("test@example.com")
    page.get_by_placeholder("e.g. Python, Gardening, Quantum Physics").fill("Quantum Physics")

    # 4. Submit
    print("Submitting")
    page.get_by_role("button", name="Start Campaign").click()

    # 5. Wait for logs and success
    print("Waiting for workflow success")
    expect(page.get_by_text("Campaign Status")).to_be_visible(timeout=10000)
    expect(page.get_by_text("Workflow ID:")).to_be_visible()

    # 6. Screenshot
    print("Taking screenshot")
    page.screenshot(path="verification/drip-campaign.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_drip_campaign(page)
        except Exception as e:
            print(f"Verification failed: {e}")
        finally:
            browser.close()
