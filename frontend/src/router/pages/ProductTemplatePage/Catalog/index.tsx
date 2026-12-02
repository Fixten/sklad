import { useState } from "react";

import { Button } from "@ui/Button";

import SearchField from "./SearchField";
import TemplateCards from "./TemplateCards";

export default function TemplateCatalog() {
  const [query, setQuery] = useState("");
  const [showHidden, setShowHidden] = useState(false);
  const [hasHidden, setHasHidden] = useState(false);
  const effectiveShowHidden = hasHidden && showHidden;

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} />
      {hasHidden && (
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Button
            onClick={() => setShowHidden((value) => !value)}
            aria-pressed={effectiveShowHidden}
            variant="ghost"
          >
            {effectiveShowHidden ? "Скрыть скрытые" : "Показать скрытые"}
          </Button>
        </div>
      )}
      <TemplateCards
        query={query}
        showHidden={effectiveShowHidden}
        setHasHidden={setHasHidden}
      />
    </div>
  );
}
