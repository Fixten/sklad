import { useState } from "react";

import { Button } from "@ui/Button";

import SearchField from "./SearchField";
import TemplateCards from "./TemplateCards";

export default function TemplateCatalog() {
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [hasArchived, setHasArchived] = useState(false);
  const effectiveShowArchived = hasArchived && showArchived;

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} />
      {hasArchived && (
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Button
            onClick={() => setShowArchived((value) => !value)}
            aria-pressed={effectiveShowArchived}
            variant="ghost"
          >
            {effectiveShowArchived ? "Скрыть архивные" : "Показать архивные"}
          </Button>
        </div>
      )}
      <TemplateCards
        query={query}
        showArchived={effectiveShowArchived}
        setHasArchived={setHasArchived}
      />
    </div>
  );
}
