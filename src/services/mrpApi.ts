const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4001/api';

function fetchWithAuth(input: RequestInfo | URL, init: RequestInit = {}) {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    const authStr = localStorage.getItem("auth");
    if (authStr) {
      try {
        token = JSON.parse(authStr).token || null;
      } catch {}
    }
  }
  const headers = new Headers(init.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers });
}

export const mrpApi = {
  getDashboardData: async () => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/dashboard`);
    if (!res.ok) throw new Error("Failed to fetch dashboard data");
    return res.json();
  },

  getItems: async (
    page = 1,
    limit = 50,
    searchOrFilters: string | Record<string, any> = "",
    filters: Record<string, string> = {},
    rangeFilters: Record<string, { min?: string; max?: string }> = {}
  ) => {
    let search = "";
    let effectiveFilters = { ...filters };
    let effectiveRangeFilters = { ...rangeFilters };

    if (typeof searchOrFilters === "object" && searchOrFilters !== null) {
      if ("search" in searchOrFilters) {
        search = (searchOrFilters as any).search || "";
        const rest = { ...searchOrFilters };
        delete rest.search;
        effectiveFilters = { ...rest, ...effectiveFilters };
      } else {
        effectiveFilters = { ...searchOrFilters, ...effectiveFilters };
      }
    } else if (typeof searchOrFilters === "string") {
      search = searchOrFilters;
    }

    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    if (search) {
      searchParams.append("search", search);
    }
    if (Object.keys(effectiveFilters).length > 0) {
      searchParams.append("filters", JSON.stringify(effectiveFilters));
    }
    if (Object.keys(effectiveRangeFilters).length > 0) {
      searchParams.append("rangeFilters", JSON.stringify(effectiveRangeFilters));
    }

    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/items?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch items");
    return res.json();
  },

  getItemById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/items/${id}`);
    if (!res.ok) throw new Error("Failed to fetch item");
    return res.json();
  },

  createItem: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create item");
    return res.json();
  },

  updateItem: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update item");
    return res.json();
  },

  getStockMovement: async (startDate: string, endDate: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/movement?startDate=${startDate}&endDate=${endDate}`);
    if (!res.ok) throw new Error("Failed to fetch stock movement report");
    return res.json();
  },

  getStockAging: async (page = 1, limit = 50, searchOrFilters: any = "", maybeFilters: any = {}) => {
    let search = typeof searchOrFilters === 'string' ? searchOrFilters : '';
    let filters = typeof searchOrFilters === 'object' && searchOrFilters !== null ? searchOrFilters : maybeFilters;
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (search) searchParams.append("search", search);
    if (filters && Object.keys(filters).length > 0) searchParams.append("filters", JSON.stringify(filters));
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/aging?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch stock aging report");
    return res.json();
  },

  getCriticalOnHand: async (page = 1, limit = 50, searchOrFilters: any = "", maybeFilters: any = {}) => {
    let search = typeof searchOrFilters === 'string' ? searchOrFilters : '';
    let filters = typeof searchOrFilters === 'object' && searchOrFilters !== null ? searchOrFilters : maybeFilters;
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (search) searchParams.append("search", search);
    if (filters && Object.keys(filters).length > 0) searchParams.append("filters", JSON.stringify(filters));
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/critical?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch critical stock");
    return res.json();
  },

  getCustomers: async (page = 1, limit = 50, filters: any = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch customers");
    return res.json();
  },

  getTodayContacts: async (page = 1, limit = 50, filters: any = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/today-contacts?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch today's contacts");
    return res.json();
  },

  getCashFlowForecast: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/cash-flow${qs}`);
    if (!res.ok) throw new Error("Failed to fetch cash flow forecast");
    return res.json();
  },

  getCustomerById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${id}`);
    if (!res.ok) throw new Error("Failed to fetch customer");
    return res.json();
  },

  getCustomerHistory: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${id}/history`);
    if (!res.ok) throw new Error("Failed to fetch customer history");
    return res.json();
  },

  createCustomer: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create customer");
    return res.json();
  },

  deleteCustomer: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete customer");
    return res.json();
  },

  deleteTodayContact: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/today-contacts/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete contact");
    return res.json();
  },

  updateCustomer: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update customer");
    return res.json();
  },

  getCustomerContacts: async (customerId: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/contacts`);
    if (!res.ok) throw new Error("Failed to fetch customer contacts");
    return res.json();
  },

  getCustomerContactById: async (customerId: string, contactId: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/contacts/${contactId}`);
    if (!res.ok) throw new Error("Failed to fetch customer contact");
    return res.json();
  },

  createCustomerContact: async (customerId: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create customer contact");
    return res.json();
  },

  updateCustomerContact: async (customerId: string, contactId: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/contacts/${contactId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update customer contact");
    return res.json();
  },

  deleteCustomerContact: async (customerId: string, contactId: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/contacts/${contactId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete customer contact");
    return res.json();
  },

  getCustomerNotes: async (customerId: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/notes`);
    if (!res.ok) throw new Error("Failed to fetch customer notes");
    return res.json();
  },

  createCustomerNote: async (customerId: string, data: { note: string }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create customer note");
    return res.json();
  },

  updateCustomerNote: async (customerId: string, noteId: string | number, data: { note: string }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/notes/${noteId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update customer note");
    return res.json();
  },

  deleteCustomerNote: async (customerId: string, noteId: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customers/${customerId}/notes/${noteId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete customer note");
    return res.json();
  },

  getCustomerStatistics: async (page = 1, limit = 100, filters: any = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-statistics?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch customer statistics");
    return res.json();
  },

  getCustomerOrders: async (page = 1, limit = 100, filters: any = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-orders?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch customer orders");
    return res.json();
  },

  getCustomerOrderById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-orders/${id}`);
    if (!res.ok) throw new Error("Failed to fetch customer order");
    return res.json();
  },

  createCustomerOrder: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create customer order");
    return res.json();
  },

  updateCustomerOrder: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update customer order");
    return res.json();
  },

  deleteCustomerOrder: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/customer-orders/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete customer order");
    return res.json();
  },

  getInvoices: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/invoices?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch invoices");
    return res.json();
  },

  getPurchaseOrders: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/purchase-orders?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch purchase orders");
    return res.json();
  },

  getRequirements: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/requirements?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch requirements");
    return res.json();
  },

  getMaterialsShippedStatistics: async (filters = {}) => {
    const searchParams = new URLSearchParams({
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/statistics/materials-shipped?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch materials shipped statistics");
    return res.json();
  },


  getPurchaseOrder: async (poNumber: string) => {
    try {
      const response = await fetchWithAuth(`${API_BASE}/mrp/procurement/purchase-orders/${poNumber}`);
      if (!response.ok) throw new Error("Failed to fetch purchase order");
      const data = await response.json();
      return { order: data.data, items: data.data.items || [] };
    } catch (error) {
      console.error("Error fetching purchase order:", error);
      throw error;
    }
  },

  getPurchaseOrderItems: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/purchase-orders/items?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch purchase order items");
    return res.json();
  },

  exportPurchaseOrders: async (filters = {}) => {
    const searchParams = new URLSearchParams({
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/purchase-orders/export?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to export purchase orders");
    return res.json();
  },

  exportInvoices: async (filters = {}) => {
    const searchParams = new URLSearchParams({
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/crm/invoices/export?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to export invoices");
    return res.json();
  },

  getVendors: async (page: any = 1, limit: any = 50, filters: any = {}) => {
    const filterObj = typeof page === 'object' && page !== null ? page : { page, limit, ...filters };
    const searchParams = new URLSearchParams(filterObj);
    const qs = searchParams.toString() ? `?${searchParams.toString()}` : "";
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors${qs}`);
    if (!res.ok) throw new Error("Failed to fetch vendors");
    return res.json();
  },

  addVendor: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to add vendor");
    return res.json();
  },

  getVendor: async (vendorNumber: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}`);
    if (!res.ok) throw new Error("Failed to fetch vendor");
    return res.json();
  },

  updateVendor: async ({ vendorNumber, data }: { vendorNumber: string, data: any }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update vendor");
    return res.json();
  },

  getVendorContacts: async (vendorNumber: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}/contacts`);
    if (!res.ok) throw new Error("Failed to fetch vendor contacts");
    return res.json();
  },

  addVendorContact: async ({ vendorNumber, data }: { vendorNumber: string, data: any }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to add vendor contact");
    return res.json();
  },

  getVendorNotes: async (vendorNumber: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}/notes`);
    if (!res.ok) throw new Error("Failed to fetch vendor notes");
    return res.json();
  },

  addVendorNote: async ({ vendorNumber, data }: { vendorNumber: string, data: any }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/vendors/${vendorNumber}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to add vendor note");
    return res.json();
  },

  createPurchaseOrder: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/purchase-orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create purchase order");
    return res.json();
  },

  getManufacturingOrders: async (page = 1, limit = 50, filters: any = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/manufacturing-orders?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch manufacturing orders");
    return res.json();
  },

  getManufacturingOrderById: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/manufacturing-orders/${id}`);
    if (!res.ok) throw new Error("Failed to fetch manufacturing order");
    return res.json();
  },

  createManufacturingOrder: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/manufacturing-orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Failed to create manufacturing order");
    }
    return res.json();
  },

  updateManufacturingOrder: async (id: string | number, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/manufacturing-orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Failed to update manufacturing order");
    }
    return res.json();
  },

  deleteManufacturingOrder: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/manufacturing-orders/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete manufacturing order");
    return res.json();
  },



  getProductGroups: async (page?: any, limit?: any, search?: string, filters?: any) => {
    const params = typeof page === 'object' && page !== null ? page : {};
    if (typeof page === 'number') {
      params.page = page;
      if (limit) params.limit = limit;
      if (search) params.search = search;
      if (filters && typeof filters === 'object') Object.assign(params, filters);
    }
    const searchParams = new URLSearchParams(params);
    const qs = searchParams.toString() ? `?${searchParams.toString()}` : "";
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/groups${qs}`);
    if (!res.ok) throw new Error("Failed to fetch product groups");
    return res.json();
  },
  createProductGroup: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create product group");
    return res.json();
  },
  updateProductGroup: async (id: string | number, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/groups/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update product group");
    return res.json();
  },
  deleteProductGroup: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/groups/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete product group");
    return res.json();
  },

  getUoms: async (
    page = 1,
    limit = 1000,
    search = "",
    filters: Record<string, string> = {}
  ) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    if (search) searchParams.append("search", search);
    if (Object.keys(filters).length > 0) {
      searchParams.append("filters", JSON.stringify(filters));
    }
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/uoms?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch UOMs");
    return res.json();
  },
  createUom: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/uoms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create UOM");
    return res.json();
  },
  updateUom: async (id: string | number, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/uoms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update UOM");
    return res.json();
  },
  deleteUom: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/uoms/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete UOM");
    return res.json();
  },

  getStorageLocations: async (
    page = 1,
    limit = 1000,
    search = "",
    filters: Record<string, string> = {}
  ) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    if (search) searchParams.append("search", search);
    if (Object.keys(filters).length > 0) {
      searchParams.append("filters", JSON.stringify(filters));
    }
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/locations?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch storage locations");
    return res.json();
  },
  createStorageLocation: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/locations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create storage location");
    return res.json();
  },
  updateStorageLocation: async (id: string | number, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/locations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update storage location");
    return res.json();
  },
  deleteStorageLocation: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/locations/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete storage location");
    return res.json();
  },

  getInventorySnapshot: async (params?: {
    location?: string;
    page?: number;
    limit?: number;
    qtyMin?: string;
    qtyMax?: string;
    costMin?: string;
    costMax?: string;
    partNo?: string;
    groupNo?: string;
    groupName?: string;
    partDesc?: string;
  }) => {
    let url = `${API_BASE}/mrp/stock/inventory?`;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          searchParams.append(key, String(value));
        }
      });
      url += searchParams.toString();
    }
    const res = await fetchWithAuth(url);
    if (!res.ok) throw new Error("Failed to fetch inventory snapshot");
    return res.json();
  },

  getLots: async (page = 1, limit = 50, search = "", filters = {}, rangeFilters = {}) => {
    let url = `${API_BASE}/mrp/stock/lots?page=${page}&limit=${limit}`;
    if (search) {
      url += `&search=${encodeURIComponent(search)}`;
    }

    // Add column filters
    const filterParams = new URLSearchParams();
    if (Object.keys(filters).length > 0) filterParams.append('filters', JSON.stringify(filters));
    if (Object.keys(rangeFilters).length > 0) filterParams.append('rangeFilters', JSON.stringify(rangeFilters));
    const filterStr = filterParams.toString();
    if (filterStr) url += `&${filterStr}`;

    const res = await fetchWithAuth(url);
    if (!res.ok) throw new Error("Failed to fetch stock lots");
    return res.json();
  },

  getLotById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/lots/${id}`);
    if (!res.ok) throw new Error("Failed to fetch stock lot");
    return res.json();
  },

  createLot: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/lots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create lot");
    return res.json();
  },

  updateLot: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/lots/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update lot");
    return res.json();
  },

  deleteLot: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/lots/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete stock lot");
    return res.json();
  },

  updatePhysicalQuantity: async (data: { part_no: string, new_quantity: number, location?: string }) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/inventory/adjust`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to adjust physical quantity");
    return res.json();
  },

  // ==========================================
  // SHIPMENTS
  // ==========================================
  getShipments: async (page = 1, limit = 50, search = "", filters: any = {}, rangeFilters: any = {}) => {
    let url = `${API_BASE}/mrp/stock/shipments?page=${page}&limit=${limit}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const filterParams = new URLSearchParams();
    if (Object.keys(filters).length > 0) filterParams.append('filters', JSON.stringify(filters));
    if (Object.keys(rangeFilters).length > 0) filterParams.append('rangeFilters', JSON.stringify(rangeFilters));
    const filterStr = filterParams.toString();
    if (filterStr) url += `&${filterStr}`;
    const res = await fetchWithAuth(url);
    if (!res.ok) throw new Error("Failed to fetch shipments");
    return res.json();
  },

  getShipmentById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipments/${id}`);
    if (!res.ok) throw new Error("Failed to fetch shipment");
    return res.json();
  },

  createShipment: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create shipment");
    return res.json();
  },

  updateShipment: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update shipment");
    return res.json();
  },

  deleteShipment: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipments/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete shipment");
    return res.json();
  },

  // ==========================================
  // SHIPMENT ITEMS
  // ==========================================
  getShipmentItems: async (page = 1, limit = 50, search = "", filters: any = {}, rangeFilters: any = {}) => {
    let url = `${API_BASE}/mrp/stock/shipment-items?page=${page}&limit=${limit}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const filterParams = new URLSearchParams();
    if (Object.keys(filters).length > 0) filterParams.append('filters', JSON.stringify(filters));
    if (Object.keys(rangeFilters).length > 0) filterParams.append('rangeFilters', JSON.stringify(rangeFilters));
    const filterStr = filterParams.toString();
    if (filterStr) url += `&${filterStr}`;
    const res = await fetchWithAuth(url);
    if (!res.ok) throw new Error("Failed to fetch shipment items");
    return res.json();
  },

  getShipmentItemById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipment-items/${id}`);
    if (!res.ok) throw new Error("Failed to fetch shipment item");
    return res.json();
  },

  createShipmentItem: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipment-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create shipment item");
    return res.json();
  },

  updateShipmentItem: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipment-items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update shipment item");
    return res.json();
  },

  deleteShipmentItem: async (id: string | number) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/shipment-items/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete shipment item");
    return res.json();
  },

  getWriteoffs: async (page = 1, limit = 50, search = "", filters = {}, rangeFilters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search: search
    });

    // Add column filters
    if (Object.keys(filters).length > 0) searchParams.append('filters', JSON.stringify(filters));
    if (Object.keys(rangeFilters).length > 0) searchParams.append('rangeFilters', JSON.stringify(rangeFilters));

    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/writeoffs?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch write-offs");
    return res.json();
  },

  getWriteoffDetails: async (writeoff_number: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/writeoffs/${writeoff_number}`);
    if (!res.ok) throw new Error("Failed to fetch write-off details");
    return res.json();
  },

  deleteWriteoff: async (writeoff_number: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/stock/writeoffs/${writeoff_number}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete write-off");
    return res.json();
  },

  getAssignees: async () => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/assignees`);
    if (!res.ok) throw new Error("Failed to fetch assignees");
    return res.json();
  },

  getWorkstations: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstations?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch workstations");
    return res.json();
  },

  getWorkstationById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstations/${id}`);
    if (!res.ok) throw new Error("Failed to fetch workstation");
    return res.json();
  },

  createWorkstation: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create workstation");
    return res.json();
  },

  updateWorkstation: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update workstation");
    return res.json();
  },

  deleteWorkstation: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstations/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete workstation");
    return res.json();
  },

  getWorkstationGroups: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstation-groups?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch workstation groups");
    return res.json();
  },

  getWorkstationGroupById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstation-groups/${id}`);
    if (!res.ok) throw new Error("Failed to fetch workstation group");
    return res.json();
  },

  createWorkstationGroup: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstation-groups`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create workstation group");
    return res.json();
  },

  updateWorkstationGroup: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstation-groups/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update workstation group");
    return res.json();
  },

  deleteWorkstationGroup: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/workstation-groups/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete workstation group");
    return res.json();
  },

  getProductionCounts: async () => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/counts`);
    if (!res.ok) throw new Error("Failed to fetch production counts");
    return res.json();
  },

  getBoms: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/boms?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch BOMs");
    return res.json();
  },

  getBomById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/boms/${id}`);
    if (!res.ok) throw new Error("Failed to fetch BOM");
    return res.json();
  },

  createBom: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/boms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create BOM");
    return res.json();
  },

  updateBom: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/boms/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update BOM");
    return res.json();
  },

  deleteBom: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/boms/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete BOM");
    return res.json();
  },

  getRoutings: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/routings?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch routings");
    return res.json();
  },

  getRoutingById: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/routings/${id}`);
    if (!res.ok) throw new Error("Failed to fetch routing");
    return res.json();
  },

  createRouting: async (data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/routings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to create routing");
    return res.json();
  },

  updateRouting: async (id: string, data: any) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/routings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to update routing");
    return res.json();
  },

  deleteRouting: async (id: string) => {
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/routings/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error("Failed to delete routing");
    return res.json();
  },

  getManufacturingCosts: async (page = 1, limit = 50, filters: { fromDate?: string, toDate?: string } = {}) => {
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/statistics/costs?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch manufacturing costs");
    return res.json();
  },

  getCostsByProduct: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({ page: page.toString(), limit: limit.toString(), ...filters });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/statistics/costs-by-product?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch costs by product");
    return res.json();
  },

  getManufacturingEfficiency: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({ page: page.toString(), limit: limit.toString(), ...filters });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/statistics/efficiency?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch efficiency");
    return res.json();
  },

  getShortages: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({ page: page.toString(), limit: limit.toString(), ...filters });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/statistics/shortages?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch shortages");
    return res.json();
  },

  getRevenueAndProfit: async (page = 1, limit = 50, filters = {}) => {
    const searchParams = new URLSearchParams({ page: page.toString(), limit: limit.toString(), ...filters });
    const res = await fetchWithAuth(`${API_BASE}/mrp/production/statistics/revenue?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch revenue");
    return res.json();
  },

  getForecasts: async (page = 1, limit = 50, filters: any = {}) => {
    const validFilters = Object.fromEntries(
      Object.entries(filters || {}).filter(([_, v]) => v !== "" && v !== null && v !== undefined)
    );
    const searchParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...validFilters as any
    });
    const res = await fetchWithAuth(`${API_BASE}/mrp/procurement/forecasting?${searchParams.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch forecasts");
    return res.json();
  },

  createForecast: async (data: any) => {
    console.log("Mocking create forecast with data:", data);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true, data: { ...data, id: Date.now().toString() } };
  }
};
