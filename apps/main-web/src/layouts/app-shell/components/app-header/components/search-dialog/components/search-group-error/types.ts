import type { SearchSourceId } from "../../../../../../../../global-search/types.js";

export type SearchGroupErrorProps = {
  readonly sourceId: SearchSourceId;
  readonly onRetry: () => void;
};
