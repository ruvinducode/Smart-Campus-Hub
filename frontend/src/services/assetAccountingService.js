import apiClient from '../config/axiosConfig';

const API_URL = '/admin/assets';

const assetAccountingService = {
  /**
   * Create depreciation configuration for a resource
   */
  createDepreciation: (resourceId, data) => {
    return apiClient.post(`${API_URL}/${resourceId}/depreciation`, data);
  },

  /**
   * Get depreciation details for a resource
   */
  getDepreciation: (resourceId) => {
    return apiClient.get(`${API_URL}/${resourceId}/depreciation`);
  },

  /**
   * Update depreciation configuration
   */
  updateDepreciation: (resourceId, data) => {
    return apiClient.put(`${API_URL}/${resourceId}/depreciation`, data);
  },

  /**
   * Delete depreciation configuration
   */
  deleteDepreciation: (resourceId) => {
    return apiClient.delete(`${API_URL}/${resourceId}/depreciation`);
  },

  /**
   * Get assets with high depreciation (WARNING or CRITICAL)
   */
  getHighDepreciationAssets: (page = 0, size = 10) => {
    return apiClient.get(`${API_URL}/high-depreciation`, {
      params: { page, size }
    });
  },

  /**
   * Get critical assets (>= 80% depreciated)
   */
  getCriticalAssets: (page = 0, size = 10) => {
    return apiClient.get(`${API_URL}/critical`, {
      params: { page, size }
    });
  },

  /**
   * Get assets by maintenance status
   */
  getAssetsByStatus: (status, page = 0, size = 10) => {
    return apiClient.get(`${API_URL}/by-status`, {
      params: { status, page, size }
    });
  },

  /**
   * Recalculate depreciation for a specific asset
   */
  recalculateDepreciation: (resourceId) => {
    return apiClient.post(`${API_URL}/${resourceId}/recalculate`);
  },

  /**
   * Batch recalculate all depreciations
   */
  recalculateAllDepreciations: () => {
    return apiClient.post(`${API_URL}/recalculate-all`);
  }
};

export default assetAccountingService;
