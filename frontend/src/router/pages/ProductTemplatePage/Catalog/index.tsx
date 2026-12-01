import { useState } from "react";

import SearchField from "./SearchField";
import TemplateCards from "./TemplateCards";

export default function TemplateCatalog() {
  const [query, setQuery] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} />
      <TemplateCards query={query} />
    </div>
  );
}
