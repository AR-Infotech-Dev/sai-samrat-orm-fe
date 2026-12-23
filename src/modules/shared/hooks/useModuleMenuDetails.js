import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getStoredMenuList } from '@auth/utils/authStorage';
import { findMenuByPath, getMenuId } from '@auth/utils/permissions';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { fetchMenuDetails } from '@modules/menu-master/data/menuMaster.slice';

export default function useModuleMenuDetails ({ menuId, title, description }) {
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  const [menus, setMenus] = useState(getStoredMenuList);
  useEffect(() => {
    const syncMenus = event => {
      setMenus(event?.detail ?? getStoredMenuList());
    };
    window.addEventListener('crm:menus-updated', syncMenus);
    return () => window.removeEventListener('crm:menus-updated', syncMenus);
  }, []);

  const resolvedMenuId = menuId ?? getMenuId(findMenuByPath(pathname, menus));
  const menu = useAppSelector(
    state => state.menuMaster.detailsById?.[resolvedMenuId] ?? null
  );

  useEffect(() => {
    if (resolvedMenuId) dispatch(fetchMenuDetails(resolvedMenuId));
  }, [dispatch, resolvedMenuId, pathname]);
  
  // console.log('menu', menu);
  return {
    title: menu?.menuName ?? menu?.menu_name ?? title,
    description: menu?.module_description ?? menu?.module_desc ?? description,
    form_label: menu?.label ?? menu?.form_label ?? null
  };
}
