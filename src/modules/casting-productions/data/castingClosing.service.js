import { makeRequest } from "@/api/httpClient";
import { castingProductionModuleSchema } from "./module.schema";
const path = (id, action) =>
  `${castingProductionModuleSchema.api.list}/${encodeURIComponent(id)}/${action}`;
export const getCastingClosing = (id) =>
  makeRequest(path(id, "closing"), { method: "GET" });
export const closeCastingBatch = (id, body) =>
  makeRequest(path(id, "closing"), { method: "POST", body });
export const decideCastingBatch = (id, body) =>
  makeRequest(path(id, "qc-decision"), { method: "POST", body });
