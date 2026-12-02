import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import Link, { ExternalLink } from "./index";

test("renders the default link", async () => {
  const screen = await render(
    <MemoryRouter>
      <Link to="/">Home</Link>
    </MemoryRouter>,
  );

  const link = screen.getByRole("link", { name: "Home" });
  await expect.element(link).toBeInTheDocument();

  await expect(link).toMatchScreenshot();
});

test("renders the external link", async () => {
  const screen = await render(
    <ExternalLink href="https://example.com">example.com</ExternalLink>,
  );

  const link = screen.getByRole("link", { name: "example.com" });
  await expect.element(link).toBeInTheDocument();

  await expect(link).toMatchScreenshot();
});
