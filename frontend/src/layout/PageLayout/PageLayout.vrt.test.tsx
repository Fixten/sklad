import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";

import PageLayout from ".";

const viewport = () => page.elementLocator(document.body);

test("keeps actions on the right with a long title", async () => {
  await render(
    <MemoryRouter>
      <PageLayout
        title="Материал Очень длинное название материала которое должно переноситься внутри заголовка"
        caption="Древесина"
        actions={<button type="button">Редактировать</button>}
      >
        <div>Контент</div>
      </PageLayout>
    </MemoryRouter>,
  );

  await expect
    .element(page.getByRole("button", { name: "Редактировать" }))
    .toBeInTheDocument();
  await expect(viewport()).toMatchScreenshot();
});
