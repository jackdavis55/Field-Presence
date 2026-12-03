import { expect, test, type Page } from "@playwright/test";
import { dateShift, localDate } from "../lib/domain";
const tz = process.env.FIELD_TIMEZONE ?? "Europe/London";
const today = localDate(new Date(), tz);
const previous = today.slice(0, 7) + "-01";
const actual = dateShift(previous, -2);
const date = (d: string, time: string) => d + "T" + time;
async function fields(page: Page, title: string) {
  await page.getByLabel("Engagement title").fill(title);
  await page.getByLabel("Work group").selectOption({ label: "Operations" });
  await page.getByRole("checkbox", { name: "Listening", exact: true }).check();
}
async function reflection(page: Page) {
  await page
    .getByLabel("Factual description")
    .fill("The team described the morning handover routine.");
  await page
    .getByLabel("Outcomes", { exact: true })
    .fill("Agreed to share the existing check with the planning team.");
  await page
    .getByLabel("Reflection", { exact: true })
    .fill("I should ask coordinators about changes earlier.");
  await page
    .getByLabel("Recommendations", { exact: true })
    .fill("Review the supporting example with the process owner.");
}
async function save(page: Page) {
  await page
    .getByRole("button", { name: "Save engagement", exact: true })
    .click();
}
test("plan, persist, complete, publish, refer and close", async ({ page }) => {
  const title = "Playwright handover " + Date.now();
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Engagement coverage" }),
  ).toBeVisible();
  await page.screenshot({
    path: test.info().outputPath("overview-desktop.png"),
    fullPage: true,
    caret: "initial",
  });
  await page.goto("/diary");
  await page
    .getByRole("link", { name: "Plan an engagement", exact: true })
    .click();
  await fields(page, title);
  await page.getByLabel("Host notified").selectOption("no");
  await page.getByLabel("Planned start").fill(date(actual, "08:00"));
  await page.getByLabel("Planned end").fill(date(actual, "08:45"));
  await page
    .getByRole("checkbox", { name: "Allow intentional overlap" })
    .check();
  await save(page);
  await expect(page).toHaveURL(/\/engagements\/[\da-f-]+$/);
  const detail = page.url();
  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto("/learning?q=" + encodeURIComponent(title));
  await expect(page.getByText("No completed engagements match")).toBeVisible();
  await page.goto(detail);
  await page.getByLabel("Actual start").fill(date(actual, "08:10"));
  await page.getByLabel("Actual end").fill(date(actual, "08:05"));
  await reflection(page);
  await page.getByLabel("Save as").selectOption("completed");
  await save(page);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Actual end must be after actual start" }),
  ).toBeVisible();
  await page.getByLabel("Actual end").fill(date(actual, "08:40"));
  await save(page);
  await expect(page.getByText("First published")).toBeVisible();
  await page.goto(
    "/learning?q=" + encodeURIComponent(title) + "&origin=planned",
  );
  await page.getByRole("link", { name: title, exact: true }).click();
  await expect(page.getByText("Unannounced", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Add follow-up", exact: true }).click();
  await page
    .getByLabel("Action description")
    .fill("Check the handover example at the next review.");
  await page.getByLabel("Route").selectOption("condition report");
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(page).toHaveURL(/\/follow-ups\/[\da-f-]+$/);
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("in_progress");
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(
    page.getByText("In progress", { exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("referred");
  await page.getByLabel("External system").fill("Fictional condition system");
  await page.getByLabel("External reference").fill("DEMO-TEST-01");
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(
    page.getByText("Referred", { exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("closed");
  await page.getByLabel("Closure outcome").fill("Example issued.");
  await page.getByLabel("Verification note").fill("Checked the team review.");
  await page
    .getByLabel("Feedback to originating group or rationale")
    .fill("Discussed with the group.");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(page.getByText("Closed", { exact: true }).first()).toBeVisible();
});
test("mobile retrospective quick log, urgent validation, radar drill-down and guide", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Engagement coverage" }),
  ).toBeVisible();
  await page.screenshot({
    path: test.info().outputPath("overview-mobile.png"),
    fullPage: true,
    caret: "initial",
  });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  await page
    .getByRole("link", { name: "Log an unplanned engagement", exact: true })
    .click();
  const title = "Playwright unplanned " + Date.now();
  await fields(page, title);
  await expect(page.getByLabel("Planned start")).toBeHidden();
  await page.getByLabel("Actual start").fill(date(actual, "12:20"));
  await page
    .getByRole("checkbox", { name: "Actual time is approximate" })
    .check();
  await save(page);
  await expect(page).toHaveURL(/\/engagements\/[\da-f-]+$/);
  await reflection(page);
  await page.getByRole("button", { name: "Add observation" }).click();
  await page
    .getByLabel("Observed facts or reported experience")
    .fill("A colleague described an immediate issue.");
  await page
    .getByRole("combobox", { name: "Urgency", exact: true })
    .selectOption("immediate");
  await expect(
    page.getByText("Escalation is unresolved", { exact: false }),
  ).toBeVisible();
  await page.getByLabel("Save as").selectOption("completed");
  await save(page);
  await expect(
    page.getByRole("alert").filter({ hasText: "Record escalation" }),
  ).toBeVisible();
  await page
    .getByLabel("Escalation confirmation or rationale")
    .fill("Handled through the site reporting procedure.");
  await save(page);
  await expect(page.getByText("First published")).toBeVisible();
  await page.goto("/diary?origin=unplanned&date=" + actual);
  await expect(
    page.getByRole("link", { name: new RegExp(title) }),
  ).toBeVisible();
  await page.goto("/insights?month=" + actual.slice(0, 7));
  await page.getByText("Coverage data and group records").click();
  await expect(
    page.getByRole("link", { name: "Operations", exact: true }).first(),
  ).toBeVisible();
  await page.getByLabel("Scale").selectOption("counts");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page).toHaveURL(/mode=counts/);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.goto("/guide?q=covert");
  await page
    .getByRole("link", { name: /Spontaneous and unannounced engagement/ })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Spontaneous and unannounced engagement",
    }),
  ).toBeVisible();
});
test("stale engagement edit reports a conflict", async ({ page, context }) => {
  await page.goto("/engagements/new?origin=unplanned");
  const title = "Playwright conflict " + Date.now();
  await fields(page, title);
  await page
    .locator("form")
    .filter({
      has: page.getByRole("button", { name: "Save engagement", exact: true }),
    })
    .evaluate((form) => {
      const editor = form as HTMLFormElement;
      editor.requestSubmit();
      editor.requestSubmit();
    });
  await expect(page).toHaveURL(/\/engagements\/[\da-f-]+$/);
  const second = await context.newPage();
  await second.goto(page.url());
  await page.getByLabel("Engagement title").fill(title + " updated");
  await save(page);
  await expect(
    page.getByRole("heading", { name: title + " updated" }),
  ).toBeVisible();
  await second.getByLabel("Engagement title").fill(title + " stale");
  await save(second);
  await expect(
    second.getByRole("alert").filter({ hasText: "Record changed" }),
  ).toBeVisible();
  await page.goto("/diary?origin=unplanned");
  await expect(page.getByRole("link", { name: new RegExp(title) })).toHaveCount(
    1,
  );
});
test("anonymous REST cannot read engagements or call learning RPC", async ({
  request,
}) => {
  const key = process.env.SUPABASE_ANON_KEY,
    url = process.env.SUPABASE_URL;
  test.skip(
    !url || !key,
    "Provide local anonymous key and URL for the direct access check.",
  );
  const headers = { apikey: key!, Authorization: "Bearer " + key! };
  const r = await request.get(url + "/rest/v1/engagements?select=id", {
    headers,
  });
  expect([401, 403, 404]).toContain(r.status());
  const s = await request.post(url + "/rest/v1/rpc/search_learning", {
    headers,
    data: {
      term: "",
      since: null,
      until_date: null,
      discipline: null,
      work_group: null,
      area: null,
      origin: null,
      theme: null,
      observation_type: null,
      page_number: 1,
    },
  });
  expect([401, 403, 404]).toContain(s.status());
});

test("edit a dated reference and verify history after reload", async ({
  page,
}) => {
  const month = actual.slice(0, 7);
  await page.goto("/settings?month=" + month);
  const group = page
    .locator(".note")
    .filter({
      has: page.getByRole("heading", { name: "Operations", exact: true }),
    });
  await group.getByText("Edit monthly reference", { exact: true }).click();
  const count = group.getByLabel("Healthy engagement count");
  const nextCount = Number(await count.inputValue()) + 1;
  await count.fill(String(nextCount));
  const reason = "Playwright monthly reference review " + Date.now();
  await group.getByLabel("Rationale").fill(reason);
  await group
    .getByRole("button", { name: "Save Operations reference" })
    .click();
  await expect(
    group.getByText(nextCount + " engagements", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await group.getByText("Reference history", { exact: true }).click();
  await expect(group.getByRole("listitem").getByText(reason, { exact: true })).toBeVisible();
});
