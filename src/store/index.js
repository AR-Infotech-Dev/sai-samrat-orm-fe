import { configureStore } from "@reduxjs/toolkit";
import moduleFiltersReducer from "./moduleFiltersSlice";
import usersReducer from "@modules/users/data/users.slice";
import customersReducer from "@modules/customer/data/customer.slice";
import productsReducer from "@modules/products/data/products.slice";
import categoriesReducer from "@modules/category/data/categories.slice";
import menuMasterReducer from "@modules/menu-master/data/menuMaster.slice";
import orderBookingReducer from "@modules/orders/booking/data/booking.slice";
import orderConfirmationReducer from "@modules/orders/confirmation/data/confirmation.slice";
import orderPlanningReducer from "@modules/orders/planning/data/planning.slice";
import orderProductionReducer from "@modules/orders/production/data/production.slice";
import readyStockReducer from "@modules/orders/ready-stock/data/readyStock.slice";
import dispatchReducer from "@modules/orders/dispatch/data/dispatch.slice";
import proformaInvoiceReducer from "@modules/orders/proforma-invoice/data/proforma.slice";
import taskReducer from "@modules/tasks/data/tasks.slice";

import departmentsReducer from "@modules/departments/data/departments.slice";
import machinesReducer from "@modules/machines/data/machines.slice";
import shiftsReducer from "@modules/shifts/data/shifts.slice";
import partsReducer from "@modules/parts/data/parts.slice";

import materialsReducer from "@modules/materials/data/materials.slice";

import parametersReducer from "@modules/parameters/data/parameters.slice";

import vendorsReducer from "@modules/vendors/data/vendors.slice";

import castingProductionsReducer from "@modules/casting-productions/data/castingProductions.slice";

import castingReadingsReducer from "@modules/casting-productions/data/castingReadings.slice";
import castingClosingReducer from "@modules/casting-productions/data/castingClosing.slice";

import inspectionReducer from "@modules/inspection/data/inspection.slice";

export const store = configureStore({
  reducer: {
    inspection: inspectionReducer,
    castingReadings: castingReadingsReducer,
    castingClosing: castingClosingReducer,
    castingProductions: castingProductionsReducer,
    vendors: vendorsReducer,
    parameters: parametersReducer,
    materials: materialsReducer,
    parts: partsReducer,
    shifts: shiftsReducer,
    machines: machinesReducer,
    departments: departmentsReducer,
    moduleFilters: moduleFiltersReducer,
    users: usersReducer,
    customers: customersReducer,
    products: productsReducer,
    categories: categoriesReducer,
    menuMaster: menuMasterReducer,
    orderBooking: orderBookingReducer,
    orderConfirmation: orderConfirmationReducer,
    orderPlanning: orderPlanningReducer,
    orderProduction: orderProductionReducer,
    readyStock: readyStockReducer,
    dispatch: dispatchReducer,
    proformaInvoice: proformaInvoiceReducer,
    tasks: taskReducer,
  },
});

export default store;
