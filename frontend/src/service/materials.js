import api from '../api';

const checkAccess = async (materialId) => {
  const response = await api.get(`/materials/${materialId}/check-access`);
  return response.data;
};

const purchaseMaterial = async (materialId) => {
  const response = await api.post(`/materials/${materialId}/purchase`);
  return response.data;
};

export default {
  checkAccess,
  purchaseMaterial,
};
