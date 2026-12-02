import type { ComponentProps } from "react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import PageLayout from ".";

const backlinkClasses = [
  "type-label",
  "text-muted-foreground",
  "hover:text-foreground",
  "focus-visible:outline-2",
  "focus-visible:outline-offset-2",
];

const renderLayout = (
  props: Omit<ComponentProps<typeof PageLayout>, "children">,
) =>
  render(
    <MemoryRouter>
      <PageLayout {...props}>
        <div>Контент</div>
      </PageLayout>
    </MemoryRouter>,
  );

test("renders the title and children", async () => {
  const screen = await renderLayout({ title: "Поставка" });

  await expect
    .element(screen.getByRole("heading", { name: "Поставка" }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Контент")).toBeInTheDocument();
});

test("renders the backlink", async () => {
  const screen = await renderLayout({
    title: "Поставка",
    back: { to: "/material", label: "Материалы" },
  });

  const link = screen.getByRole("link", { name: "← Материалы" });
  await expect.element(link).toHaveAttribute("href", "/material");

  for (const className of backlinkClasses) {
    await expect.element(link).toHaveClass(className);
  }
});

test("omits the backlink when back is not passed", async () => {
  const screen = await renderLayout({ title: "Поставка" });

  await expect.element(screen.getByRole("link")).not.toBeInTheDocument();
});

test("renders the caption", async () => {
  const screen = await renderLayout({
    title: "Материал Доска сосна",
    caption: "Древесина",
  });

  await expect.element(screen.getByText("Древесина")).toBeInTheDocument();
});

test("keeps actions on the right when the title is long", async () => {
  const screen = await renderLayout({
    title:
      "Материал Очень длинное название материала которое должно переноситься внутри заголовка",
    actions: <button type="button">Действие</button>,
  });

  const heading = screen.getByRole("heading", { level: 1 });
  const action = screen.getByRole("button", { name: "Действие" });

  await expect.element(heading).toBeInTheDocument();
  await expect.element(action).toBeInTheDocument();

  const headingBox = heading.element().getBoundingClientRect();
  const actionBox = action.element().getBoundingClientRect();

  expect(actionBox.top).toBeLessThan(headingBox.bottom);
  expect(actionBox.left).toBeGreaterThan(headingBox.left);
});
