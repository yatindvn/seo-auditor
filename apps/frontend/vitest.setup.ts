import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/react";

// findBy*/waitFor give up after 1 s by default. With the whole suite running
// in parallel, renders can take longer than that, so allow 5 s (still well
// under vitest's testTimeout in vitest.config.mts).
configure({ asyncUtilTimeout: 5000 });
