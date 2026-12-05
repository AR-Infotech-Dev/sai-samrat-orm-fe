import { makeRequest } from "@/api/httpClient";
import { inspectionConfig } from "./inspection.config";
export const getInspectionBatches = (filters) =>
  makeRequest(inspectionConfig.api, { method: "POST", body: filters });
