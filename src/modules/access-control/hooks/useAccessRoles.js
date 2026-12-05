import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getAccessRoles } from "../data/accessControl.service";

export function useAccessRoles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const refresh = async () => {
    setLoading(true);
    try {
      const res = await getAccessRoles();
      if (!res.success) throw new Error(res.message || "Unable to load roles");
      setRoles(
        (res.data || []).map((role) => ({
          id: String(role.roleID),
          name: role.roleName,
          company_id: role.company_id,
          description: role.company_id ? "Company role" : "Shared role",
        })),
      );
    } catch (error) {
      toast.error(error.message);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    refresh();
  }, []);
  const identities = useMemo(
    () =>
      roles.filter((role) =>
        role.name.toLowerCase().includes(searchText.toLowerCase()),
      ),
    [roles, searchText],
  );
  return { identities, loading, searchText, setSearchText, refresh };
}
