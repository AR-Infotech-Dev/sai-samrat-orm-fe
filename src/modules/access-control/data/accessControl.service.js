import { makeRequest } from "@/api/httpClient";

export const getAccessMenus = async () => {
  return await makeRequest("/permissions/menus", {
    method: "GET",
  });
};

export const getIdentityPermissions = async (identityId, companyId = 0) => {
  return await makeRequest(`/permissions/${identityId}`, {
    method: "GET",
    params: { company_id: Number(companyId || 0) },
  });
};

export const saveIdentityPermissions = async ({ identity, permissions }) => {
  return await makeRequest(`/permissions/save/${identity.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: {
      role_id: Number(identity.id),
      company_id: Number(identity.company_id || 0),
      permissions,
    },
  });
};

export const getAccessRoles = () =>
  makeRequest("/permissions/roles", { method: "GET" });
