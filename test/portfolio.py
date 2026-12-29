"""Browser regression checks for the static portfolio. Run from the repository root."""
from pathlib import Path
from playwright.sync_api import sync_playwright

home = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()


def check(browser, graphics):
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(home)
    page.evaluate('document.fonts.ready')
    find = page.locator
    for width in (1440, 1024, 768, 390, 320):
        page.set_viewport_size({'width': width, 'height': 800})
        assert page.evaluate('document.documentElement.scrollWidth') == width
    assert find('#inspect').is_visible() == graphics
    if graphics:
        find('#inspect').click()
        page.keyboard.press('a')
        assert 'KeyA' in find('#probe').inner_text()
        find('#inspect').click()
    else:
        page.keyboard.type('inspect')
        page.keyboard.press('Enter')
        assert 'WebGL' in find('#out').inner_text()
    page.keyboard.type('whoami')
    page.keyboard.press('Enter')
    assert 'full-stack' in find('#out').inner_text()
    find('#menu').click()
    assert find('#mainnav').is_visible()
    page.keyboard.press('Escape')
    assert not find('#mainnav').is_visible()
    page.keyboard.press('Control+k')
    find('#commandQuery').fill('askdoc')
    page.keyboard.press('Enter')
    assert page.evaluate('document.activeElement.id') == 'askdoc'
    find('#topics button').nth(1).click()
    assert 'SQLite' in find('#quote').inner_text()
    find('#better').click()
    assert find('.meter strong').inner_text() != '69'
    find('#resetFit').click()
    assert find('.meter strong').inner_text() == '69'
    for i, start in enumerate(['11:15', '08:00', '14:00']):
        find('#lengths button').nth(i).click()
        assert start in find('#window-result').inner_text()
    find('#short-links .try summary').click()
    find('#shorten button').click()
    assert 'github.com' in find('#result').inner_text()
    find('#shorten input').first.fill('example.org')
    find('#shorten button').click()
    assert 'taken' in find('#result').inner_text()
    find('#t-xyron').focus()
    page.keyboard.press('ArrowRight')
    assert find('#p-edu').is_visible()
    assert not errors, errors
    print('Passed with WebGL' if graphics else 'Passed without WebGL')


with sync_playwright() as pw:
    for graphics in (True, False):
        args = ['--enable-unsafe-swiftshader'] if graphics else ['--disable-webgl']
        browser = pw.chromium.launch(args=args)
        check(browser, graphics)
        browser.close()
