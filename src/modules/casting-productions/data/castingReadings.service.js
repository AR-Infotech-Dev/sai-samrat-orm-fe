import { makeRequest } from "@/api/httpClient";
import { castingProductionModuleSchema } from "./module.schema";

export const getCastingReadings = (batchId, page = 1) =>
  makeRequest(
    `${castingProductionModuleSchema.api.list}/${encodeURIComponent(batchId)}/readings`,
    { method: "GET", params: { page } },
  );
export const addCastingReading = (batchId, payload) =>
  makeRequest(
    `${castingProductionModuleSchema.api.list}/${encodeURIComponent(batchId)}/readings`,
    { method: "POST", body: payload },
  );
