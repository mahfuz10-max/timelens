import { test, expect } from '@playwright/test'
test('hero, navigation, scroll, search, themes and detail', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await expect(page.getByRole('heading', { name: 'Sylhet', exact: true })).toBeVisible()
  await page.getByLabel('Next destination').click()
  await expect(page.locator('h1')).toContainText('Cox')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('h1')).toContainText('Bandarban')
  await page.mouse.wheel(0, 400)
  await expect(page.locator('h1')).toHaveText('Rangamati')
  await expect(page.getByRole('link', { name: 'Explore location', exact: true }).first()).toHaveAttribute(
    'href',
    '/district/rangamati',
  )
  await page.locator('a.explore[href="/district/rangamati"]').click()
  await expect(page).toHaveURL(/district\/rangamati/)
  await page.locator('.header button[aria-label="Search"]').click()
  const input = page.getByRole('dialog').getByRole('textbox')
  await input.fill('শিলাইদহ কুঠিবাড়ি')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Shilaidaha/ })
    .click()
  await expect(page.locator('h1')).toContainText('Shilaidaha')
  await page.getByRole('button', { name: 'বাংলা' }).click()
  await expect(page.locator('h1')).toContainText('শিলাইদহ')
  await page.locator('button[title="থিম পরিবর্তন"]').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(errors).toEqual([])
})
test('map, comparison, satellite, search errors and filters', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/explore')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await expect(page.locator('.mapCanvas path.leaflet-interactive')).toHaveCount(64)
  await page.getByLabel('District', { exact: true }).selectOption('kushtia')
  await page.getByLabel('Upazila', { exact: true }).selectOption('kumarkhali')
  await expect(page.locator('.mapInfo h3')).toHaveText('Kumarkhali')
  await page.goto('/district/feni')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await expect(page.getByRole('main').getByText(/haven’t found verified/)).toBeVisible()
  await page.goto('/compare')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  const input = page.getByRole('slider', { name: 'Comparison divider' })
  await input.focus()
  await input.press('ArrowRight')
  await expect(input).toHaveValue('51')
  const slider = await input.boundingBox()
  if (!slider) throw new Error('No divider')
  await page.mouse.move(slider.x + slider.width * 0.5, slider.y + slider.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(slider.x + slider.width * 0.75, slider.y + slider.height * 0.5, { steps: 10 })
  await page.mouse.up()
  expect(Number(await input.inputValue())).toBeGreaterThan(70)
  await page.getByRole('button', { name: 'Full screen' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('combobox', { name: 'Comparison location' }).selectOption('1')
  await expect(page.getByRole('main').locator('.viewer.side:visible')).toBeVisible()
  await page.goto('/satellite')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await page.getByRole('button', { name: 'Side by side', exact: true }).click()
  await expect(page.getByRole('main').locator('.viewer.side:visible')).toBeVisible()
  await page.goto('/photos')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await page.getByLabel('All districts').selectOption('kushtia')
  await expect(page.locator('.entry').first()).toBeVisible()
  await page.route('**/api/search?**', (r) => r.abort())
  await page.goto('/search?q=Dacca')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await expect(page.getByRole('status').filter({ hasText: /Some services/ })).toBeVisible()
  await expect(page.locator('.entry').first()).toBeVisible()
  expect(errors).toEqual([])
})
test('all primary routes and public API', async ({ request }) => {
  for (const path of [
    '',
    'about',
    'timeline',
    'compare',
    'maps',
    'satellite',
    'explore',
    'archive',
    'photos',
    'videos',
    'contribute',
    'sources',
    'privacy',
    'terms',
    'contact',
    'admin',
    'profile',
    'search?q=Dhaka',
    'district/kushtia',
    'upazila/kumarkhali',
    'place/hardinge-bridge',
    'record/ky38',
    'sitemap.xml',
    'robots.txt',
    'api/districts',
    'api/upazilas',
    'api/events',
    'api/maps',
    'api/satellite',
    'api/photos',
    'api/videos',
    'api/places',
    'api/sources',
    'api/pairs',
    'api/search?q=Dhaka&external=false',
  ])
    expect((await request.get('/' + path)).status(), path).toBe(200)
  expect((await request.get('/api/admin')).status()).toBe(401)
  expect(
    (
      await request.post('/api/bookmarks', {
        headers: { Origin: 'https://example.org' },
        data: { record: 'ky2' },
      })
    ).status(),
  ).toBe(403)
  expect((await request.get('/api/search?size=9999')).status()).toBe(400)
})
test('narrow layout and motion preference', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of [
    '/',
    '/explore',
    '/archive',
    '/timeline',
    '/maps',
    '/satellite',
    '/district/dhaka',
    '/about',
    '/compare',
    '/contact',
    '/contribute',
  ]) {
    await page.goto(route)
    await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
    await page.waitForLoadState('domcontentloaded')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      route,
    ).toBeTruthy()
    if (route === '/') {
      await page.getByLabel('Next destination').click()
      await expect(page.locator('h1')).toContainText('Cox')
    }
  }
})

test('steps through different districts, map selections and media in both directions', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/explore')
  const back = page.locator('.historyBar button').first()
  const next = page.locator('.historyBar button').last()
  const district = page.getByLabel('District', { exact: true })
  const area = page.getByLabel('Upazila', { exact: true })
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await expect(back).toBeDisabled()
  await expect(next).toBeDisabled()
  await district.selectOption('kushtia')
  await area.selectOption('kumarkhali')
  await expect(area).toHaveValue('kumarkhali')
  await page.locator('.mapInfo a.btn').click()
  await expect(page.locator('h1')).toContainText('Kumarkhali')
  await page.locator('.detail a[href^="/record"]').first().click()
  await expect(page).toHaveURL(/record\//)
  await back.click()
  await expect(page.locator('h1')).toContainText('Kumarkhali')
  await back.click()
  await expect(area).toHaveValue('kumarkhali')
  await back.click()
  await expect(area).toHaveValue('')
  await expect(district).toHaveValue('kushtia')
  await next.click()
  await expect(area).toHaveValue('kumarkhali')
  await page.reload()
  await expect(area).toHaveValue('kumarkhali')
  await next.click()
  await expect(page.locator('h1')).toContainText('Kumarkhali')
  await page.locator('.historyBar a').click()
  await expect(page).toHaveURL('/')
  await expect(next).toBeDisabled()
  await back.click()
  await expect(page.locator('h1')).toContainText('Kumarkhali')
  await expect(next).toBeEnabled()
  expect(errors).toEqual([])
})

test('filter, record, browser back, forward, and new branch on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 815 })
  await page.goto('/archive')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await page.getByLabel('All media').selectOption('photo')
  await page.getByLabel('All districts').selectOption('rajshahi')
  await page.locator('.entry a').first().click()
  await expect(page).toHaveURL(/record\//)
  await page.goBack()
  await expect(page.getByLabel('All districts')).toHaveValue('rajshahi')
  await expect(page.getByLabel('All media')).toHaveValue('photo')
  await page.locator('.historyBar button').first().click()
  await expect(page.getByLabel('All districts')).toHaveValue('')
  await expect(page.getByLabel('All media')).toHaveValue('photo')
  await page.getByLabel('All districts').selectOption('sylhet')
  await expect(page.locator('.historyBar button').last()).toBeDisabled()
  const field = page.getByRole('searchbox')
  await field.pressSequentially('sylhet')
  await expect(field).toHaveValue('sylhet')
  await page.locator('.historyBar button').first().click()
  await expect(field).toHaveValue('')
  await expect(page.getByLabel('All districts')).toHaveValue('sylhet')
})
test('direct links, photo context, new map icon and unverified archive links', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/search?**', (r) =>
    r.fulfill({
      json: {
        items: [
          {
            type: 'photo',
            id: 'candidate-photo',
            place: '',
            verified: false,
            title: 'Public collection result',
            source: 'Wikimedia Commons',
            url: 'https://commons.wikimedia.org/',
          },
        ],
        failed: [],
      },
    }),
  )
  await page.goto('/place/old-dhaka')
  await expect(page.locator('.header .logo img')).toHaveAttribute('src', '/timelens.png')
  await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute('href', /icon\.png/)
  await expect(page.locator('.sourceMatch')).toContainText('Public collection result')
  await expect(page.locator('.historyBar button').first()).toBeDisabled()
  await page.locator('.tabs').getByRole('button', { name: 'Photographs' }).click()
  await expect(page).toHaveURL(/group=photo/)
  await page.locator('.entry a[href="/record/rg5"]').first().click()
  await expect(
    page.locator('a[href^="https://www.facebook.com/bd.old.photo.archive/photos/"]'),
  ).toBeVisible()
  await page.locator('.historyBar button').first().click()
  await expect(page.locator('.tabs button[aria-pressed=true]')).toHaveText('Photographs')
  await page.locator('.historyBar button').first().click()
  await expect(page.locator('.tabs button[aria-pressed=true]')).toHaveText('All records')
  await page.locator('.historyBar button').last().click()
  await expect(page.locator('.tabs button[aria-pressed=true]')).toHaveText('Photographs')
  expect(errors).toEqual([])
})
test('video player, credit-only source and war warning are distinct', async ({ page }) => {
  await page.goto('/record/vd6')
  await expect(page.locator('video')).toHaveAttribute('poster', '/images/vd6.webp')
  await page.goto('/record/film-70')
  await expect(page.locator('video')).toHaveCount(0)
  await page.getByRole('button', { name: /Reveal record/ }).click()
  await expect(page.locator('video')).toHaveAttribute('src', /gov.archives.arc.1693134.mp4/)
  await page.goto('/record/ags-38878')
  await expect(page.getByRole('link', { name: 'View photo at source' })).toHaveAttribute(
    'href',
    /^https:\/\/collections.lib.uwm.edu/,
  )
})
test('browsers with no Navigation API retain site steps', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'navigation', { value: undefined }))
  await page.goto('/photos')
  const back = page.locator('.historyBar button').first()
  const forward = page.locator('.historyBar button').last()
  await expect(back).toBeDisabled()
  await page.getByLabel('All districts').selectOption('jashore')
  await expect(back).toBeEnabled()
  await page.locator('.entry a').first().click()
  await expect(page).toHaveURL(/record\//)
  await back.click()
  await expect(page.getByLabel('All districts')).toHaveValue('jashore')
  await expect(forward).toBeEnabled()
  await back.click()
  await expect(page.getByLabel('All districts')).toHaveValue('')
  await expect(back).toBeDisabled()
})

test('on mobile, return to the same hero destination without obscuring the counter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  await page.getByLabel('Next destination').click()
  await expect(page.locator('h1')).toHaveText('Cox’s Bazar')
  await page.locator('.destination a').click()
  await expect(page).toHaveURL(/district\/coxs-bazar/)
  await page.locator('.historyBar button').first().click()
  await expect(page.locator('h1')).toHaveText('Cox’s Bazar')
  const controls = page.locator('.herofoot .historyBar')
  await expect(controls).toBeVisible()
  const box = await controls.boundingBox()
  const meter = await page.locator('.meter b').boundingBox()
  expect(box!.x).toBeGreaterThan(meter!.x + meter!.width)
  await controls.getByRole('button', { name: 'Back' }).click()
  await expect(page.locator('h1')).toHaveText('Sylhet')
})
test('history restores map, timeline, and satellite view choices', async ({ page }) => {
  for (const [route, selector, choice] of [
    ['timeline', '.timeTrack button:nth-child(6)', 'period=5'],
    ['maps', '.toolBar .tabs button:nth-child(2)', 'view=both'],
    ['satellite', '.orbitalGrid .tabs button:nth-child(2)', 'side=1'],
  ]) {
    await page.goto('/' + route)
    await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
    const option = page.locator(selector)
    await option.click()
    await expect(option).toHaveAttribute('aria-pressed', 'true')
    await page.locator('.historyBar button').first().click()
    await expect(page).toHaveURL('/' + route)
    await expect(option).toHaveAttribute('aria-pressed', 'false')
    await page.locator('.historyBar button').last().click()
    await expect(page).toHaveURL('/' + route + '?' + choice)
    await expect(option).toHaveAttribute('aria-pressed', 'true')
  }
})

test('comparison navigation loads both photographs for each landmark and preserves the home selection', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/)
  const section = page.locator('#then-now')
  const select = section.getByLabel('Comparison location')
  const names = await select.locator('option').allTextContents()
  expect(names.length).toBeGreaterThanOrEqual(14)
  expect(new Set(names).size).toBe(names.length)
  await select.selectOption({ label: 'Hussaini Dalan' })
  await section.getByRole('link', { name: 'All comparisons' }).click()
  await expect(page).toHaveURL(/compare\?pair=hussaini-dalan/)
  await expect(section.locator('h3')).toHaveText('Hussaini Dalan · 1904 — 2011')
  const slider = section.getByLabel('Comparison divider')
  await slider.press('ArrowLeft')
  await expect(slider).toHaveValue('49')
  await section.getByLabel('Next comparison').click()
  await expect(section.locator('h3')).toContainText('Bara Katra')
  await page.goBack()
  await expect(section.locator('h3')).toContainText('Hussaini Dalan')
  await page.setViewportSize({ width: 360, height: 780 })
  for (const [i, name] of names.entries()) {
    await select.selectOption(String(i))
    await expect(section.locator('h3')).toContainText(name)
    const images = section.locator('.viewer img')
    await expect(images).toHaveCount(2)
    for (const img of await images.all()) await expect(img).toHaveJSProperty('complete', true)
    expect(
      await images.evaluateAll((imgs) => imgs.every((el) => (el as HTMLImageElement).naturalWidth > 0)),
    ).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
  await section.getByLabel('Next comparison').click()
  await expect(select).toHaveValue('0')
  await section.getByLabel('Previous comparison').click()
  await expect(select).toHaveValue(String(names.length - 1))
  await page.setViewportSize({ width: 1340, height: 830 })
  await page.getByRole('button', { name: 'বাংলা' }).click()
  await section.getByLabel('তুলনার স্থান').selectOption({ label: 'রমনা কালীমন্দির' })
  await expect(section.locator('p.muted')).toContainText('পুনর্নির্মিত')
})
